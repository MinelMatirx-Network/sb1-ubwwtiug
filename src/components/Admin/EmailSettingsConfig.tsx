import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Mail, Save, Send, CheckCircle2, AlertCircle, Eye, EyeOff, Loader } from 'lucide-react';

interface EmailSettings {
  id: string;
  smtp_host: string;
  smtp_port: number;
  smtp_user: string;
  smtp_password: string;
  smtp_from_email: string;
  smtp_from_name: string;
  is_enabled: boolean;
  provider: string;
  resend_api_key?: string;
  test_email?: string;
}

const PROVIDERS = [
  { value: 'resend', label: 'Resend (Recomendado)', host: '', port: 0 },
  { value: 'gmail', label: 'Gmail (SMTP no soportado)', host: 'smtp.gmail.com', port: 587 },
  { value: 'sendgrid', label: 'SendGrid', host: 'smtp.sendgrid.net', port: 587 },
  { value: 'mailgun', label: 'Mailgun', host: 'smtp.mailgun.org', port: 587 },
  { value: 'custom', label: 'Personalizado', host: '', port: 587 },
];

export default function EmailSettingsConfig() {
  const [settings, setSettings] = useState<EmailSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('email_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings(data);
      } else {
        setSettings({
          id: '',
          smtp_host: '',
          smtp_port: 587,
          smtp_user: '',
          smtp_password: '',
          smtp_from_email: '',
          smtp_from_name: 'InstanSex',
          is_enabled: false,
          provider: 'resend',
          resend_api_key: '',
          test_email: '',
        });
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleProviderChange = (provider: string) => {
    const selected = PROVIDERS.find(p => p.value === provider);
    if (selected && settings) {
      setSettings({
        ...settings,
        provider,
        smtp_host: selected.host,
        smtp_port: selected.port,
      });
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
          .from('email_settings')
          .update({
            ...settings,
            updated_by: user?.id,
            updated_at: new Date().toISOString(),
          })
          .eq('id', settings.id);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('email_settings')
          .insert({
            ...settings,
            updated_by: user?.id,
          })
          .select()
          .single();

        if (error) throw error;
        if (data) setSettings(data);
      }

      setMessage({ type: 'success', text: 'Configuración guardada exitosamente' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    setMessage(null);

    try {
      if (!settings?.smtp_from_email || !settings?.smtp_from_name) {
        throw new Error('Debes configurar el Email Remitente y el Nombre Remitente antes de enviar un email de prueba');
      }

      if (settings.provider === 'resend' && !settings?.resend_api_key) {
        throw new Error('Debes configurar la API Key de Resend antes de enviar un email de prueba');
      }

      const { data: { user } } = await supabase.auth.getUser();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session || !user) {
        throw new Error('No hay sesión activa. Por favor inicia sesión nuevamente.');
      }

      if (!user.email) {
        throw new Error('No se pudo obtener tu email de usuario');
      }

      console.log('Enviando email de prueba a:', user.email);

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: user.email,
            subject: '🧪 Prueba de Configuración SMTP - InstanSex',
            html: `
              <html>
                <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background: linear-gradient(135deg, #DC2626 0%, #991B1B 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                    <h1 style="color: white; margin: 0;">🎉 InstanSex</h1>
                  </div>
                  <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #1f2937;">¡Configuración SMTP Exitosa! 🎊</h2>
                    <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                      Este es un correo de prueba para confirmar que tu configuración SMTP está funcionando correctamente.
                    </p>
                    <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
                      Si estás viendo este mensaje, significa que tu servidor de correo está configurado y listo para enviar emails.
                    </p>
                    <div style="background: #dcfce7; border-left: 4px solid #16a34a; padding: 15px; margin: 20px 0;">
                      <p style="color: #15803d; margin: 0; font-weight: bold;">✓ SMTP configurado correctamente</p>
                    </div>
                    <div style="background: #e0f2fe; border: 1px solid #0284c7; border-radius: 8px; padding: 15px; margin-top: 20px;">
                      <p style="color: #0369a1; margin: 0; font-size: 14px;">
                        <strong>Configuración actual:</strong><br>
                        📧 Remitente: ${settings.smtp_from_email}<br>
                        👤 Nombre: ${settings.smtp_from_name}<br>
                        🔧 Proveedor: ${settings.provider === 'resend' ? 'Resend' : settings.provider}
                      </p>
                    </div>
                  </div>
                  <div style="text-align: center; margin-top: 20px; color: #9ca3af; font-size: 12px;">
                    <p>© 2024 InstanSex. Todos los derechos reservados.</p>
                  </div>
                </body>
              </html>
            `,
            text: `¡Configuración SMTP Exitosa! Este es un correo de prueba para confirmar que tu configuración SMTP está funcionando correctamente.\n\nRemitente: ${settings.smtp_from_email}\nNombre: ${settings.smtp_from_name}\nProveedor: ${settings.provider}`,
          }),
        }
      );

      console.log('Respuesta recibida, status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          throw new Error(`Error del servidor (${response.status}): ${errorText}`);
        }
        throw new Error(errorData.error || `Error del servidor: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Respuesta JSON:', data);

      if (!data.success) {
        throw new Error(data.error || 'Error desconocido al enviar el email');
      }

      setMessage({
        type: 'success',
        text: `✅ Correo de prueba enviado exitosamente a ${user.email}. Revisa tu bandeja de entrada (y la carpeta de spam).`
      });
    } catch (error: any) {
      console.error('Error completo:', error);
      let errorMessage = 'Error al enviar el correo de prueba';

      if (error.message) {
        errorMessage = error.message;
      } else if (error.toString().includes('Failed to fetch')) {
        errorMessage = 'No se pudo conectar con el servidor. Verifica que hayas guardado la configuración primero.';
      }

      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setTesting(false);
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

  return (
    <div className="bg-zinc-900 rounded-xl border border-red-900/30 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-red-600 to-red-700 rounded-lg">
          <Mail className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Configuración SMTP</h2>
          <p className="text-gray-400 text-sm">Configura el servidor de correo para enviar emails</p>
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

      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="is_enabled"
            checked={settings.is_enabled}
            onChange={(e) => setSettings({ ...settings, is_enabled: e.target.checked })}
            className="w-5 h-5 rounded bg-zinc-800 border-zinc-700 text-red-600 focus:ring-red-500"
          />
          <label htmlFor="is_enabled" className="text-white font-semibold">
            Activar envío de correos SMTP
          </label>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-300 mb-2">
            Proveedor de Email
          </label>
          <select
            value={settings.provider}
            onChange={(e) => handleProviderChange(e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
          >
            {PROVIDERS.map(provider => (
              <option key={provider.value} value={provider.value}>
                {provider.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Selecciona un proveedor o usa configuración personalizada
          </p>
        </div>

        {settings.provider === 'resend' && (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
            <h3 className="text-blue-400 font-semibold mb-2">Resend (Recomendado)</h3>
            <p className="text-sm text-gray-300 mb-3">
              Resend es un servicio profesional de emails, gratis hasta 3,000 emails/mes.
            </p>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              API Key de Resend
            </label>
            <input
              type="text"
              value={settings.resend_api_key || ''}
              onChange={(e) => setSettings({ ...settings, resend_api_key: e.target.value })}
              placeholder="re_..."
              className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500 mb-2"
            />
            <div className="text-xs text-gray-400 space-y-1">
              <p>Para obtener tu API key:</p>
              <ol className="list-decimal list-inside pl-2 space-y-1">
                <li>Ve a <a href="https://resend.com/signup" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">resend.com/signup</a></li>
                <li>Crea una cuenta gratis</li>
                <li>Ve a API Keys y crea una nueva key</li>
                <li>Pega la key aquí</li>
              </ol>
            </div>
          </div>
        )}

        {settings.provider !== 'resend' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Servidor SMTP
                </label>
                <input
                  type="text"
                  value={settings.smtp_host}
                  onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
                  placeholder="smtp.example.com"
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Puerto
                </label>
                <input
                  type="number"
                  value={settings.smtp_port}
                  onChange={(e) => setSettings({ ...settings, smtp_port: parseInt(e.target.value) })}
                  placeholder="587"
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Usuario SMTP
              </label>
              <input
                type="text"
                value={settings.smtp_user}
                onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })}
                placeholder="usuario@example.com"
                className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Contraseña SMTP
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={settings.smtp_password}
                  onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 pr-12 focus:outline-none focus:border-red-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Email Remitente
            </label>
            <input
              type="email"
              value={settings.smtp_from_email}
              onChange={(e) => setSettings({ ...settings, smtp_from_email: e.target.value })}
              placeholder={settings.provider === 'resend' ? "onboarding@resend.dev" : "noreply@instansex.com"}
              className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
            />
            {settings.provider === 'resend' && (
              <p className="text-xs text-blue-400 mt-1">
                Usa <code className="bg-zinc-900 px-2 py-0.5 rounded">onboarding@resend.dev</code> para probar inmediatamente
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Nombre Remitente
            </label>
            <input
              type="text"
              value={settings.smtp_from_name}
              onChange={(e) => setSettings({ ...settings, smtp_from_name: e.target.value })}
              placeholder="InstanSex"
              className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {settings.provider === 'resend' && settings.smtp_from_email === 'onboarding@resend.dev' && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
            <h3 className="text-yellow-400 font-semibold mb-2 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Email de Prueba Restringido
            </h3>
            <p className="text-sm text-gray-300 mb-3">
              Con onboarding@resend.dev solo puedes enviar correos a un email específico. Ingresa el email que recibirá los correos de prueba:
            </p>
            <label className="block text-sm font-semibold text-gray-300 mb-2">
              Email Autorizado para Pruebas
            </label>
            <input
              type="email"
              value={settings.test_email || ''}
              onChange={(e) => setSettings({ ...settings, test_email: e.target.value })}
              placeholder="tu@email.com"
              className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-yellow-500"
            />
            <p className="text-xs text-yellow-300 mt-2">
              Solo este email podrá recibir correos mientras uses onboarding@resend.dev. Para enviar a cualquier email, verifica tu dominio en <a href="https://resend.com/domains" target="_blank" rel="noopener noreferrer" className="underline">resend.com/domains</a>
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50"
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

          <button
            onClick={handleTestEmail}
            disabled={testing || !settings.is_enabled}
            className="flex-1 flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-6 rounded-lg transition-all disabled:opacity-50"
          >
            {testing ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Enviar Email de Prueba
              </>
            )}
          </button>
        </div>

        <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
          <h3 className="text-white font-semibold mb-2">Información Importante</h3>
          {settings.provider === 'resend' ? (
            <ul className="space-y-1 text-sm text-gray-400">
              <li>• <span className="text-blue-400 font-semibold">Resend es la opción recomendada</span> - Gratis hasta 3,000 emails/mes</li>
              <li>• Solo necesitas: <span className="text-white font-semibold">API Key, Email Remitente y Nombre</span></li>
              <li>• Los campos de Servidor, Puerto, Usuario y Contraseña NO son necesarios</li>
              <li>• Para empezar usa: <code className="text-blue-400 bg-zinc-900 px-2 py-1 rounded">onboarding@resend.dev</code> como remitente</li>
              <li>• Después puedes verificar tu propio dominio en Resend</li>
            </ul>
          ) : (
            <ul className="space-y-1 text-sm text-gray-400">
              <li>• <span className="text-yellow-400 font-semibold">Advertencia:</span> SMTP directo NO está soportado por limitaciones técnicas</li>
              <li>• Gmail SMTP NO funcionará desde esta plataforma</li>
              <li>• Se recomienda usar <span className="text-blue-400 font-semibold">Resend</span> en su lugar</li>
              <li>• Los correos se enviarán desde el email configurado como remitente</li>
              <li>• El email de prueba se enviará a tu dirección de admin</li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
