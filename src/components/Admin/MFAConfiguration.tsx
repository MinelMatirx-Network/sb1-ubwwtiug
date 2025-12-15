import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, Save, Users, UserCog, Key, AlertCircle, CheckCircle2, Loader } from 'lucide-react';

interface MFASettings {
  id: string;
  require_mfa_globally: boolean;
  require_mfa_for_admins: boolean;
  allowed_mfa_methods: string[];
  backup_codes_enabled: boolean;
}

interface UserMFAStatus {
  id: string;
  username: string;
  email: string;
  mfa_enabled: boolean;
  is_admin: boolean;
}

export default function MFAConfiguration() {
  const [settings, setSettings] = useState<MFASettings | null>(null);
  const [users, setUsers] = useState<UserMFAStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadSettings();
    loadUsers();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('mfa_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings(data);
      } else {
        setSettings({
          id: '',
          require_mfa_globally: false,
          require_mfa_for_admins: false,
          allowed_mfa_methods: ['totp'],
          backup_codes_enabled: true,
        });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, email, mfa_enabled, is_admin')
        .order('username');

      if (error) throw error;
      setUsers(data || []);
    } catch (error: any) {
      console.error('Error loading users:', error);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    setMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (settings.id) {
        const { error } = await supabase
          .from('mfa_settings')
          .update({
            ...settings,
            updated_by: user?.id,
            updated_at: new Date().toISOString(),
          })
          .eq('id', settings.id);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('mfa_settings')
          .insert({
            ...settings,
            updated_by: user?.id,
          })
          .select()
          .single();

        if (error) throw error;
        if (data) setSettings(data);
      }

      setMessage({ type: 'success', text: 'Configuración de 2FA guardada exitosamente' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const toggleUserMFA = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ mfa_enabled: !currentStatus })
        .eq('id', userId);

      if (error) throw error;

      await loadUsers();
      setMessage({
        type: 'success',
        text: `2FA ${!currentStatus ? 'activado' : 'desactivado'} para el usuario`
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    );
  }

  if (!settings) return null;

  const usersWithMFA = users.filter(u => u.mfa_enabled).length;
  const adminsWithMFA = users.filter(u => u.is_admin && u.mfa_enabled).length;
  const totalAdmins = users.filter(u => u.is_admin).length;

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 rounded-xl border border-red-900/30 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-red-600 to-red-700 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Configuración de Autenticación 2FA</h2>
            <p className="text-gray-400 text-sm">Gestiona la autenticación de dos factores para toda la plataforma</p>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            message.type === 'success'
              ? 'bg-green-500/10 border border-green-500/30'
              : 'bg-red-500/10 border border-red-500/30'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-500" />
            )}
            <p className={message.type === 'success' ? 'text-green-400' : 'text-red-400'}>
              {message.text}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-red-500" />
              <span className="text-gray-400 text-sm">Usuarios con 2FA</span>
            </div>
            <p className="text-3xl font-bold text-white">{usersWithMFA}</p>
            <p className="text-xs text-gray-500 mt-1">de {users.length} usuarios totales</p>
          </div>

          <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
            <div className="flex items-center gap-3 mb-2">
              <UserCog className="w-5 h-5 text-yellow-500" />
              <span className="text-gray-400 text-sm">Admins con 2FA</span>
            </div>
            <p className="text-3xl font-bold text-white">{adminsWithMFA}</p>
            <p className="text-xs text-gray-500 mt-1">de {totalAdmins} administradores</p>
          </div>

          <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
            <div className="flex items-center gap-3 mb-2">
              <Key className="w-5 h-5 text-green-500" />
              <span className="text-gray-400 text-sm">Métodos Activos</span>
            </div>
            <p className="text-3xl font-bold text-white">{settings.allowed_mfa_methods.length}</p>
            <p className="text-xs text-gray-500 mt-1">TOTP (Google Authenticator)</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-white font-semibold mb-4">Políticas Globales de 2FA</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg border border-zinc-700">
                <div className="flex-1">
                  <label htmlFor="require_mfa_for_admins" className="text-white font-semibold block">
                    Requerir 2FA para Administradores
                  </label>
                  <p className="text-sm text-gray-400 mt-1">
                    Los administradores deberán configurar 2FA obligatoriamente
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${settings.require_mfa_for_admins ? 'text-green-400' : 'text-gray-400'}`}>
                    {settings.require_mfa_for_admins ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                  <input
                    type="checkbox"
                    id="require_mfa_for_admins"
                    checked={settings.require_mfa_for_admins}
                    onChange={(e) => setSettings({ ...settings, require_mfa_for_admins: e.target.checked })}
                    className="w-5 h-5 rounded bg-zinc-700 border-zinc-600 text-red-600 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg border border-zinc-700">
                <div className="flex-1">
                  <label htmlFor="require_mfa_globally" className="text-white font-semibold block">
                    Requerir 2FA para Todos los Usuarios
                  </label>
                  <p className="text-sm text-gray-400 mt-1">
                    Todos los usuarios deberán activar 2FA para usar la plataforma
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${settings.require_mfa_globally ? 'text-green-400' : 'text-gray-400'}`}>
                    {settings.require_mfa_globally ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                  <input
                    type="checkbox"
                    id="require_mfa_globally"
                    checked={settings.require_mfa_globally}
                    onChange={(e) => setSettings({ ...settings, require_mfa_globally: e.target.checked })}
                    className="w-5 h-5 rounded bg-zinc-700 border-zinc-600 text-red-600 focus:ring-red-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg border border-zinc-700">
                <div className="flex-1">
                  <label htmlFor="backup_codes_enabled" className="text-white font-semibold block">
                    Habilitar Códigos de Respaldo
                  </label>
                  <p className="text-sm text-gray-400 mt-1">
                    Los usuarios pueden generar códigos de un solo uso como alternativa
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${settings.backup_codes_enabled ? 'text-green-400' : 'text-gray-400'}`}>
                    {settings.backup_codes_enabled ? 'ACTIVO' : 'INACTIVO'}
                  </span>
                  <input
                    type="checkbox"
                    id="backup_codes_enabled"
                    checked={settings.backup_codes_enabled}
                    onChange={(e) => setSettings({ ...settings, backup_codes_enabled: e.target.checked })}
                    className="w-5 h-5 rounded bg-zinc-700 border-zinc-600 text-red-600 focus:ring-red-500"
                  />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Guardar Configuración
              </>
            )}
          </button>
        </div>
      </div>

      <div className="bg-zinc-900 rounded-xl border border-red-900/30 p-6">
        <h3 className="text-white font-semibold mb-4">Estado de 2FA por Usuario</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800">
                <th className="text-left text-gray-400 font-semibold p-3">Usuario</th>
                <th className="text-left text-gray-400 font-semibold p-3">Email</th>
                <th className="text-center text-gray-400 font-semibold p-3">Rol</th>
                <th className="text-center text-gray-400 font-semibold p-3">Estado 2FA</th>
                <th className="text-center text-gray-400 font-semibold p-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                  <td className="p-3 text-white">{user.username}</td>
                  <td className="p-3 text-gray-400 text-sm">{user.email}</td>
                  <td className="p-3 text-center">
                    {user.is_admin ? (
                      <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full text-xs font-semibold">
                        <UserCog className="w-3 h-3" />
                        Admin
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-zinc-800 text-gray-400 px-3 py-1 rounded-full text-xs font-semibold">
                        <Users className="w-3 h-3" />
                        Usuario
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {user.mfa_enabled ? (
                      <span className="inline-flex items-center gap-1 bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        Activo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-xs font-semibold">
                        <AlertCircle className="w-3 h-3" />
                        Inactivo
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => toggleUserMFA(user.id, user.mfa_enabled)}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                        user.mfa_enabled
                          ? 'bg-red-600/10 text-red-400 hover:bg-red-600/20'
                          : 'bg-green-600/10 text-green-400 hover:bg-green-600/20'
                      }`}
                    >
                      {user.mfa_enabled ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
        <h3 className="text-white font-semibold mb-2">Información sobre 2FA</h3>
        <ul className="space-y-1 text-sm text-gray-400">
          <li>• El 2FA usa códigos TOTP compatibles con Google Authenticator, Authy y Microsoft Authenticator</li>
          <li>• Los códigos de respaldo permiten acceder si el usuario pierde su dispositivo</li>
          <li>• Los administradores pueden forzar 2FA de forma selectiva o global</li>
          <li>• Una vez activado, los usuarios deberán ingresar un código en cada login</li>
        </ul>
      </div>
    </div>
  );
}
