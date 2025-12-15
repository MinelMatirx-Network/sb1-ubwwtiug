import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Crown, CreditCard, CheckCircle, MessageCircle, Star, Rocket, TrendingUp, Users, Shield, Upload, AlertCircle, XCircle } from 'lucide-react';
import VIPBadge from '../VIP/VIPBadge';

interface PaymentMethod {
  id: string;
  name: string;
  type: string;
  details: any;
}

type VIPView = 'selection' | 'vip' | 'vip_plus';
type PurchaseType = 'vip' | 'vip_plus';

interface BuyCoinsVIPProps {
  onAuthRequired: () => void;
}

export default function BuyCoinsVIP({ onAuthRequired }: BuyCoinsVIPProps) {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [vipView, setVIPView] = useState<VIPView>('selection');
  const [purchaseType, setPurchaseType] = useState<PurchaseType>('vip');
  const [paymentReference, setPaymentReference] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [idCard, setIdCard] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [qrConfig, setQrConfig] = useState<any>(null);

  useEffect(() => {
    fetchPaymentMethods();
    loadQRConfig();
  }, []);

  const loadQRConfig = async () => {
    try {
      const { data } = await supabase
        .from('admin_qr_config')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) setQrConfig(data);
    } catch (error) {
      console.error('Error cargando configuración QR:', error);
    }
  };

  const fetchPaymentMethods = async () => {
    const { data } = await supabase
      .from('admin_settings')
      .select('*')
      .eq('setting_key', 'payment_methods')
      .maybeSingle();

    if (data?.setting_value) {
      const methods = data.setting_value as any;
      const methodsList: PaymentMethod[] = [];

      if (methods.paypal?.enabled) {
        methodsList.push({
          id: 'paypal',
          name: 'PayPal',
          type: 'paypal',
          details: methods.paypal
        });
      }
      if (methods.qr_bolivia?.enabled) {
        methodsList.push({
          id: 'qr_bolivia',
          name: 'QR Bolivia',
          type: 'qr',
          details: methods.qr_bolivia
        });
      }
      if (methods.bank_transfer?.enabled) {
        methodsList.push({
          id: 'bank_transfer',
          name: 'Transferencia Bancaria',
          type: 'bank',
          details: methods.bank_transfer
        });
      }
      if (methods.tigo_money?.enabled) {
        methodsList.push({
          id: 'tigo_money',
          name: 'Tigo Money',
          type: 'tigo',
          details: methods.tigo_money
        });
      }

      setPaymentMethods(methodsList);
    }
  };

  const calculatePrice = () => {
    if (purchaseType === 'vip') {
      return 30;
    } else {
      return 60;
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('El archivo no debe superar 5MB');
        return;
      }
      setProofFile(file);
      setError('');
    }
  };

  const uploadProof = async (): Promise<string | null> => {
    if (!proofFile || !user) return null;

    setUploading(true);
    try {
      const fileExt = proofFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(fileName, proofFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error subiendo comprobante:', error);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!selectedMethod) {
      setError('Selecciona un método de pago');
      return;
    }

    const methodType = selectedMethod.type;

    if (methodType === 'paypal') {
      if (!paymentReference.trim()) {
        setError('Ingresa el ID de transacción de PayPal');
        return;
      }
      if (!proofFile) {
        setError('Sube el comprobante de tu pago');
        return;
      }
    }

    if (methodType === 'qr') {
      if (!accountNumber.trim()) {
        setError('Ingresa tu número de cuenta bancaria');
        return;
      }
      if (!proofFile) {
        setError('Sube el comprobante de tu pago');
        return;
      }
    }

    if (methodType === 'tigo') {
      if (!phoneNumber.trim()) {
        setError('Ingresa tu número de teléfono de Bolivia');
        return;
      }
      if (!idCard.trim()) {
        setError('Ingresa tu número de carnet');
        return;
      }
      if (!proofFile) {
        setError('Sube el comprobante de tu pago');
        return;
      }
    }

    if (methodType === 'bank') {
      if (!accountNumber.trim()) {
        setError('Ingresa tu número de cuenta bancaria');
        return;
      }
      if (!proofFile) {
        setError('Sube el comprobante de tu pago');
        return;
      }
    }

    setLoading(true);

    try {
      let proofUrl = null;
      if (proofFile) {
        proofUrl = await uploadProof();
        if (!proofUrl) {
          throw new Error('Error al subir el comprobante');
        }
      }

      let paymentIdValue = '';
      if (methodType === 'paypal') {
        paymentIdValue = paymentReference;
      } else if (methodType === 'tigo') {
        paymentIdValue = `${phoneNumber}|${idCard}`;
      } else {
        paymentIdValue = accountNumber;
      }

      const vipDays = 30;
      const { error: vipError } = await supabase.from('payment_requests').insert({
        user_id: profile!.id,
        payment_method: methodType,
        payment_type: purchaseType,
        amount: vipDays,
        price: calculatePrice(),
        payment_id: paymentIdValue,
        proof_url: proofUrl,
        status: 'pending'
      });

      if (vipError) throw vipError;

      setSuccess(true);
      setPaymentReference('');
      setAccountNumber('');
      setPhoneNumber('');
      setIdCard('');
      setProofFile(null);
      setSelectedMethod(null);
    } catch (err: any) {
      setError(err.message || 'Error al procesar el pago');
    } finally {
      setLoading(false);
    }
  };

  const openWhatsAppSupport = () => {
    window.open('https://wa.me/59112345678?text=Hola,%20necesito%20ayuda%20con%20mi%20pago', '_blank');
  };

  const handleSelection = (type: VIPView) => {
    console.log('handleSelection called', { authLoading, user: !!user, profile: !!profile, type });

    if (authLoading) {
      console.log('Still loading, skipping selection');
      return;
    }

    if (!user) {
      console.log('No user found, requesting auth');
      onAuthRequired();
      return;
    }

    if (!profile) {
      console.log('User exists but profile not loaded, requesting auth');
      onAuthRequired();
      return;
    }

    console.log('User and profile valid, proceeding with selection');
    setVIPView(type);
    if (type === 'vip') {
      setPurchaseType('vip');
    } else if (type === 'vip_plus') {
      setPurchaseType('vip_plus');
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
            <span className="ml-3 text-gray-400">Cargando...</span>
          </div>
        </div>
      </div>
    );
  }

  if (vipView === 'selection') {
    return (
      <div className="max-w-5xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">
            Planes VIP
          </h1>
          <p className="text-gray-400">
            Elige el plan que mejor se adapte a tus necesidades
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div
            onClick={() => handleSelection('vip')}
            className="group relative bg-gradient-to-br from-zinc-900 via-zinc-900 to-yellow-900/20 border-2 border-yellow-500 rounded-xl p-8 cursor-pointer transition-all duration-500 hover:shadow-2xl hover:shadow-yellow-500/40 hover:scale-105 hover:-translate-y-3 animate-fade-in animation-delay-100"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 via-yellow-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="relative z-10">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 blur-2xl opacity-50 group-hover:opacity-70 transition-opacity"></div>
                  <Crown className="relative w-20 h-20 text-yellow-400 animate-bounce-slow drop-shadow-2xl" />
                </div>
              </div>

              <h2 className="text-3xl font-black text-white text-center mb-3">VIP</h2>
              <div className="flex justify-center mb-6">
                <VIPBadge tier="vip" />
              </div>

              <div className="text-center mb-6">
                <div className="text-4xl font-black bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent">$30</div>
                <p className="text-gray-400 text-sm mt-1">por mes</p>
              </div>

              <div className="space-y-3 mb-8 text-sm">
                <div className="flex items-center gap-3 text-gray-200 bg-yellow-500/5 p-2 rounded-lg">
                  <Star className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <span className="font-medium">20 publicaciones diarias</span>
                </div>
                <div className="flex items-center gap-3 text-gray-200 bg-yellow-500/5 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <span className="font-medium">Mayor visibilidad</span>
                </div>
                <div className="flex items-center gap-3 text-gray-200 bg-yellow-500/5 p-2 rounded-lg">
                  <Shield className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <span className="font-medium">Badge dorado exclusivo</span>
                </div>
                <div className="flex items-center gap-3 text-gray-200 bg-yellow-500/5 p-2 rounded-lg">
                  <Users className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <span className="font-medium">Soporte prioritario</span>
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 hover:from-yellow-500 hover:via-yellow-600 hover:to-yellow-700 text-white font-bold py-4 rounded-xl transition-all transform group-hover:scale-105 shadow-xl shadow-yellow-500/50 hover:shadow-yellow-500/70">
                Hacerse VIP
              </button>
            </div>
          </div>

          <div
            onClick={() => handleSelection('vip_plus')}
            className="group relative bg-gradient-to-br from-zinc-900 via-zinc-900 to-red-900/20 border-2 border-red-500 rounded-xl p-8 cursor-pointer transition-all duration-500 hover:shadow-2xl hover:shadow-red-500/40 hover:scale-105 hover:-translate-y-3 animate-fade-in animation-delay-200"
          >
            <div className="absolute top-4 right-4 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full animate-pulse shadow-lg">
              POPULAR
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 via-orange-500/5 to-transparent rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            <div className="relative z-10">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 blur-2xl opacity-50 group-hover:opacity-70 transition-opacity"></div>
                  <Rocket className="relative w-20 h-20 text-red-500 animate-bounce-slow drop-shadow-2xl" />
                </div>
              </div>

              <h2 className="text-3xl font-black text-white text-center mb-3">VIP+</h2>
              <div className="flex justify-center mb-6">
                <VIPBadge tier="vip_plus" />
              </div>

              <div className="text-center mb-6">
                <div className="text-4xl font-black bg-gradient-to-r from-red-600 via-orange-500 to-red-600 bg-clip-text text-transparent">$60</div>
                <p className="text-gray-400 text-sm mt-1">por mes</p>
              </div>

              <div className="space-y-3 mb-8 text-sm">
                <div className="flex items-center gap-3 text-gray-200 bg-red-500/5 p-2 rounded-lg">
                  <Rocket className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="font-semibold">45 publicaciones diarias</span>
                </div>
                <div className="flex items-center gap-3 text-gray-200 bg-red-500/5 p-2 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span className="font-semibold">Máxima prioridad</span>
                </div>
                <div className="flex items-center gap-3 text-gray-200 bg-red-500/5 p-2 rounded-lg">
                  <Shield className="w-5 h-5 text-red-500 flex-shrink-0" />
                  <span className="font-semibold">Badge exclusivo animado</span>
                </div>
                <div className="flex items-center gap-3 text-gray-200 bg-red-500/5 p-2 rounded-lg">
                  <Star className="w-5 h-5 text-orange-500 flex-shrink-0" />
                  <span className="font-semibold">Destacado gratis</span>
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-red-600 via-orange-500 to-red-600 hover:from-red-700 hover:via-orange-600 hover:to-red-700 text-white font-bold py-4 rounded-xl transition-all transform group-hover:scale-105 shadow-xl shadow-red-500/50 hover:shadow-red-500/70">
                Hacerse VIP+
              </button>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes fade-in {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          @keyframes bounce-slow {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-10px);
            }
          }
          .animate-fade-in {
            animation: fade-in 0.6s ease-out forwards;
          }
          .animation-delay-100 {
            animation-delay: 0.1s;
            opacity: 0;
          }
          .animation-delay-200 {
            animation-delay: 0.2s;
            opacity: 0;
          }
          .animate-bounce-slow {
            animation: bounce-slow 3s ease-in-out infinite;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-slide-in">
      <button
        onClick={() => {
          setVIPView('selection');
          setSelectedMethod(null);
          setPaymentReference('');
          setProofFile(null);
        }}
        className="mb-6 text-gray-400 hover:text-white transition-colors flex items-center gap-2"
      >
        ← Volver a la selección
      </button>

      <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            {purchaseType === 'vip' ? (
              <>
                <Crown className="w-7 h-7 text-yellow-500" />
                Comprar VIP
              </>
            ) : (
              <>
                <Rocket className="w-7 h-7 text-red-500" />
                Comprar VIP+
              </>
            )}
          </h2>
          <button
            onClick={openWhatsAppSupport}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Soporte
          </button>
        </div>

        {success && (
          <div className="bg-green-900/50 border border-green-600 text-green-200 px-4 py-3 rounded mb-4 flex items-start gap-3 animate-fade-in">
            <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">¡Pago enviado!</p>
              <p className="text-sm mt-1">
                Tu pago está en revisión. Recibirás una notificación en tu cuenta cuando sea aprobado (máximo 24 horas).
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded mb-4 animate-fade-in">
            {error}
          </div>
        )}

        {paymentMethods.length === 0 ? (
          <div className="bg-yellow-900/50 border border-yellow-600 text-yellow-200 px-4 py-3 rounded flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No hay métodos de pago configurados</p>
              <p className="text-sm mt-1">
                El administrador debe configurar los métodos de pago en el panel administrativo.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <VIPBadge tier={purchaseType === 'vip' ? 'vip' : 'vip_plus'} />
                    <p className="text-gray-300 mt-2">
                      {purchaseType === 'vip' ? '20' : '45'} publicaciones por día durante 30 días
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-black text-white">${calculatePrice()}</p>
                    <p className="text-gray-400 text-sm">por mes</p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Método de Pago
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setSelectedMethod(method)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      selectedMethod?.id === method.id
                        ? 'border-red-600 bg-red-900/30'
                        : 'border-zinc-700 bg-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    <CreditCard className="w-6 h-6 text-red-500 mb-2" />
                    <p className="text-white font-semibold">{method.name}</p>
                  </button>
                ))}
              </div>
            </div>

            {selectedMethod && (
              <>
                {selectedMethod.type === 'paypal' && (
                  <div className="space-y-4 bg-blue-900/20 border border-blue-500/30 rounded-xl p-6">
                    <div className="text-center mb-4">
                      <p className="text-blue-300 font-medium mb-2">Realiza tu pago a:</p>
                      <p className="text-white text-lg font-bold">{selectedMethod.details.email}</p>
                      <p className="text-sm text-gray-400 mt-2">Monto: ${calculatePrice().toFixed(2)}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        ID de Transacción de PayPal: *
                      </label>
                      <input
                        type="text"
                        value={paymentReference}
                        onChange={(e) => setPaymentReference(e.target.value)}
                        placeholder="Ej: 4X123456789ABC"
                        className="w-full px-4 py-3 bg-black/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Comprobante de Pago: *
                      </label>
                      <div className="relative">
                        <label className="cursor-pointer bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-3 transform hover:scale-105">
                          <Upload className="w-6 h-6" />
                          {proofFile ? proofFile.name : 'Subir Comprobante'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                      {proofFile && (
                        <div className="mt-3 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                          <p className="text-blue-300 text-sm flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            {proofFile.name}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedMethod.type === 'qr' && (
                  <div className="space-y-4 bg-green-900/20 border border-green-500/30 rounded-xl p-6">
                    {qrConfig?.qr_image_url ? (
                      <div className="text-center mb-6">
                        <p className="text-green-300 font-medium mb-4">Escanea este código QR:</p>
                        <div className="inline-block p-4 bg-white rounded-xl shadow-2xl">
                          <img
                            src={qrConfig.qr_image_url}
                            alt="QR Code"
                            className="w-64 h-64 object-contain mx-auto"
                          />
                        </div>
                        {qrConfig.instructions && (
                          <p className="text-sm text-gray-400 mt-4">{qrConfig.instructions}</p>
                        )}
                        <p className="text-lg font-bold text-white mt-4">
                          Monto a pagar: ${calculatePrice().toFixed(2)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-yellow-400 text-sm text-center">
                        El administrador aún no ha configurado el código QR
                      </p>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Número de Cuenta Bancaria: *
                      </label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="Tu número de cuenta bancaria"
                        className="w-full px-4 py-3 bg-black/40 border border-green-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Número de cuenta desde donde realizas el pago
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Comprobante de Pago: *
                      </label>
                      <div className="relative">
                        <label className="cursor-pointer bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-3 transform hover:scale-105">
                          <Upload className="w-6 h-6" />
                          {proofFile ? proofFile.name : 'Subir Comprobante'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                      {proofFile && (
                        <div className="mt-3 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
                          <p className="text-green-300 text-sm flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            {proofFile.name}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedMethod.type === 'tigo' && (
                  <div className="space-y-4 bg-orange-900/20 border border-orange-500/30 rounded-xl p-6">
                    <div className="text-center mb-4">
                      <p className="text-orange-300 font-medium mb-2">Realiza tu pago con Tigo Money a:</p>
                      <p className="text-white text-lg font-bold">{selectedMethod.details.phone_number}</p>
                      <p className="text-sm text-gray-400 mt-2">Monto: ${calculatePrice().toFixed(2)}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Número de Teléfono (Bolivia): *
                      </label>
                      <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Ej: 77123456"
                        className="w-full px-4 py-3 bg-black/40 border border-orange-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Número de Carnet: *
                      </label>
                      <input
                        type="text"
                        value={idCard}
                        onChange={(e) => setIdCard(e.target.value)}
                        placeholder="Tu número de carnet"
                        className="w-full px-4 py-3 bg-black/40 border border-orange-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Comprobante de Pago: *
                      </label>
                      <div className="relative">
                        <label className="cursor-pointer bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white px-6 py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-3 transform hover:scale-105">
                          <Upload className="w-6 h-6" />
                          {proofFile ? proofFile.name : 'Subir Comprobante'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                      {proofFile && (
                        <div className="mt-3 p-3 bg-orange-500/20 border border-orange-500/30 rounded-lg">
                          <p className="text-orange-300 text-sm flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            {proofFile.name}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedMethod.type === 'bank' && (
                  <div className="space-y-4 bg-purple-900/20 border border-purple-500/30 rounded-xl p-6">
                    <div className="text-center mb-4">
                      <p className="text-purple-300 font-medium mb-2">Realiza tu transferencia bancaria a:</p>
                      <div className="bg-black/30 border border-purple-500/20 rounded-lg p-4 mt-3">
                        <p className="text-gray-400 text-sm">Banco:</p>
                        <p className="text-white font-bold text-lg">{selectedMethod.details.bank_name}</p>
                        <p className="text-gray-400 text-sm mt-2">Cuenta:</p>
                        <p className="text-white font-bold">{selectedMethod.details.account_number}</p>
                        <p className="text-gray-400 text-sm mt-2">Titular:</p>
                        <p className="text-white font-bold">{selectedMethod.details.account_holder}</p>
                      </div>
                      <p className="text-sm text-gray-400 mt-3">Monto: ${calculatePrice().toFixed(2)}</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Número de Cuenta Bancaria: *
                      </label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="Tu número de cuenta bancaria"
                        className="w-full px-4 py-3 bg-black/40 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Número de cuenta desde donde realizas la transferencia
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Comprobante de Pago: *
                      </label>
                      <div className="relative">
                        <label className="cursor-pointer bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white px-6 py-4 rounded-lg font-medium transition-all flex items-center justify-center gap-3 transform hover:scale-105">
                          <Upload className="w-6 h-6" />
                          {proofFile ? proofFile.name : 'Subir Comprobante'}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                            disabled={uploading}
                          />
                        </label>
                      </div>
                      {proofFile && (
                        <div className="mt-3 p-3 bg-purple-500/20 border border-purple-500/30 rounded-lg">
                          <p className="text-purple-300 text-sm flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            {proofFile.name}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || uploading}
                  className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-900/30"
                >
                  {loading ? 'Enviando...' : uploading ? 'Subiendo...' : `Pagar $${calculatePrice().toFixed(2)}`}
                </button>
              </>
            )}
          </form>
        )}
      </div>

      <style>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
