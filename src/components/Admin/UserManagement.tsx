import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, Key, Mail, Search, AlertCircle, CheckCircle, Crown, X } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export default function UserManagement() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetMethod, setResetMethod] = useState<'email' | 'direct'>('direct');
  const [showVIPModal, setShowVIPModal] = useState(false);
  const [vipDays, setVipDays] = useState(30);
  const [selectedVIPTier, setSelectedVIPTier] = useState<'vip' | 'vip_plus'>('vip');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setLoading(true);
    setResetMessage('');

    try {
      if (resetMethod === 'email') {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/request-password-reset`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: selectedUser.email }),
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Error al enviar el correo');
        }

        setResetMessage('Se ha enviado un enlace de recuperación al correo del usuario.');
      } else {
        if (!newPassword || newPassword.length < 6) {
          throw new Error('La contraseña debe tener al menos 6 caracteres');
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          throw new Error('No hay sesión activa');
        }

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-reset-password`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${session.access_token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: selectedUser.id,
              newPassword: newPassword
            })
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Error al resetear contraseña');
        }

        setResetMessage('Contraseña actualizada exitosamente. La nueva contraseña se ha copiado al portapapeles.');

        navigator.clipboard.writeText(newPassword).catch(() => {
          console.error('No se pudo copiar al portapapeles');
        });
      }

      if (resetMethod === 'email') {
        setTimeout(() => {
          setShowResetModal(false);
          setSelectedUser(null);
          setNewPassword('');
          setResetMessage('');
          setResetMethod('direct');
        }, 3000);
      }
    } catch (error: any) {
      setResetMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignVIP = async () => {
    if (!selectedUser) return;

    const confirmed = confirm(
      `¿Asignar ${selectedVIPTier === 'vip_plus' ? 'VIP+' : 'VIP'} a ${selectedUser.display_name || selectedUser.email}?\n\n` +
      `Duración: ${vipDays} días`
    );

    if (!confirmed) return;

    setLoading(true);
    try {
      const vipExpiresAt = new Date();
      vipExpiresAt.setDate(vipExpiresAt.getDate() + vipDays);

      const { data, error } = await supabase
        .from('profiles')
        .update({
          vip_tier: selectedVIPTier,
          vip_expires_at: vipExpiresAt.toISOString()
        })
        .eq('id', selectedUser.id)
        .select();

      if (error) throw error;

      const vipLabel = selectedVIPTier === 'vip_plus' ? 'VIP+' : 'VIP';
      const benefits = selectedVIPTier === 'vip_plus'
        ? '45 publicaciones diarias, badge exclusivo VIP+ animado, publicaciones destacadas con efectos especiales'
        : '20 publicaciones diarias, badge VIP dorado animado, publicaciones destacadas';

      await supabase
        .from('notifications')
        .insert({
          user_id: selectedUser.id,
          type: 'payment_approved',
          title: `Bienvenido a ${vipLabel}`,
          message: `Tu membresia ${vipLabel} ha sido activada por ${vipDays} dias hasta el ${vipExpiresAt.toLocaleDateString('es-ES')}. Beneficios: ${benefits}`
        });

      alert(`${vipLabel} asignado exitosamente`);
      await loadUsers();
      setShowVIPModal(false);
      setSelectedUser(null);
      setVipDays(30);
    } catch (error: any) {
      console.error('Error asignando VIP:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveVIP = async (user: Profile) => {
    const confirmed = confirm(
      `¿Quitar VIP a ${user.display_name || user.email}?`
    );

    if (!confirmed) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          vip_tier: 'none',
          vip_expires_at: null
        })
        .eq('id', user.id);

      if (error) throw error;

      await supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          type: 'system',
          title: 'Membresia VIP Terminada',
          message: 'Tu membresia VIP ha sido removida. Puedes renovarla en cualquier momento desde la seccion de VIP.'
        });

      alert('VIP removido exitosamente');
      await loadUsers();
    } catch (error: any) {
      console.error('Error removiendo VIP:', error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-8 h-8 text-red-500" />
        <h2 className="text-2xl font-bold text-white">Gestión de Usuarios</h2>
      </div>

      <div className="bg-zinc-800 rounded-lg p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por email, usuario o nombre..."
            className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
          />
        </div>
      </div>

      <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4 mb-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-200">
            <strong>Nota Importante:</strong> El reseteo de contraseña enviará un enlace al correo del usuario.
            Si el usuario no recibe el correo o no funciona el sistema de email, deberás pedirle que cree una nueva cuenta
            o configurar un servicio de email SMTP en Supabase.
          </div>
        </div>
      </div>

      <div className="bg-zinc-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  VIP
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Monedas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Admin
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-700">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-700/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-white">{user.display_name}</div>
                      <div className="text-sm text-gray-400">@{user.username}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-300">{user.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-1">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full inline-block ${
                        user.vip_tier === 'vip_plus' ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white' :
                        user.vip_tier === 'vip' ? 'bg-yellow-600/80 text-white' :
                        'bg-zinc-700 text-gray-400'
                      }`}>
                        {user.vip_tier === 'vip_plus' ? 'VIP+' : user.vip_tier === 'vip' ? 'VIP' : 'No VIP'}
                      </span>
                      {user.vip_expires_at && user.vip_tier !== 'none' && (
                        <span className="text-xs text-gray-400">
                          {new Date(user.vip_expires_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-300">{user.coins}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {user.is_admin ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <span className="text-gray-500">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowResetModal(true);
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
                      >
                        <Key className="w-4 h-4" />
                        Resetear Contraseña
                      </button>

                      {user.vip_tier === 'none' ? (
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowVIPModal(true);
                          }}
                          className="flex items-center gap-2 px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg transition-colors text-sm"
                        >
                          <Crown className="w-4 h-4" />
                          Asignar VIP
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRemoveVIP(user)}
                          className="flex items-center gap-2 px-3 py-2 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg transition-colors text-sm"
                        >
                          <X className="w-4 h-4" />
                          Quitar VIP
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          No se encontraron usuarios
        </div>
      )}

      {showResetModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-red-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold text-red-500 mb-4">Resetear Contraseña</h3>

            <div className="mb-6 p-4 bg-zinc-800 rounded-lg">
              <div className="text-sm text-gray-300">
                <div><strong>Usuario:</strong> {selectedUser.display_name}</div>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Username:</strong> @{selectedUser.username}</div>
              </div>
            </div>

            {resetMessage && (
              <div className={`mb-4 p-3 rounded-lg ${
                resetMessage.includes('Error')
                  ? 'bg-red-900/50 border border-red-600 text-red-200'
                  : 'bg-green-900/50 border border-green-600 text-green-200'
              }`}>
                {resetMessage}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Método de Reseteo
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setResetMethod('direct')}
                    className={`px-4 py-3 rounded-lg font-semibold transition-all ${
                      resetMethod === 'direct'
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                    }`}
                  >
                    Contraseña Directa
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetMethod('email')}
                    className={`px-4 py-3 rounded-lg font-semibold transition-all ${
                      resetMethod === 'email'
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                    }`}
                  >
                    Enviar Email
                  </button>
                </div>
              </div>

              {resetMethod === 'direct' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Nueva Contraseña (mínimo 6 caracteres)
                    </label>
                    <input
                      type="text"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={6}
                      className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder="Nueva contraseña"
                    />
                  </div>
                  <div className="bg-green-900/20 border border-green-700/50 rounded-lg p-3">
                    <p className="text-sm text-green-200">
                      <strong>Recomendado:</strong> Se establecerá una nueva contraseña directamente. Copia la contraseña y envíala al usuario de forma segura.
                    </p>
                  </div>
                </>
              ) : (
                <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-3">
                  <p className="text-sm text-yellow-200">
                    Se enviará un enlace de recuperación al correo del usuario. <strong>Nota:</strong> Esto requiere que Supabase tenga configurado un servicio de email (SMTP).
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? 'Procesando...' : resetMethod === 'direct' ? 'Establecer Contraseña' : 'Enviar Email'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowResetModal(false);
                    setSelectedUser(null);
                    setNewPassword('');
                    setResetMessage('');
                    setResetMethod('direct');
                  }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVIPModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-yellow-600 rounded-xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              <Crown className="w-8 h-8 text-yellow-500" />
              <h3 className="text-2xl font-bold text-yellow-500">Asignar VIP</h3>
            </div>

            <div className="mb-6 p-4 bg-zinc-800 rounded-lg">
              <div className="text-sm text-gray-300">
                <div><strong>Usuario:</strong> {selectedUser.display_name}</div>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Username:</strong> @{selectedUser.username}</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">
                  Tipo de VIP
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedVIPTier('vip')}
                    className={`px-4 py-3 rounded-lg font-semibold transition-all ${
                      selectedVIPTier === 'vip'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                    }`}
                  >
                    VIP
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedVIPTier('vip_plus')}
                    className={`px-4 py-3 rounded-lg font-semibold transition-all ${
                      selectedVIPTier === 'vip_plus'
                        ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white'
                        : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                    }`}
                  >
                    VIP+
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Duración (días)
                </label>
                <input
                  type="number"
                  value={vipDays}
                  onChange={(e) => setVipDays(Number(e.target.value))}
                  min={1}
                  max={365}
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"
                  placeholder="Días"
                />
              </div>

              <div className={`p-4 rounded-lg ${
                selectedVIPTier === 'vip_plus'
                  ? 'bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border border-orange-600/50'
                  : 'bg-yellow-900/30 border border-yellow-600/50'
              }`}>
                <p className="text-sm text-gray-200 font-semibold mb-2">
                  {selectedVIPTier === 'vip_plus' ? 'VIP+ Beneficios:' : 'VIP Beneficios:'}
                </p>
                <ul className="text-sm text-gray-300 space-y-1">
                  {selectedVIPTier === 'vip_plus' ? (
                    <>
                      <li>45 publicaciones diarias</li>
                      <li>Badge exclusivo VIP+ animado</li>
                      <li>Publicaciones destacadas con efectos especiales</li>
                      <li>Prioridad en soporte</li>
                    </>
                  ) : (
                    <>
                      <li>20 publicaciones diarias</li>
                      <li>Badge VIP dorado animado</li>
                      <li>Publicaciones destacadas</li>
                      <li>Funciones premium</li>
                    </>
                  )}
                </ul>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleAssignVIP}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? 'Procesando...' : 'Asignar VIP'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowVIPModal(false);
                    setSelectedUser(null);
                    setVipDays(30);
                    setSelectedVIPTier('vip');
                  }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
