import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Ban, Shield, Search, Clock, UserX } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  email: string;
  is_admin: boolean;
}

interface UserBan {
  id: string;
  user_id: string;
  ban_type: 'permanent' | 'temporary';
  reason: string;
  banned_at: string;
  expires_at: string | null;
  is_active: boolean;
  profiles: {
    username: string | null;
    display_name: string | null;
    email: string;
  };
}

export default function BanSystem() {
  const { user } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [bans, setBans] = useState<UserBan[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showBanModal, setShowBanModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [banType, setBanType] = useState<'permanent' | 'temporary'>('temporary');
  const [banDays, setBanDays] = useState(7);
  const [banReason, setBanReason] = useState('');

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      await loadUsers();
      await loadBans();
      if (isMounted) {
        setInitialLoading(false);
      }
    };

    init();

    return () => {
      isMounted = false;
    };
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, display_name, email, is_admin')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error cargando usuarios:', error);
    }
  };

  const loadBans = async () => {
    try {
      const { data, error } = await supabase
        .from('user_bans')
        .select(`
          *,
          profiles:user_id (
            username,
            display_name,
            email
          )
        `)
        .eq('is_active', true)
        .order('banned_at', { ascending: false });

      if (error) throw error;
      setBans(data || []);
    } catch (error) {
      console.error('Error cargando baneos:', error);
    }
  };

  const handleBanUser = async () => {
    if (!selectedUser || !banReason.trim() || !user) return;

    setLoading(true);
    try {
      const { data: existingBan } = await supabase
        .from('user_bans')
        .select('*')
        .eq('user_id', selectedUser.id)
        .eq('is_active', true)
        .maybeSingle();

      if (existingBan) {
        const confirmOverwrite = confirm(
          `Este usuario ya tiene un baneo activo (${existingBan.ban_type}). ¿Deseas reemplazarlo con este nuevo baneo?`
        );
        if (!confirmOverwrite) {
          setLoading(false);
          return;
        }
      }

      const expiresAt = banType === 'temporary'
        ? new Date(Date.now() + banDays * 24 * 60 * 60 * 1000).toISOString()
        : null;

      const { error } = await supabase
        .from('user_bans')
        .upsert({
          user_id: selectedUser.id,
          banned_by: user.id,
          ban_type: banType,
          reason: banReason,
          expires_at: expiresAt,
          is_active: true
        }, {
          onConflict: 'user_id'
        });

      if (error) throw error;

      alert(`Usuario ${selectedUser.display_name || selectedUser.email} baneado exitosamente`);
      setShowBanModal(false);
      resetBanForm();
      loadBans();
    } catch (error: any) {
      alert('Error al banear usuario: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnbanUser = async (banId: string) => {
    if (!confirm('¿Estás seguro de querer desbanear a este usuario?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_bans')
        .update({ is_active: false })
        .eq('id', banId);

      if (error) throw error;

      alert('Usuario desbaneado exitosamente');
      loadBans();
    } catch (error: any) {
      alert('Error al desbanear usuario: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetBanForm = () => {
    setSelectedUser(null);
    setBanType('temporary');
    setBanDays(7);
    setBanReason('');
  };

  const filteredUsers = users.filter(u =>
    !u.is_admin &&
    ((u.username?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
     (u.display_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
     (u.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()))
  );

  const isUserBanned = (userId: string) => {
    return bans.some(ban => ban.user_id === userId && ban.is_active);
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-red-500" />
        <h2 className="text-3xl font-bold text-white">Sistema de Baneos</h2>
      </div>

      <div className="bg-gradient-to-br from-red-900/20 to-red-800/10 rounded-xl p-6 border border-red-500/30">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <UserX className="w-5 h-5" />
          Usuarios Baneados Actualmente
        </h3>
        {bans.length === 0 ? (
          <div className="text-center py-12">
            <UserX className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg font-medium">No hay usuarios baneados</p>
            <p className="text-gray-500 text-sm mt-2">Los usuarios baneados aparecerán aquí</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bans.map((ban) => (
              <div
                key={ban.id}
                className="bg-black/30 rounded-lg p-4 flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="text-white font-bold">{ban.profiles.display_name || ban.profiles.email}</h4>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      ban.ban_type === 'permanent'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    }`}>
                      {ban.ban_type === 'permanent' ? 'Permanente' : 'Temporal'}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-1">@{ban.profiles.username || 'sin usuario'}</p>
                  <p className="text-gray-500 text-sm mb-2">Razón: {ban.reason}</p>
                  {ban.ban_type === 'temporary' && ban.expires_at && (
                    <p className="text-yellow-400 text-sm flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      Expira: {new Date(ban.expires_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleUnbanUser(ban.id)}
                  disabled={loading}
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
                >
                  Desbanear
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-red-500/20">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Ban className="w-5 h-5 text-red-500" />
          Banear Usuario
        </h3>

        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar usuario por nombre o email..."
              className="w-full pl-10 pr-4 py-3 bg-black/30 border border-red-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
            />
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <div className="text-center py-12">
            <Search className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg font-medium">
              {searchTerm ? 'No se encontraron usuarios' : 'No hay usuarios disponibles'}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              {searchTerm ? 'Intenta con otro término de búsqueda' : 'Los usuarios registrados aparecerán aquí'}
            </p>
          </div>
        ) : (
          <div className="grid gap-2 max-h-96 overflow-y-auto">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className={`bg-black/30 rounded-lg p-4 flex items-center justify-between ${
                  isUserBanned(u.id) ? 'opacity-50' : ''
                }`}
              >
                <div>
                  <h4 className="text-white font-bold">{u.display_name || u.email}</h4>
                  <p className="text-gray-400 text-sm">@{u.username || 'sin usuario'}</p>
                  <p className="text-gray-500 text-sm">{u.email}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedUser(u);
                    setShowBanModal(true);
                  }}
                  disabled={isUserBanned(u.id)}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2"
                >
                  <Ban className="w-4 h-4" />
                  {isUserBanned(u.id) ? 'Baneado' : 'Banear'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showBanModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 max-w-md w-full border border-red-500/30">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Ban className="w-6 h-6 text-red-500" />
              Banear a {selectedUser.display_name || selectedUser.email}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Tipo de Baneo
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setBanType('temporary')}
                    className={`py-3 rounded-lg font-medium transition-all ${
                      banType === 'temporary'
                        ? 'bg-gradient-to-r from-yellow-600 to-yellow-700 text-white'
                        : 'bg-black/30 text-gray-400 hover:text-white'
                    }`}
                  >
                    Temporal
                  </button>
                  <button
                    onClick={() => setBanType('permanent')}
                    className={`py-3 rounded-lg font-medium transition-all ${
                      banType === 'permanent'
                        ? 'bg-gradient-to-r from-red-600 to-red-700 text-white'
                        : 'bg-black/30 text-gray-400 hover:text-white'
                    }`}
                  >
                    Permanente
                  </button>
                </div>
              </div>

              {banType === 'temporary' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Duración (días)
                  </label>
                  <input
                    type="number"
                    value={banDays}
                    onChange={(e) => setBanDays(Math.max(1, parseInt(e.target.value) || 1))}
                    min="1"
                    className="w-full px-4 py-3 bg-black/30 border border-red-500/20 rounded-lg text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Razón del Baneo
                </label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Describe la razón del baneo..."
                  rows={4}
                  className="w-full px-4 py-3 bg-black/30 border border-red-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowBanModal(false);
                    resetBanForm();
                  }}
                  className="flex-1 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white py-3 rounded-lg font-medium transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleBanUser}
                  disabled={loading || !banReason.trim()}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 rounded-lg font-medium transition-all"
                >
                  {loading ? 'Baneando...' : 'Confirmar Baneo'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
