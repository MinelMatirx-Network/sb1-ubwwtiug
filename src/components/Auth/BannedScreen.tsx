import { useState, useEffect, useCallback } from 'react';
import { Ban, Clock, Shield, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface UserBan {
  id: string;
  ban_type: 'permanent' | 'temporary';
  reason: string;
  banned_at: string;
  expires_at: string | null;
  is_active: boolean;
}

export default function BannedScreen() {
  const { user, signOut } = useAuth();
  const [ban, setBan] = useState<UserBan | null>(null);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [loading, setLoading] = useState(true);

  const calculateTimeRemaining = useCallback(() => {
    if (!ban || !ban.expires_at) {
      setTimeRemaining('');
      return;
    }

    const now = new Date().getTime();
    const expiresAt = new Date(ban.expires_at).getTime();
    const timeLeft = expiresAt - now;

    if (timeLeft <= 0) {
      setTimeRemaining('Expirado');
      window.location.reload();
      return;
    }

    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    let timeString = '';
    if (days > 0) timeString += `${days}d `;
    if (hours > 0) timeString += `${hours}h `;
    if (minutes > 0) timeString += `${minutes}m `;
    timeString += `${seconds}s`;

    setTimeRemaining(timeString);
  }, [ban]);

  useEffect(() => {
    loadBanInfo();
  }, [user]);

  useEffect(() => {
    if (ban && ban.ban_type === 'temporary' && ban.expires_at) {
      calculateTimeRemaining();
      const interval = setInterval(calculateTimeRemaining, 1000);

      return () => clearInterval(interval);
    }
  }, [ban, calculateTimeRemaining]);

  const loadBanInfo = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_bans')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setBan(data);

        if (data.ban_type === 'temporary' && data.expires_at) {
          const expiresDate = new Date(data.expires_at);
          if (expiresDate <= new Date()) {
            await supabase
              .from('user_bans')
              .update({ is_active: false })
              .eq('id', data.id);

            window.location.reload();
          }
        }
      }
    } catch (error) {
      console.error('Error cargando información de baneo:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-black to-red-900">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-black to-red-900 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>

      <div className="relative z-10 bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-sm rounded-2xl shadow-2xl border-2 border-red-500 p-8 max-w-md w-full text-center">
        <div className="mb-6">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-red-500 blur-2xl opacity-50 animate-pulse"></div>
            <Ban className="relative w-24 h-24 text-red-500 mx-auto animate-bounce" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-white mb-4">
          {ban?.ban_type === 'permanent' ? 'Cuenta Baneada Permanentemente' : 'Cuenta Suspendida Temporalmente'}
        </h1>

        <div className="bg-red-900/30 border border-red-500/30 rounded-xl p-6 mb-6">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
            <div className="text-left">
              <p className="text-red-300 font-semibold mb-2">Razón del baneo:</p>
              <p className="text-white">{ban?.reason || 'No especificada'}</p>
            </div>
          </div>

          {ban?.ban_type === 'temporary' && ban?.expires_at && (
            <div className="mt-6 pt-6 border-t border-red-500/30">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Clock className="w-5 h-5 text-yellow-400" />
                <p className="text-yellow-300 font-semibold">Tiempo Restante:</p>
              </div>
              <div className="bg-black/30 rounded-lg p-4">
                <p className="text-2xl font-bold text-white font-mono">
                  {timeRemaining || 'Calculando...'}
                </p>
              </div>
              <p className="text-gray-400 text-sm mt-3">
                Expira el: {new Date(ban.expires_at).toLocaleString('es-ES')}
              </p>
            </div>
          )}

          {ban?.ban_type === 'permanent' && (
            <div className="mt-6 pt-6 border-t border-red-500/30">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-red-400" />
                <p className="text-red-300 font-semibold">Baneo Permanente</p>
              </div>
              <p className="text-gray-400 text-sm">
                Esta cuenta ha sido baneada de forma permanente y no podrá acceder nuevamente.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-gray-400 text-sm">
            Si crees que esto es un error, por favor contacta al soporte.
          </p>

          <button
            onClick={handleLogout}
            className="w-full bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white py-3 rounded-lg font-bold transition-all transform hover:scale-105"
          >
            Cerrar Sesión
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-700">
          <p className="text-gray-500 text-xs">
            Fecha del baneo: {ban?.banned_at ? new Date(ban.banned_at).toLocaleString('es-ES') : 'No disponible'}
          </p>
        </div>
      </div>
    </div>
  );
}
