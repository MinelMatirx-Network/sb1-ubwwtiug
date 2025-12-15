import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, Save, CreditCard, QrCode, Smartphone, Building2, CheckCircle, AlertTriangle, DollarSign } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface PaymentMethodConfig {
  paypal: {
    enabled: boolean;
    email: string;
    instructions: string;
  };
  qr_bolivia: {
    enabled: boolean;
    instructions: string;
  };
  tigo_money: {
    enabled: boolean;
    phone_number: string;
    instructions: string;
  };
  bank_transfer: {
    enabled: boolean;
    bank_name: string;
    account_number: string;
    account_holder: string;
    instructions: string;
  };
}

export default function PaymentMethodsConfig() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const [config, setConfig] = useState<PaymentMethodConfig>({
    paypal: { enabled: false, email: '', instructions: '' },
    qr_bolivia: { enabled: false, instructions: '' },
    tigo_money: { enabled: false, phone_number: '', instructions: '' },
    bank_transfer: { enabled: false, bank_name: '', account_number: '', account_holder: '', instructions: '' }
  });

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      const [methodsResult, qrResult] = await Promise.all([
        supabase
          .from('admin_settings')
          .select('*')
          .eq('setting_key', 'payment_methods')
          .maybeSingle(),
        supabase
          .from('admin_qr_config')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle()
      ]);

      if (methodsResult.data?.setting_value) {
        setConfig(methodsResult.data.setting_value as PaymentMethodConfig);
      }

      if (qrResult.data) {
        setQrImageUrl(qrResult.data.qr_image_url);
        setConfig(prev => ({
          ...prev,
          qr_bolivia: {
            ...prev.qr_bolivia,
            instructions: qrResult.data.instructions || ''
          }
        }));
      }
    } catch (error) {
      console.error('Error cargando configuración:', error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `qr-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('admin-qr')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('admin-qr')
        .getPublicUrl(fileName);

      setQrImageUrl(publicUrl);
      setMessage('Imagen QR cargada correctamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error al cargar imagen: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data: existingSettings } = await supabase
        .from('admin_settings')
        .select('id')
        .eq('setting_key', 'payment_methods')
        .maybeSingle();

      if (existingSettings) {
        await supabase
          .from('admin_settings')
          .update({
            setting_value: config,
            updated_at: new Date().toISOString(),
            updated_by: user.id
          })
          .eq('setting_key', 'payment_methods');
      } else {
        await supabase
          .from('admin_settings')
          .insert({
            setting_key: 'payment_methods',
            setting_value: config,
            updated_by: user.id
          });
      }

      if (config.qr_bolivia.enabled && qrImageUrl) {
        const { data: existingQR } = await supabase
          .from('admin_qr_config')
          .select('id')
          .limit(1)
          .maybeSingle();

        if (existingQR) {
          await supabase
            .from('admin_qr_config')
            .update({
              qr_image_url: qrImageUrl,
              instructions: config.qr_bolivia.instructions,
              updated_at: new Date().toISOString(),
              updated_by: user.id
            })
            .eq('id', existingQR.id);
        } else {
          await supabase
            .from('admin_qr_config')
            .insert({
              qr_image_url: qrImageUrl,
              instructions: config.qr_bolivia.instructions,
              updated_by: user.id
            });
        }
      }

      setMessage('Configuración guardada exitosamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error al guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const hasAnyEnabled = config.paypal.enabled || config.qr_bolivia.enabled || config.tigo_money.enabled || config.bank_transfer.enabled;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-red-500/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <DollarSign className="w-6 h-6 text-red-500" />
              Configuración de Métodos de Pago
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Configura los métodos de pago disponibles para los usuarios
            </p>
          </div>
        </div>

        {!hasAnyEnabled && (
          <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-xl p-4 mb-6 flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-300 font-semibold mb-1">
                No hay métodos de pago habilitados
              </p>
              <p className="text-yellow-200/80 text-sm">
                Habilita al menos un método de pago para que los usuarios puedan comprar coins o VIP.
              </p>
            </div>
          </div>
        )}

        {message && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.includes('Error')
              ? 'bg-red-500/20 border border-red-500/30 text-red-400'
              : 'bg-green-500/20 border border-green-500/30 text-green-400'
          }`}>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              {message}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* PayPal */}
          <div className={`bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-2 rounded-xl p-6 transition-all ${
            config.paypal.enabled ? 'border-blue-500/50' : 'border-gray-700/50'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/20 p-3 rounded-lg">
                  <CreditCard className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">PayPal</h3>
                  <p className="text-sm text-gray-400">Pagos internacionales</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.paypal.enabled}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    paypal: { ...prev.paypal, enabled: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {config.paypal.enabled && (
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email de PayPal *
                  </label>
                  <input
                    type="email"
                    value={config.paypal.email}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      paypal: { ...prev.paypal, email: e.target.value }
                    }))}
                    placeholder="tu-email@paypal.com"
                    className="w-full px-4 py-3 bg-black/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Instrucciones Adicionales
                  </label>
                  <textarea
                    value={config.paypal.instructions}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      paypal: { ...prev.paypal, instructions: e.target.value }
                    }))}
                    placeholder="Ej: Enviar como Amigos y Familia, incluir tu email en la nota..."
                    rows={3}
                    className="w-full px-4 py-3 bg-black/40 border border-blue-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* QR Bolivia */}
          <div className={`bg-gradient-to-br from-green-900/20 to-green-800/20 border-2 rounded-xl p-6 transition-all ${
            config.qr_bolivia.enabled ? 'border-green-500/50' : 'border-gray-700/50'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-green-500/20 p-3 rounded-lg">
                  <QrCode className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Código QR</h3>
                  <p className="text-sm text-gray-400">QR Bolivia</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.qr_bolivia.enabled}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    qr_bolivia: { ...prev.qr_bolivia, enabled: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>

            {config.qr_bolivia.enabled && (
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Imagen del QR *
                  </label>
                  {qrImageUrl && (
                    <div className="mb-3 w-40 h-40 rounded-lg overflow-hidden border-2 border-green-500/30 bg-white p-2">
                      <img
                        src={qrImageUrl}
                        alt="QR Code"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <label className="cursor-pointer bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 w-fit">
                    <Upload className="w-4 h-4" />
                    {qrImageUrl ? 'Cambiar Imagen' : 'Subir Imagen'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                  {uploading && <p className="text-sm text-yellow-400 mt-2">Subiendo...</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Instrucciones Adicionales
                  </label>
                  <textarea
                    value={config.qr_bolivia.instructions}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      qr_bolivia: { ...prev.qr_bolivia, instructions: e.target.value }
                    }))}
                    placeholder="Ej: Enviar captura del comprobante, incluir tu número de cuenta..."
                    rows={3}
                    className="w-full px-4 py-3 bg-black/40 border border-green-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Tigo Money */}
          <div className={`bg-gradient-to-br from-orange-900/20 to-orange-800/20 border-2 rounded-xl p-6 transition-all ${
            config.tigo_money.enabled ? 'border-orange-500/50' : 'border-gray-700/50'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-orange-500/20 p-3 rounded-lg">
                  <Smartphone className="w-6 h-6 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Tigo Money</h3>
                  <p className="text-sm text-gray-400">Pagos móviles Bolivia</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.tigo_money.enabled}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    tigo_money: { ...prev.tigo_money, enabled: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-orange-600"></div>
              </label>
            </div>

            {config.tigo_money.enabled && (
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Número de Teléfono *
                  </label>
                  <input
                    type="tel"
                    value={config.tigo_money.phone_number}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      tigo_money: { ...prev.tigo_money, phone_number: e.target.value }
                    }))}
                    placeholder="77123456"
                    className="w-full px-4 py-3 bg-black/40 border border-orange-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Instrucciones Adicionales
                  </label>
                  <textarea
                    value={config.tigo_money.instructions}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      tigo_money: { ...prev.tigo_money, instructions: e.target.value }
                    }))}
                    placeholder="Ej: Enviar captura de comprobante, indicar nombre completo..."
                    rows={3}
                    className="w-full px-4 py-3 bg-black/40 border border-orange-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Transferencia Bancaria */}
          <div className={`bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-2 rounded-xl p-6 transition-all ${
            config.bank_transfer.enabled ? 'border-purple-500/50' : 'border-gray-700/50'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-purple-500/20 p-3 rounded-lg">
                  <Building2 className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Transferencia Bancaria</h3>
                  <p className="text-sm text-gray-400">Bancos Bolivia</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.bank_transfer.enabled}
                  onChange={(e) => setConfig(prev => ({
                    ...prev,
                    bank_transfer: { ...prev.bank_transfer, enabled: e.target.checked }
                  }))}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            {config.bank_transfer.enabled && (
              <div className="space-y-4 mt-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nombre del Banco *
                  </label>
                  <input
                    type="text"
                    value={config.bank_transfer.bank_name}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      bank_transfer: { ...prev.bank_transfer, bank_name: e.target.value }
                    }))}
                    placeholder="Ej: Banco Nacional de Bolivia"
                    className="w-full px-4 py-3 bg-black/40 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Número de Cuenta *
                  </label>
                  <input
                    type="text"
                    value={config.bank_transfer.account_number}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      bank_transfer: { ...prev.bank_transfer, account_number: e.target.value }
                    }))}
                    placeholder="1234567890"
                    className="w-full px-4 py-3 bg-black/40 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Titular de la Cuenta *
                  </label>
                  <input
                    type="text"
                    value={config.bank_transfer.account_holder}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      bank_transfer: { ...prev.bank_transfer, account_holder: e.target.value }
                    }))}
                    placeholder="Juan Pérez"
                    className="w-full px-4 py-3 bg-black/40 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Instrucciones Adicionales
                  </label>
                  <textarea
                    value={config.bank_transfer.instructions}
                    onChange={(e) => setConfig(prev => ({
                      ...prev,
                      bank_transfer: { ...prev.bank_transfer, instructions: e.target.value }
                    }))}
                    placeholder="Ej: Enviar comprobante de transferencia por email..."
                    rows={3}
                    className="w-full px-4 py-3 bg-black/40 border border-purple-500/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors resize-none"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 text-white px-8 py-3 rounded-lg font-bold text-lg transition-all flex items-center gap-2 transform hover:scale-105"
          >
            <Save className="w-5 h-5" />
            {loading ? 'Guardando...' : 'Guardar Configuración'}
          </button>
        </div>
      </div>
    </div>
  );
}
