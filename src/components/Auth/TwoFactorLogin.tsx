import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, Loader, AlertCircle } from 'lucide-react';

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function TwoFactorLogin({ onSuccess, onCancel }: Props) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();

    if (code.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const factors = await supabase.auth.mfa.listFactors();
      if (factors.error) throw factors.error;

      const factor = factors.data.totp[0];
      if (!factor) {
        throw new Error('No se encontró configuración de 2FA');
      }

      const challenge = await supabase.auth.mfa.challenge({ factorId: factor.id });
      if (challenge.error) throw challenge.error;

      const verify = await supabase.auth.mfa.verify({
        factorId: factor.id,
        challengeId: challenge.data.id,
        code: code
      });

      if (verify.error) throw verify.error;

      onSuccess();
    } catch (error: any) {
      setError('Código inválido. Verifica e intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-zinc-900 rounded-2xl border border-red-900/30 max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-red-600 to-red-700 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Verificación 2FA</h2>
            <p className="text-gray-400 text-sm">Ingresa el código de tu app de autenticación</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <label className="block text-white font-semibold mb-2">
              Código de 6 dígitos:
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              autoFocus
              className="w-full bg-zinc-800 border border-zinc-700 text-white text-center text-2xl font-mono rounded-lg px-4 py-4 focus:outline-none focus:border-red-500"
              maxLength={6}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 px-6 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-lg transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="flex-1 py-3 px-6 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader className="w-5 h-5 animate-spin" />
                  Verificando...
                </div>
              ) : (
                'Verificar'
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-gray-400 text-sm">
              ¿Perdiste tu dispositivo? Contacta al administrador para recuperar tu cuenta.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
