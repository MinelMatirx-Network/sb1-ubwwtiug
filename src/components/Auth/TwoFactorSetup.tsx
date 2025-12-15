import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, QrCode, Key, Copy, CheckCircle2, AlertCircle, Loader, Download } from 'lucide-react';

interface Props {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function TwoFactorSetup({ onSuccess, onCancel }: Props) {
  const [step, setStep] = useState<'intro' | 'setup' | 'verify' | 'backup'>('intro');
  const [loading, setLoading] = useState(false);
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const startSetup = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const factors = await supabase.auth.mfa.listFactors();
      if (factors.error) throw factors.error;

      const existingFactor = factors.data?.totp?.find((f: any) => f.status === 'verified');
      if (existingFactor) {
        setMessage({
          type: 'error',
          text: 'Ya tienes 2FA activado. Desactívalo primero para configurar uno nuevo.'
        });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'InstanSex 2FA'
      });

      if (error) throw error;

      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setStep('setup');
    } catch (error: any) {
      console.error('Error setting up 2FA:', error);
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async () => {
    if (verificationCode.length !== 6) {
      setMessage({ type: 'error', text: 'El código debe tener 6 dígitos' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const factors = await supabase.auth.mfa.listFactors();
      if (factors.error) throw factors.error;

      const factor = factors.data.totp[factors.data.totp.length - 1];

      const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
      if (challenge.error) throw challenge.error;

      const verify = await supabase.auth.mfa.verify({
        factorId: factor.id,
        challengeId: challenge.data.id,
        code: verificationCode
      });

      if (verify.error) throw verify.error;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ mfa_enabled: true })
        .eq('id', (await supabase.auth.getUser()).data.user?.id);

      if (updateError) throw updateError;

      await generateBackupCodes();
      setStep('backup');
    } catch (error: any) {
      setMessage({ type: 'error', text: 'Código inválido. Intenta de nuevo.' });
    } finally {
      setLoading(false);
    }
  };

  const generateBackupCodes = async () => {
    const codes: string[] = [];
    for (let i = 0; i < 10; i++) {
      const randomBytes = crypto.getRandomValues(new Uint8Array(6));
      const code = Array.from(randomBytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
        .substring(0, 10);
      codes.push(code);
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      for (const code of codes) {
        await supabase.from('user_mfa_backup_codes').insert({
          user_id: user.id,
          code: code,
          used: false
        });
      }

      setBackupCodes(codes);
    } catch (error: any) {
      console.error('Error generating backup codes:', error);
    }
  };

  const copySecret = () => {
    navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadBackupCodes = () => {
    const content = `Códigos de Respaldo InstanSex 2FA\n\nGuarda estos códigos en un lugar seguro. Cada código solo puede usarse una vez.\n\n${backupCodes.join('\n')}\n\nGenerado: ${new Date().toLocaleString()}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'instansex-backup-codes.txt';
    a.click();
  };

  const handleFinish = () => {
    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-zinc-900 rounded-2xl border border-red-900/30 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-br from-red-600 to-red-700 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Autenticación de Dos Factores</h2>
              <p className="text-gray-400 text-sm">Protege tu cuenta con un código de verificación adicional</p>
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

          {step === 'intro' && (
            <div className="space-y-6">
              <div className="bg-zinc-800/50 rounded-lg p-6 border border-zinc-700">
                <h3 className="text-white font-semibold mb-4">¿Qué es la Autenticación 2FA?</h3>
                <p className="text-gray-400 mb-4">
                  La autenticación de dos factores añade una capa extra de seguridad a tu cuenta.
                  Además de tu contraseña, necesitarás un código temporal generado por una app de autenticación.
                </p>
                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Mayor seguridad para tu cuenta</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Protección contra accesos no autorizados</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Compatible con Google Authenticator, Authy y otras apps TOTP</span>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/30">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-400">
                    <p className="font-semibold mb-1">Antes de comenzar:</p>
                    <p>Asegúrate de tener instalada una app de autenticación en tu teléfono, como Google Authenticator, Authy o Microsoft Authenticator.</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                {onCancel && (
                  <button
                    onClick={onCancel}
                    className="flex-1 py-3 px-6 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-all"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  onClick={startSetup}
                  disabled={loading}
                  className="flex-1 py-3 px-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? 'Iniciando...' : 'Comenzar Configuración'}
                </button>
              </div>
            </div>
          )}

          {step === 'setup' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-block bg-white p-4 rounded-xl mb-4">
                  {qrCode && <img src={qrCode} alt="QR Code" className="w-64 h-64" />}
                </div>
                <p className="text-gray-400 text-sm">Escanea este código QR con tu app de autenticación</p>
              </div>

              <div className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-white font-semibold text-sm">Clave Secreta (alternativa):</label>
                  <button
                    onClick={copySecret}
                    className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm"
                  >
                    {copied ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
                <code className="block bg-zinc-900 text-gray-300 p-3 rounded font-mono text-sm break-all">
                  {secret}
                </code>
                <p className="text-xs text-gray-500 mt-2">
                  Si no puedes escanear el código QR, ingresa esta clave manualmente
                </p>
              </div>

              <div>
                <label className="block text-white font-semibold mb-2">
                  Ingresa el código de 6 dígitos:
                </label>
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full bg-zinc-800 border border-zinc-700 text-white text-center text-2xl font-mono rounded-lg px-4 py-4 focus:outline-none focus:border-red-500"
                  maxLength={6}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('intro')}
                  className="flex-1 py-3 px-6 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-all"
                >
                  Atrás
                </button>
                <button
                  onClick={verifyCode}
                  disabled={loading || verificationCode.length !== 6}
                  className="flex-1 py-3 px-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader className="w-5 h-5 animate-spin" />
                      Verificando...
                    </div>
                  ) : (
                    'Verificar y Activar'
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'backup' && (
            <div className="space-y-6">
              <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/30">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                  <div>
                    <p className="text-green-400 font-semibold">2FA Activado Exitosamente</p>
                    <p className="text-green-400/80 text-sm mt-1">
                      Tu cuenta ahora está protegida con autenticación de dos factores
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-800/50 rounded-lg p-6 border border-zinc-700">
                <div className="flex items-center gap-3 mb-4">
                  <Key className="w-5 h-5 text-yellow-500" />
                  <h3 className="text-white font-semibold">Códigos de Respaldo</h3>
                </div>
                <p className="text-gray-400 text-sm mb-4">
                  Guarda estos códigos en un lugar seguro. Puedes usarlos para acceder si pierdes tu dispositivo de autenticación.
                  Cada código solo puede usarse una vez.
                </p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {backupCodes.map((code, index) => (
                    <div key={index} className="bg-zinc-900 p-3 rounded font-mono text-white text-center">
                      {code}
                    </div>
                  ))}
                </div>
                <button
                  onClick={downloadBackupCodes}
                  className="w-full flex items-center justify-center gap-2 bg-zinc-700 hover:bg-zinc-600 text-white font-semibold py-3 px-6 rounded-lg transition-all"
                >
                  <Download className="w-5 h-5" />
                  Descargar Códigos
                </button>
              </div>

              <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/30">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-400">
                    <p className="font-semibold mb-1">Importante:</p>
                    <p>No podrás ver estos códigos de nuevo. Descárgalos o guárdalos ahora.</p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleFinish}
                className="w-full py-3 px-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold rounded-lg transition-all"
              >
                Finalizar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
