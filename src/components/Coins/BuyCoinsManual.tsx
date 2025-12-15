import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Coins, CreditCard, Sparkles, Zap, Crown, Rocket, Star, Upload, Image as ImageIcon, CheckCircle, QrCode } from 'lucide-react';

interface CoinPackage {
  coins: number;
  price: number;
  popular?: boolean;
  bestValue?: boolean;
  icon: typeof Coins;
  gradient: string;
}

const coinPackages: CoinPackage[] = [
  { coins: 25, price: 1.25, icon: Coins, gradient: 'from-gray-500 to-gray-600' },
  { coins: 50, price: 2.50, icon: Sparkles, gradient: 'from-blue-500 to-blue-600' },
  { coins: 100, price: 5, popular: true, icon: Star, gradient: 'from-green-500 to-green-600' },
  { coins: 200, price: 10, icon: Zap, gradient: 'from-purple-500 to-purple-600' },
  { coins: 500, price: 25, bestValue: true, icon: Crown, gradient: 'from-yellow-500 to-orange-500' },
  { coins: 1000, price: 50, icon: Rocket, gradient: 'from-red-500 to-pink-600' }
];

interface BuyCoinsManualProps {
  onAuthRequired?: () => void;
}

export default function BuyCoinsManual({ onAuthRequired }: BuyCoinsManualProps = {}) {
  const { user, profile } = useAuth();
  const [selectedPackage, setSelectedPackage] = useState<CoinPackage | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'qr' | 'tigo' | 'bank' | null>(null);
  const [paymentId, setPaymentId] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [idCard, setIdCard] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [qrConfig, setQrConfig] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<any>(null);

  useEffect(() => {
    loadPaymentConfig();
  }, []);

  const loadPaymentConfig = async () => {
    try {
      const [qrResult, methodsResult] = await Promise.all([
        supabase
          .from('admin_qr_config')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('admin_settings')
          .select('*')
          .eq('setting_key', 'payment_methods')
          .maybeSingle()
      ]);

      if (qrResult.data) setQrConfig(qrResult.data);
      if (methodsResult.data?.setting_value) {
        setPaymentMethods(methodsResult.data.setting_value);
      }
    } catch (error) {
      console.error('Error cargando configuración de pagos:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('El archivo no debe superar 5MB');
        return;
      }
      setProofFile(file);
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

  const handleSubmit = async () => {
    if (!selectedPackage || !paymentMethod || !user) return;

    if (paymentMethod === 'paypal') {
      if (!paymentId.trim()) {
        alert('Ingresa el ID de transacción de PayPal');
        return;
      }
      if (!proofFile) {
        alert('Sube el comprobante de tu pago');
        return;
      }
    }

    if (paymentMethod === 'qr') {
      if (!accountNumber.trim()) {
        alert('Ingresa tu número de cuenta bancaria');
        return;
      }
      if (!proofFile) {
        alert('Sube el comprobante de tu pago');
        return;
      }
    }

    if (paymentMethod === 'tigo') {
      if (!phoneNumber.trim()) {
        alert('Ingresa tu número de teléfono de Bolivia');
        return;
      }
      if (!idCard.trim()) {
        alert('Ingresa tu número de carnet');
        return;
      }
      if (!proofFile) {
        alert('Sube el comprobante de tu pago');
        return;
      }
    }

    if (paymentMethod === 'bank') {
      if (!accountNumber.trim()) {
        alert('Ingresa tu número de cuenta bancaria');
        return;
      }
      if (!proofFile) {
        alert('Sube el comprobante de tu pago');
        return;
      }
    }

    setLoading(true);
    setMessage('');

    try {
      let proofUrl = null;
      if (proofFile) {
        proofUrl = await uploadProof();
        if (!proofUrl) {
          throw new Error('Error al subir el comprobante');
        }
      }

      let paymentIdValue = '';
      if (paymentMethod === 'paypal') {
        paymentIdValue = paymentId;
      } else if (paymentMethod === 'tigo') {
        paymentIdValue = `${phoneNumber}|${idCard}`;
      } else {
        paymentIdValue = accountNumber;
      }

      const { error } = await supabase
        .from('payment_requests')
        .insert({
          user_id: user.id,
          payment_method: paymentMethod,
          payment_type: 'coins',
          amount: selectedPackage.coins,
          price: selectedPackage.price,
          payment_id: paymentIdValue,
          proof_url: proofUrl,
          status: 'pending'
        });

      if (error) throw error;

      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          console.error('No hay sesión activa para enviar el email');
        } else {
          const { data: functionData, error: functionError } = await supabase.functions.invoke('send-payment-notification', {
            body: {
              userId: user.id,
              templateType: 'payment_pending',
              variables: {
                product_name: `${selectedPackage.coins} Coins`,
                amount: `$${selectedPackage.price}`
              }
            }
          });

          if (functionError) {
            console.error('Error en función de email:', functionError);
          } else {
            console.log('Email enviado exitosamente:', functionData);
          }
        }
      } catch (emailError: any) {
        console.error('Error enviando notificación de pago pendiente:', emailError);
      }

      setMessage('¡Petición enviada exitosamente! En 24 horas recibirás tus ' + selectedPackage.coins + ' coins una vez verificado el pago.');
      setSelectedPackage(null);
      setPaymentMethod(null);
      setPaymentId('');
      setAccountNumber('');
      setPhoneNumber('');
      setIdCard('');
      setProofFile(null);

      setTimeout(() => setMessage(''), 10000);
    } catch (error: any) {
      alert('Error al enviar solicitud: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || !profile) {
    return (
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Coins className="w-12 h-12 text-yellow-500 animate-pulse" />
            <h1 className="text-4xl font-bold text-white">Tienda de Coins</h1>
          </div>
          <p className="text-gray-400 text-lg">Compra coins para destacar tus publicaciones</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {coinPackages.map((pkg) => {
            const IconComponent = pkg.icon;
            return (
              <div
                key={pkg.coins}
                className="relative bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-gray-700 rounded-xl p-6 opacity-75"
              >
                {pkg.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                      MÁS POPULAR
                    </span>
                  </div>
                )}

                {pkg.bestValue && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                    <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                      MEJOR VALOR
                    </span>
                  </div>
                )}

                <div className="flex flex-col items-center text-center">
                  <div className={`bg-gradient-to-br ${pkg.gradient} p-4 rounded-full mb-4 shadow-lg`}>
                    <IconComponent className="w-12 h-12 text-white" />
                  </div>

                  <h3 className="text-3xl font-bold text-white mb-2">
                    {pkg.coins} <span className="text-yellow-400">Coins</span>
                  </h3>

                  <div className="text-4xl font-bold bg-gradient-to-r from-green-400 to-green-500 bg-clip-text text-transparent mb-4">
                    ${pkg.price.toFixed(2)}
                  </div>

                  <div className="w-full py-3 px-6 rounded-lg font-bold text-center bg-gray-600 text-gray-400 cursor-not-allowed">
                    Ver Detalles
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center py-16">
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-12 max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-white mb-4">Inicia sesión para comprar</h2>
            <p className="text-gray-400 mb-6">Necesitas una cuenta para adquirir coins</p>
            <button
              onClick={() => {
                if (onAuthRequired) {
                  onAuthRequired();
                } else {
                  window.location.href = '/';
                }
              }}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105"
            >
              Iniciar Sesión
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Coins className="w-12 h-12 text-yellow-500 animate-pulse" />
          <h1 className="text-4xl font-bold text-white">Tienda de Coins</h1>
        </div>
        <p className="text-gray-400 text-lg">Compra coins para destacar tus publicaciones</p>
        <div className="mt-4 inline-block bg-gradient-to-r from-yellow-900/30 to-yellow-800/30 border border-yellow-600 rounded-xl px-6 py-3">
          <p className="text-yellow-400 font-bold text-xl flex items-center gap-2">
            Tu saldo: {profile.coins} <Coins className="w-5 h-5" />
          </p>
        </div>
      </div>

      {message && (
        <div className="bg-gradient-to-r from-green-900/50 to-green-800/50 border-2 border-green-500 text-green-200 px-6 py-4 rounded-xl mb-8 max-w-2xl mx-auto text-center animate-pulse">
          <CheckCircle className="w-8 h-8 mx-auto mb-2" />
          <p className="font-bold text-lg">{message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {coinPackages.map((pkg) => {
          const IconComponent = pkg.icon;
          const isSelected = selectedPackage?.coins === pkg.coins;
          return (
            <div
              key={pkg.coins}
              onClick={() => setSelectedPackage(pkg)}
              className={`relative bg-gradient-to-br from-gray-900 to-gray-800 border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${
                isSelected
                  ? 'border-red-500 shadow-2xl shadow-red-900/50 scale-105'
                  : 'border-gray-700 hover:border-red-500'
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg animate-bounce">
                    MÁS POPULAR
                  </span>
                </div>
              )}

              {pkg.bestValue && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                  <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg animate-pulse">
                    MEJOR VALOR
                  </span>
                </div>
              )}

              <div className="flex flex-col items-center text-center">
                <div className={`bg-gradient-to-br ${pkg.gradient} p-4 rounded-full mb-4 shadow-lg transform transition-transform duration-300 ${isSelected ? 'scale-110' : ''}`}>
                  <IconComponent className="w-12 h-12 text-white" />
                </div>

                <h3 className="text-3xl font-bold text-white mb-2">
                  {pkg.coins} <span className="text-yellow-400">Coins</span>
                </h3>

                <div className="text-4xl font-bold bg-gradient-to-r from-green-400 to-green-500 bg-clip-text text-transparent mb-4">
                  ${pkg.price.toFixed(2)}
                </div>

                <div className={`w-full py-3 px-6 rounded-lg font-bold text-center transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-red-600 to-red-700 text-white'
                    : 'bg-gradient-to-r ' + pkg.gradient + ' text-white'
                }`}>
                  {isSelected ? '✓ Seleccionado' : 'Seleccionar'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedPackage && (
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-red-500/30 rounded-xl p-8 mb-12 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-6 text-center">Completa tu Compra</h2>

          <div className="bg-black/30 border border-red-500/20 rounded-lg p-6 mb-6 text-center">
            <p className="text-gray-400 mb-2">Has seleccionado:</p>
            <p className="text-3xl font-bold text-white">
              {selectedPackage.coins} Coins
            </p>
            <p className="text-2xl font-bold text-green-400 mt-2">
              ${selectedPackage.price.toFixed(2)}
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Selecciona tu método de pago:
            </label>
            {!paymentMethods || (!paymentMethods.paypal?.enabled && !paymentMethods.qr_bolivia?.enabled && !paymentMethods.tigo_money?.enabled && !paymentMethods.bank_transfer?.enabled) ? (
              <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-xl p-6 text-center">
                <p className="text-yellow-300 font-semibold mb-2">
                  No hay métodos de pago configurados
                </p>
                <p className="text-yellow-200/80 text-sm">
                  Por favor contacta al administrador para que configure los métodos de pago.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paymentMethods.paypal?.enabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`p-6 rounded-xl border-2 transition-all transform hover:scale-105 ${
                      paymentMethod === 'paypal'
                        ? 'border-blue-500 bg-blue-900/30 shadow-lg shadow-blue-900/50'
                        : 'border-gray-700 bg-gray-800 hover:border-blue-500'
                    }`}
                  >
                    <CreditCard className="w-10 h-10 text-blue-400 mx-auto mb-3" />
                    <p className="text-white font-bold text-lg">PayPal</p>
                    <p className="text-gray-400 text-sm mt-1">Pago internacional</p>
                  </button>
                )}

                {paymentMethods.qr_bolivia?.enabled && qrConfig && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qr')}
                    className={`p-6 rounded-xl border-2 transition-all transform hover:scale-105 ${
                      paymentMethod === 'qr'
                        ? 'border-green-500 bg-green-900/30 shadow-lg shadow-green-900/50'
                        : 'border-gray-700 bg-gray-800 hover:border-green-500'
                    }`}
                  >
                    <QrCode className="w-10 h-10 text-green-400 mx-auto mb-3" />
                    <p className="text-white font-bold text-lg">Código QR Bolivia</p>
                    <p className="text-gray-400 text-sm mt-1">Pago con QR</p>
                  </button>
                )}

                {paymentMethods.tigo_money?.enabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('tigo')}
                    className={`p-6 rounded-xl border-2 transition-all transform hover:scale-105 ${
                      paymentMethod === 'tigo'
                        ? 'border-orange-500 bg-orange-900/30 shadow-lg shadow-orange-900/50'
                        : 'border-gray-700 bg-gray-800 hover:border-orange-500'
                    }`}
                  >
                    <CreditCard className="w-10 h-10 text-orange-400 mx-auto mb-3" />
                    <p className="text-white font-bold text-lg">Tigo Money</p>
                    <p className="text-gray-400 text-sm mt-1">Pago Bolivia</p>
                  </button>
                )}

                {paymentMethods.bank_transfer?.enabled && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bank')}
                    className={`p-6 rounded-xl border-2 transition-all transform hover:scale-105 ${
                      paymentMethod === 'bank'
                        ? 'border-purple-500 bg-purple-900/30 shadow-lg shadow-purple-900/50'
                        : 'border-gray-700 bg-gray-800 hover:border-purple-500'
                    }`}
                  >
                    <CreditCard className="w-10 h-10 text-purple-400 mx-auto mb-3" />
                    <p className="text-white font-bold text-lg">Cuenta Bancaria</p>
                    <p className="text-gray-400 text-sm mt-1">Transferencia directa</p>
                  </button>
                )}
              </div>
            )}
          </div>

          {paymentMethod === 'paypal' && paymentMethods?.paypal?.email && (
            <div className="space-y-4 bg-blue-900/20 border border-blue-500/30 rounded-xl p-6">
              <div className="text-center mb-4">
                <p className="text-blue-300 font-medium mb-2">Realiza tu pago a:</p>
                <p className="text-white text-lg font-bold">{paymentMethods.paypal.email}</p>
                <p className="text-sm text-gray-400 mt-2">Monto: ${selectedPackage.price.toFixed(2)}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  ID de Transacción de PayPal: *
                </label>
                <input
                  type="text"
                  value={paymentId}
                  onChange={(e) => setPaymentId(e.target.value)}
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

              <button
                onClick={handleSubmit}
                disabled={loading || !paymentId.trim() || !proofFile || uploading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
              >
                {loading ? 'Enviando...' : uploading ? 'Subiendo...' : 'Enviar Solicitud'}
              </button>
            </div>
          )}

          {paymentMethod === 'qr' && qrConfig && (
            <div className="space-y-4 bg-green-900/20 border border-green-500/30 rounded-xl p-6">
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
                  Monto a pagar: ${selectedPackage.price.toFixed(2)}
                </p>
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

              <button
                onClick={handleSubmit}
                disabled={loading || !accountNumber.trim() || !proofFile || uploading}
                className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
              >
                {loading ? 'Enviando...' : uploading ? 'Subiendo...' : 'Enviar Solicitud'}
              </button>
            </div>
          )}

          {paymentMethod === 'tigo' && paymentMethods?.tigo_money?.phone_number && (
            <div className="space-y-4 bg-orange-900/20 border border-orange-500/30 rounded-xl p-6">
              <div className="text-center mb-4">
                <p className="text-orange-300 font-medium mb-2">Realiza tu pago con Tigo Money a:</p>
                <p className="text-white text-lg font-bold">{paymentMethods.tigo_money.phone_number}</p>
                <p className="text-sm text-gray-400 mt-2">Monto: ${selectedPackage.price.toFixed(2)}</p>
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

              <button
                onClick={handleSubmit}
                disabled={loading || !phoneNumber.trim() || !idCard.trim() || !proofFile || uploading}
                className="w-full bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
              >
                {loading ? 'Enviando...' : uploading ? 'Subiendo...' : 'Enviar Solicitud'}
              </button>
            </div>
          )}

          {paymentMethod === 'bank' && paymentMethods?.bank_transfer && (
            <div className="space-y-4 bg-purple-900/20 border border-purple-500/30 rounded-xl p-6">
              <div className="text-center mb-4">
                <p className="text-purple-300 font-medium mb-2">Realiza tu transferencia bancaria a:</p>
                <div className="bg-black/30 border border-purple-500/20 rounded-lg p-4 mt-3">
                  <p className="text-gray-400 text-sm">Banco:</p>
                  <p className="text-white font-bold text-lg">{paymentMethods.bank_transfer.bank_name}</p>
                  <p className="text-gray-400 text-sm mt-2">Cuenta:</p>
                  <p className="text-white font-bold">{paymentMethods.bank_transfer.account_number}</p>
                  <p className="text-gray-400 text-sm mt-2">Titular:</p>
                  <p className="text-white font-bold">{paymentMethods.bank_transfer.account_holder}</p>
                </div>
                <p className="text-sm text-gray-400 mt-3">Monto: ${selectedPackage.price.toFixed(2)}</p>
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

              <button
                onClick={handleSubmit}
                disabled={loading || !accountNumber.trim() || !proofFile || uploading}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105"
              >
                {loading ? 'Enviando...' : uploading ? 'Subiendo...' : 'Enviar Solicitud'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
