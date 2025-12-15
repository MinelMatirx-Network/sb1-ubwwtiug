import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Upload, Save, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function QRConfig() {
  const { user } = useAuth();
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [instructions, setInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [qrEnabled, setQrEnabled] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  useEffect(() => {
    checkQRStatus();
    loadQRConfig();
  }, []);

  const checkQRStatus = async () => {
    try {
      const { data } = await supabase
        .from('admin_settings')
        .select('*')
        .eq('setting_key', 'payment_methods')
        .maybeSingle();

      if (data?.setting_value) {
        const methods = data.setting_value as any;
        setQrEnabled(methods.qr_bolivia?.enabled || false);
      }
    } catch (error) {
      console.error('Error verificando estado QR:', error);
    } finally {
      setCheckingStatus(false);
    }
  };

  const loadQRConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_qr_config')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setQrImageUrl(data.qr_image_url);
        setInstructions(data.instructions || '');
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
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('admin-qr')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('admin-qr')
        .getPublicUrl(filePath);

      setQrImageUrl(publicUrl);
      setMessage('Imagen cargada correctamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error al cargar imagen: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!qrImageUrl || !user) return;

    setLoading(true);
    try {
      const { data: existingConfig } = await supabase
        .from('admin_qr_config')
        .select('id')
        .limit(1)
        .maybeSingle();

      if (existingConfig) {
        const { error } = await supabase
          .from('admin_qr_config')
          .update({
            qr_image_url: qrImageUrl,
            instructions: instructions,
            updated_at: new Date().toISOString(),
            updated_by: user.id
          })
          .eq('id', existingConfig.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('admin_qr_config')
          .insert({
            qr_image_url: qrImageUrl,
            instructions: instructions,
            updated_by: user.id
          });

        if (error) throw error;
      }

      setMessage('Configuración guardada exitosamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage('Error al guardar: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  if (checkingStatus) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-6 border border-red-500/20">
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <ImageIcon className="w-6 h-6 text-red-500" />
        Configurar Código QR
      </h2>

      {!qrEnabled && (
        <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-yellow-300 font-semibold mb-1">
              Método de pago QR deshabilitado
            </p>
            <p className="text-yellow-200/80 text-sm">
              El método de pago por código QR está deshabilitado. Ve a la pestaña "Configuración" y habilita el método "Código QR" para que los usuarios puedan usarlo.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Imagen del QR
          </label>

          <div className="flex flex-col items-center gap-4">
            {qrImageUrl && (
              <div className="w-80 h-80 rounded-lg overflow-hidden border-2 border-red-500/30 bg-white p-4">
                <img
                  src={qrImageUrl}
                  alt="QR Code"
                  className="w-full h-full object-contain"
                />
              </div>
            )}

            <label className="cursor-pointer bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2">
              <Upload className="w-5 h-5" />
              {qrImageUrl ? 'Cambiar Imagen' : 'Subir Imagen'}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          {uploading && (
            <p className="text-sm text-yellow-400 text-center mt-2">
              Subiendo imagen...
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Instrucciones Adicionales
          </label>
          <textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Ej: Enviar pago a nombre de..."
            rows={4}
            className="w-full px-4 py-3 bg-black/30 border border-red-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={loading || !qrImageUrl}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          {loading ? 'Guardando...' : 'Guardar Configuración'}
        </button>

        {message && (
          <div className={`p-4 rounded-lg ${
            message.includes('Error')
              ? 'bg-red-500/20 border border-red-500/30 text-red-400'
              : 'bg-green-500/20 border border-green-500/30 text-green-400'
          }`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
