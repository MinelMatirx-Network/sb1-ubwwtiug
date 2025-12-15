import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Crown, Trash2, X, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  username: string | null;
  vip_tier: 'none' | 'vip' | 'vip_plus';
  vip_expires_at: string | null;
  coins: number;
}

interface RemoveVIPModal {
  show: boolean;
  user: Profile | null;
}

export default function VIPManagement() {
  const { user } = useAuth();
  const [vipUsers, setVipUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [removeModal, setRemoveModal] = useState<RemoveVIPModal>({ show: false, user: null });
  const [removalReason, setRemovalReason] = useState('');

  useEffect(() => {
    loadVIPUsers();

    const subscription = supabase
      .channel('vip_users_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'profiles',
        filter: 'vip_tier=neq.none'
      }, () => {
        loadVIPUsers();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadVIPUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('vip_tier', 'none')
        .order('vip_expires_at', { ascending: true });

      if (error) throw error;
      setVipUsers(data || []);
    } catch (error) {
      console.error('Error cargando usuarios VIP:', error);
    } finally {
      setLoading(false);
    }
  };

  const openRemoveModal = (user: Profile) => {
    setRemoveModal({ show: true, user });
    setRemovalReason('');
  };

  const closeRemoveModal = () => {
    setRemoveModal({ show: false, user: null });
    setRemovalReason('');
  };

  const handleRemoveVIP = async () => {
    if (!removeModal.user || !removalReason.trim() || removalReason.trim().length < 10) {
      return;
    }

    setProcessing(true);
    try {
      const vipLabel = removeModal.user.vip_tier === 'vip_plus' ? 'VIP+' : 'VIP';

      await supabase
        .from('profiles')
        .update({
          vip_tier: 'none',
          vip_expires_at: null
        })
        .eq('id', removeModal.user.id);

      await supabase
        .from('notifications')
        .insert({
          user_id: removeModal.user.id,
          type: 'vip_removed',
          title: `Membresía ${vipLabel} Removida`,
          message: `Tu membresía ${vipLabel} ha sido removida por un administrador.\n\nMotivo: ${removalReason}\n\nSi tienes dudas sobre esta decisión, puedes crear un ticket de soporte en la sección de "Soporte" para obtener más información.`
        });

      closeRemoveModal();
      await loadVIPUsers();
    } catch (error) {
      console.error('Error removiendo VIP:', error);
    } finally {
      setProcessing(false);
    }
  };

  const getVIPBadge = (tier: string) => {
    if (tier === 'vip_plus') {
      return (
        <div className="flex items-center gap-2 bg-gradient-to-r from-red-600 via-yellow-600 to-red-600 px-4 py-2 rounded-lg">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
          <span className="text-white font-bold">VIP+</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-600 to-orange-600 px-4 py-2 rounded-lg">
        <Crown className="w-5 h-5 text-white" />
        <span className="text-white font-bold">VIP</span>
      </div>
    );
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Crown className="w-6 h-6 text-yellow-500" />
          Gestión de Usuarios VIP
        </h2>
        <div className="bg-gradient-to-r from-yellow-600/20 to-red-600/20 border border-yellow-500/30 px-4 py-2 rounded-lg">
          <span className="text-yellow-300 font-semibold">{vipUsers.length} usuarios VIP activos</span>
        </div>
      </div>

      {vipUsers.length === 0 ? (
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-12 text-center border border-red-500/20">
          <Crown className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No hay usuarios VIP activos</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {vipUsers.map((vipUser) => {
            const expired = isExpired(vipUser.vip_expires_at);
            return (
              <div
                key={vipUser.id}
                className={`bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border transition-all ${
                  expired
                    ? 'border-red-500/40 opacity-60'
                    : vipUser.vip_tier === 'vip_plus'
                    ? 'border-red-500/40 hover:border-red-500/60'
                    : 'border-yellow-500/40 hover:border-yellow-500/60'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getVIPBadge(vipUser.vip_tier)}
                      {expired && (
                        <span className="bg-red-600/20 border border-red-500/30 text-red-400 px-3 py-1 rounded-lg text-sm font-medium">
                          Expirado
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">
                      {vipUser.display_name || vipUser.email}
                    </h3>
                    <p className="text-gray-400 text-sm mb-1">@{vipUser.username || 'sin usuario'}</p>
                    <p className="text-gray-500 text-sm">{vipUser.email}</p>

                    {vipUser.vip_expires_at && (
                      <div className="mt-4 bg-black/30 rounded-lg p-3">
                        <p className="text-gray-400 text-sm mb-1">Fecha de Expiración</p>
                        <p className={`font-bold ${expired ? 'text-red-400' : 'text-yellow-400'}`}>
                          {new Date(vipUser.vip_expires_at).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                        {!expired && (
                          <p className="text-gray-500 text-xs mt-1">
                            {Math.ceil((new Date(vipUser.vip_expires_at).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} días restantes
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => openRemoveModal(vipUser)}
                    disabled={processing}
                    className="bg-red-600/20 hover:bg-red-600/40 border border-red-500/30 hover:border-red-500 text-red-400 p-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {removeModal.show && removeModal.user && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-red-500/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-red-600/20 p-3 rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Remover Membresía VIP</h3>
                  <p className="text-sm text-gray-400">
                    {removeModal.user.display_name || removeModal.user.email}
                  </p>
                </div>
              </div>
              <button
                onClick={closeRemoveModal}
                disabled={processing}
                className="text-gray-400 hover:text-white transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
                <p className="text-yellow-300 text-sm flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>
                    Esta acción removerá la membresía {removeModal.user.vip_tier === 'vip_plus' ? 'VIP+' : 'VIP'} del usuario y le enviará una notificación. Proporciona un motivo claro y profesional.
                  </span>
                </p>
              </div>

              <label className="block text-white font-medium mb-2">
                Motivo de la Remoción
              </label>
              <textarea
                value={removalReason}
                onChange={(e) => setRemovalReason(e.target.value)}
                placeholder="Ej: Incumplimiento de términos de servicio, solicitud del usuario, expiración de membresía, etc."
                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none h-32"
                maxLength={500}
                disabled={processing}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-gray-500">{removalReason.length}/500 caracteres</span>
                {removalReason.length < 10 && removalReason.length > 0 && (
                  <span className="text-sm text-yellow-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Mínimo 10 caracteres
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={closeRemoveModal}
                disabled={processing}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleRemoveVIP}
                disabled={processing || removalReason.trim().length < 10}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-5 h-5" />
                    <span>Remover VIP</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
