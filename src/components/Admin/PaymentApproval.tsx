import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { CheckCircle, XCircle, DollarSign, Clock, User, Trash2, History, AlertCircle, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface PaymentRequest {
  id: string;
  user_id: string;
  payment_method: 'paypal' | 'qr' | 'tigo' | 'bank';
  payment_type: 'coins' | 'vip' | 'vip_plus';
  amount: number;
  price: number;
  payment_id: string | null;
  proof_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string | null;
  created_at: string;
  profiles: {
    username: string | null;
    display_name: string | null;
    email: string;
  };
}

export default function PaymentApproval() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [approveModal, setApproveModal] = useState<{ show: boolean; request: PaymentRequest | null }>({ show: false, request: null });
  const [rejectModal, setRejectModal] = useState<{ show: boolean; request: PaymentRequest | null }>({ show: false, request: null });
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    loadPaymentRequests();

    const subscription = supabase
      .channel('payment_requests_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'payment_requests'
      }, () => {
        loadPaymentRequests();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadPaymentRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_requests')
        .select(`
          *,
          profiles:user_id (
            username,
            display_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error cargando solicitudes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!user || !approveModal.request) return;

    const request = approveModal.request;
    setProcessing(request.id);
    try {
      if (request.payment_type === 'coins') {
        const { data: profile } = await supabase
          .from('profiles')
          .select('coins')
          .eq('id', request.user_id)
          .maybeSingle();

        if (!profile) throw new Error('Usuario no encontrado');

        const newCoins = (profile.coins || 0) + request.amount;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({ coins: newCoins })
          .eq('id', request.user_id);

        if (updateError) throw updateError;

        await supabase
          .from('notifications')
          .insert({
            user_id: request.user_id,
            type: 'payment_approved',
            title: 'Pago Aprobado',
            message: `Tu pago ha sido aprobado. Has recibido ${request.amount} Coins por $${request.price}.`
          });
      } else if (request.payment_type === 'vip' || request.payment_type === 'vip_plus') {
        const vipExpiresAt = new Date();
        vipExpiresAt.setDate(vipExpiresAt.getDate() + request.amount);

        const vipTier = request.payment_type === 'vip_plus' ? 'vip_plus' : 'vip';
        const vipLabel = vipTier === 'vip_plus' ? 'VIP+' : 'VIP';

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            vip_tier: vipTier,
            vip_expires_at: vipExpiresAt.toISOString()
          })
          .eq('id', request.user_id);

        if (updateError) throw updateError;

        const benefits = vipTier === 'vip_plus'
          ? '45 publicaciones diarias, badge exclusivo VIP+ animado, publicaciones destacadas con efectos especiales'
          : '20 publicaciones diarias, badge VIP dorado animado, publicaciones destacadas';

        await supabase
          .from('notifications')
          .insert({
            user_id: request.user_id,
            type: 'payment_approved',
            title: `Bienvenido a ${vipLabel}`,
            message: `Tu membresia ${vipLabel} ha sido activada por ${request.amount} dias hasta el ${vipExpiresAt.toLocaleDateString('es-ES')}. Beneficios: ${benefits}`
          });
      }

      await supabase
        .from('payment_requests')
        .update({
          status: 'approved',
          processed_at: new Date().toISOString(),
          processed_by: user.id
        })
        .eq('id', request.id);

      setApproveModal({ show: false, request: null });
      await loadPaymentRequests();
    } catch (error: any) {
      console.error('Error al aprobar pago:', error);
    } finally {
      setProcessing(null);
    }
  };

  const handleReject = async () => {
    if (!user || !rejectModal.request || !rejectionReason.trim() || rejectionReason.trim().length < 10) return;

    const request = rejectModal.request;
    setProcessing(request.id);
    try {
      await supabase
        .from('payment_requests')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason,
          processed_at: new Date().toISOString(),
          processed_by: user.id
        })
        .eq('id', request.id);

      let productName = '';
      if (request.payment_type === 'coins') {
        productName = `${request.amount} Coins`;
      } else if (request.payment_type === 'vip') {
        productName = 'Membresía VIP (30 días)';
      } else if (request.payment_type === 'vip_plus') {
        productName = 'Membresía VIP+ (30 días)';
      }

      const productInfo = request.payment_type === 'coins'
        ? `${request.amount} Coins por $${request.price}`
        : `${productName} por $${request.price}`;

      await supabase
        .from('notifications')
        .insert({
          user_id: request.user_id,
          type: 'payment_rejected',
          title: 'Pago Rechazado',
          message: `Lamentamos informarte que tu solicitud de pago ha sido rechazada.\n\nProducto: ${productInfo}\nMotivo: ${rejectionReason}\n\nPuedes crear un ticket de soporte en la sección de "Soporte" para resolver cualquier duda o inconveniente. Nuestro equipo estará encantado de ayudarte.`
        });

      setRejectModal({ show: false, request: null });
      setRejectionReason('');
      await loadPaymentRequests();
    } catch (error) {
      console.error('Error rechazando pago:', error);
    } finally {
      setProcessing(null);
    }
  };

  const [clearHistoryModal, setClearHistoryModal] = useState(false);

  const handleClearHistory = async () => {
    setClearHistoryModal(false);
    setClearingHistory(true);
    try {
      await supabase
        .from('payment_requests')
        .delete()
        .in('status', ['approved', 'rejected']);

      await loadPaymentRequests();
    } catch (error) {
      console.error('Error limpiando historial:', error);
    } finally {
      setClearingHistory(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', text: 'Pendiente' },
      approved: { color: 'bg-green-500/20 text-green-400 border-green-500/30', text: 'Aprobado' },
      rejected: { color: 'bg-red-500/20 text-red-400 border-red-500/30', text: 'Rechazado' }
    };
    const badge = badges[status as keyof typeof badges] || badges.pending;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const historyRequests = requests.filter(r => r.status !== 'pending');

  const renderRequest = (request: PaymentRequest) => (
    <div
      key={request.id}
      className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-red-500/20 hover:border-red-500/40 transition-all"
    >
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-5 h-5 text-red-500" />
                        <h3 className="text-xl font-bold text-white">
                          {request.profiles.display_name || request.profiles.email}
                        </h3>
                      </div>
                      <p className="text-gray-400 text-sm">@{request.profiles.username || 'sin usuario'}</p>
                      <p className="text-gray-500 text-sm">{request.profiles.email}</p>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-4 bg-black/30 rounded-lg p-4">
                    <div>
                      <p className="text-gray-500 text-sm">Método</p>
                      <p className="text-white font-medium">
                        {request.payment_method === 'paypal' && 'PayPal'}
                        {request.payment_method === 'qr' && 'QR Bolivia'}
                        {request.payment_method === 'tigo' && 'Tigo Money'}
                        {request.payment_method === 'bank' && 'Transferencia Bancaria'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">Tipo</p>
                      <p className="text-white font-medium">
                        {request.payment_type === 'coins' && `${request.amount} Coins`}
                        {request.payment_type === 'vip' && `VIP ${request.amount} días`}
                        {request.payment_type === 'vip_plus' && `VIP+ ${request.amount} días`}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">Precio</p>
                      <p className="text-green-400 font-bold">${request.price}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">Fecha</p>
                      <p className="text-white text-sm">
                        {new Date(request.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {request.payment_id && (
                    <div className="bg-black/30 rounded-lg p-3">
                      <p className="text-gray-500 text-sm mb-1">
                        {request.payment_method === 'paypal' && 'ID de Transacción de PayPal'}
                        {request.payment_method === 'qr' && 'Número de Cuenta'}
                        {request.payment_method === 'tigo' && 'Teléfono y Carnet'}
                        {request.payment_method === 'bank' && 'Número de Cuenta'}
                      </p>
                      <p className="text-white font-mono text-sm break-all">
                        {request.payment_id}
                      </p>
                    </div>
                  )}

                  {request.rejection_reason && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                      <p className="text-red-400 text-sm font-medium mb-1">Razón de rechazo:</p>
                      <p className="text-red-300 text-sm">{request.rejection_reason}</p>
                    </div>
                  )}
                </div>

                {request.proof_url && (
                  <div className="lg:w-64">
                    <p className="text-gray-400 text-sm mb-2">Comprobante</p>
                    <div
                      onClick={() => setSelectedImage(request.proof_url)}
                      className="cursor-pointer rounded-lg overflow-hidden border-2 border-red-500/30 hover:border-red-500 transition-all"
                    >
                      <img
                        src={request.proof_url}
                        alt="Comprobante"
                        className="w-full h-48 object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>

      {request.status === 'pending' && (
        <div className="flex gap-3 mt-6 pt-6 border-t border-red-500/20">
          <button
            onClick={() => setApproveModal({ show: true, request })}
            disabled={processing === request.id}
            className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            {processing === request.id ? 'Procesando...' : 'Aprobar'}
          </button>
          <button
            onClick={() => setRejectModal({ show: true, request })}
            disabled={processing === request.id}
            className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
          >
            <XCircle className="w-5 h-5" />
            {processing === request.id ? 'Procesando...' : 'Rechazar'}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <DollarSign className="w-6 h-6 text-red-500" />
          Solicitudes de Pago
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 border border-red-500/20"
          >
            <History className="w-5 h-5" />
            {showHistory ? 'Ver Pendientes' : 'Ver Historial'}
          </button>
          {showHistory && historyRequests.length > 0 && (
            <button
              onClick={() => setClearHistoryModal(true)}
              disabled={clearingHistory}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2"
            >
              <Trash2 className="w-5 h-5" />
              {clearingHistory ? 'Limpiando...' : 'Limpiar Historial'}
            </button>
          )}
        </div>
      </div>

      {!showHistory ? (
        pendingRequests.length === 0 ? (
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-12 text-center border border-red-500/20">
            <Clock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No hay solicitudes pendientes</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {pendingRequests.map(request => renderRequest(request))}
          </div>
        )
      ) : (
        historyRequests.length === 0 ? (
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-12 text-center border border-red-500/20">
            <History className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No hay historial de pagos</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {historyRequests.map(request => renderRequest(request))}
          </div>
        )
      )}

      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="max-w-4xl max-h-full">
            <img
              src={selectedImage}
              alt="Comprobante ampliado"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {approveModal.show && approveModal.request && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-green-500/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-green-600/20 p-3 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Confirmar Aprobación de Pago</h3>
                  <p className="text-sm text-gray-400">Verifica los datos antes de aprobar</p>
                </div>
              </div>
              <button
                onClick={() => setApproveModal({ show: false, request: null })}
                disabled={processing !== null}
                className="text-gray-400 hover:text-white transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 mb-6 space-y-3">
              <div>
                <p className="text-gray-400 text-sm">Usuario</p>
                <p className="text-white font-semibold">{approveModal.request.profiles.username || approveModal.request.profiles.email}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Tipo de Pago</p>
                <p className="text-white font-semibold">
                  {approveModal.request.payment_type === 'vip' ? 'Membresía VIP' : 'Coins'}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Monto</p>
                <p className="text-white font-semibold">
                  {approveModal.request.amount} {approveModal.request.payment_type === 'vip' ? 'días' : 'Coins'}
                </p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Precio Pagado</p>
                <p className="text-green-400 font-bold text-lg">${approveModal.request.price}</p>
              </div>
            </div>

            <div className="bg-green-600/10 border border-green-500/30 rounded-lg p-4 mb-6">
              <p className="text-green-300 text-sm flex items-start gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>Al aprobar este pago, el usuario recibirá {approveModal.request.payment_type === 'vip' ? 'su membresía VIP' : 'sus Coins'} inmediatamente y se le enviará una notificación.</span>
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setApproveModal({ show: false, request: null })}
                disabled={processing !== null}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleApprove}
                disabled={processing !== null}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {processing !== null ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Aprobar Pago</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectModal.show && rejectModal.request && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-red-500/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-red-600/20 p-3 rounded-full">
                  <XCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Rechazar Pago</h3>
                  <p className="text-sm text-gray-400">{rejectModal.request.profiles.username || rejectModal.request.profiles.email}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setRejectModal({ show: false, request: null });
                  setRejectionReason('');
                }}
                disabled={processing !== null}
                className="text-gray-400 hover:text-white transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
                <p className="text-yellow-300 text-sm flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>El usuario recibirá una notificación con el motivo del rechazo. Sé claro y profesional.</span>
                </p>
              </div>

              <label className="block text-white font-medium mb-2">
                Motivo del Rechazo
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Ej: Comprobante de pago inválido, información incorrecta, monto no coincide, etc."
                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none h-32"
                maxLength={500}
                disabled={processing !== null}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-gray-500">{rejectionReason.length}/500 caracteres</span>
                {rejectionReason.length < 10 && rejectionReason.length > 0 && (
                  <span className="text-sm text-yellow-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Mínimo 10 caracteres
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setRejectModal({ show: false, request: null });
                  setRejectionReason('');
                }}
                disabled={processing !== null}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleReject}
                disabled={processing !== null || rejectionReason.trim().length < 10}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {processing !== null ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5" />
                    <span>Rechazar Pago</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {clearHistoryModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-red-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-red-600/20 p-3 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Limpiar Historial</h3>
                <p className="text-sm text-gray-400">Esta acción no se puede deshacer</p>
              </div>
            </div>

            <p className="text-gray-300 mb-6">
              ¿Estás seguro de eliminar todo el historial de pagos procesados (aprobados y rechazados)?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setClearHistoryModal(false)}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={handleClearHistory}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Trash2 className="w-5 h-5" />
                <span>Eliminar Todo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
