import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { LogIn, Sparkles, Copy, ExternalLink } from 'lucide-react';

interface LoginProps {
  onToggle: () => void;
}

export default function Login({ onToggle }: LoginProps) {
  const { signIn } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [showAccountCheck, setShowAccountCheck] = useState(false);
  const [checkIdentifier, setCheckIdentifier] = useState('');
  const [checkMessage, setCheckMessage] = useState('');

  const isAdminEmail = false;

  const handleCheckAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckMessage('');
    setLoading(true);

    try {
      let emailToCheck = checkIdentifier;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(checkIdentifier)) {
        const { data, error: searchError } = await supabase.rpc('find_user_by_username_or_email', {
          search_term: checkIdentifier
        });

        if (searchError) throw new Error('Error al buscar el usuario');

        if (data && data.length > 0) {
          emailToCheck = data[0].user_email;
          setCheckMessage(`✓ Cuenta encontrada. Email: ${emailToCheck}. Puedes intentar iniciar sesión con este email o tu nombre de usuario.`);
        } else {
          setCheckMessage('✗ No se encontró ninguna cuenta con ese nombre de usuario. Verifica que sea correcto o intenta registrarte.');
        }
      } else {
        const { data, error } = await supabase
          .from('profiles')
          .select('email, username, display_name')
          .eq('email', checkIdentifier)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setCheckMessage(`✓ Cuenta encontrada. Usuario: @${data.username}. Nombre: ${data.display_name}. Puedes iniciar sesión con tu email o nombre de usuario.`);
        } else {
          setCheckMessage('✗ No se encontró ninguna cuenta con ese email. Verifica que sea correcto o intenta registrarte.');
        }
      }
    } catch (error: any) {
      console.error('Error checking account:', error);
      setCheckMessage('Error al verificar la cuenta. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage('');
    setResetToken('');
    setLoading(true);

    try {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(resetEmail)) {
        throw new Error('Por favor ingresa un correo electrónico válido');
      }

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) {
        throw new Error('Configuración del sistema incompleta. Contacta al administrador.');
      }

      const response = await fetch(
        `${supabaseUrl}/functions/v1/request-password-reset`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: resetEmail }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setResetMessage('✓ Se ha enviado un enlace de recuperación a tu correo electrónico. Por favor revisa tu bandeja de entrada y spam. El enlace es válido por 1 hora.');
        setResetEmail('');
      } else if (data.emailConfigError && data.token) {
        setResetToken(data.token);
        const errorMsg = data.error || 'El sistema de correos no está configurado correctamente.';
        setResetMessage(`⚠️ ${errorMsg}\n\nTu token de recuperación se ha generado y está disponible abajo. Copia el enlace completo y ábrelo en tu navegador.`);
      } else {
        if (data.error && data.error.includes('Email settings not configured')) {
          throw new Error('El sistema de correos no está configurado. Por favor contacta al administrador.');
        } else if (data.error && data.error.includes('Email sending is not enabled')) {
          throw new Error('El envío de correos está deshabilitado. Por favor contacta al administrador.');
        } else if (data.error && data.error.includes('Email template not found')) {
          throw new Error('La plantilla de correo no está disponible. Por favor contacta al administrador.');
        }
        throw new Error(data.error || 'Error al enviar el correo');
      }
    } catch (err: any) {
      console.error('Error in password reset request:', err);
      if (err.message === 'Failed to fetch') {
        setResetMessage('✗ No se pudo conectar al servidor. Verifica tu conexión a internet o contacta al administrador.');
      } else {
        setResetMessage(`✗ ${err.message || 'Error al enviar el correo de recuperación. Verifica que el correo sea correcto.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let emailToUse = identifier;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(identifier)) {
        const { data, error: searchError } = await supabase.rpc('find_user_by_username_or_email', {
          search_term: identifier
        });

        if (searchError) {
          console.error('Error buscando usuario:', searchError);
          throw new Error('Error al buscar el usuario');
        }

        if (data && data.length > 0) {
          emailToUse = data[0].user_email;
        } else {
          throw new Error('Nombre de usuario no encontrado');
        }
      }

      await signIn(emailToUse, password, rememberMe);
    } catch (err: any) {
      console.error('Error during login:', err);
      if (err.message?.includes('Invalid login credentials') || err.message?.includes('invalid')) {
        setError('Usuario o contraseña incorrectos. Si olvidaste tu contraseña, usa "¿Olvidaste tu contraseña?" o verifica si tu cuenta existe con "¿No estás seguro si tu cuenta existe?"');
      } else if (err.message?.includes('Email not confirmed')) {
        setError('Por favor confirma tu correo electrónico antes de iniciar sesión. Si no recibiste el correo, contacta al administrador.');
      } else if (err.message?.includes('Nombre de usuario no encontrado')) {
        setError('El nombre de usuario ingresado no existe. Usa "¿No estás seguro si tu cuenta existe?" para verificar o regístrate si no tienes cuenta.');
      } else {
        setError(err.message || 'Error al iniciar sesión');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-950 via-black to-red-900 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-zinc-900/80 backdrop-blur-sm border border-red-800 rounded-2xl shadow-2xl p-8 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="bg-gradient-to-br from-red-600 to-red-800 p-4 rounded-full shadow-lg shadow-red-900/50">
              {isAdminEmail ? (
                <Sparkles className="w-8 h-8 text-yellow-300" />
              ) : (
                <LogIn className="w-8 h-8 text-white" />
              )}
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-4xl font-bold text-center bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent mb-3">
              {isAdminEmail ? 'Acceso Administrativo' : 'InstanSex'}
            </h2>
            <p className="text-center text-gray-300 mb-6 text-lg font-semibold">
              {isAdminEmail ? 'Bienvenido, Administrador' : 'Accede a contenido exclusivo'}
            </p>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-lg mb-4 animate-pulse">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Usuario o Correo Electrónico
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
                placeholder="usuario o tu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent transition-all"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center">
              <input
                id="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 bg-zinc-800 border-zinc-700 rounded focus:ring-2 focus:ring-red-600 text-red-600 cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2 text-sm text-gray-300 cursor-pointer select-none">
                Recordar inicio de sesión
              </label>
            </div>

            {isAdminEmail && (
              <div className="bg-gradient-to-r from-yellow-900/30 to-red-900/30 border border-yellow-700/50 rounded-lg p-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
                <p className="text-yellow-200 text-sm font-semibold">Acceso Administrativo Detectado</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg shadow-red-900/30"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Iniciando...
                </span>
              ) : (
                isAdminEmail ? 'Acceder al Panel' : 'Entrar'
              )}
            </button>
          </form>

          <div className="mt-4 text-center space-y-2">
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="block w-full text-sm text-gray-400 hover:text-red-400 transition-colors"
            >
              ¿Olvidaste tu contraseña?
            </button>
            <button
              type="button"
              onClick={() => setShowAccountCheck(true)}
              className="block w-full text-sm text-gray-400 hover:text-blue-400 transition-colors"
            >
              ¿No estás seguro si tu cuenta existe?
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-400">
              ¿No tienes cuenta?{' '}
              <button
                onClick={onToggle}
                className="text-red-500 hover:text-red-400 font-semibold transition-colors"
              >
                Regístrate aquí
              </button>
            </p>
          </div>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-600">Solo para mayores de 18 años</p>
          </div>
        </div>
      </div>

      {showForgotPassword && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-red-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold text-red-500 mb-4">Recuperar Contraseña</h3>

            {resetMessage && (
              <div className={`mb-4 p-3 rounded-lg ${
                resetMessage.includes('Error')
                  ? 'bg-red-900/50 border border-red-600 text-red-200'
                  : 'bg-green-900/50 border border-green-600 text-green-200'
              }`}>
                {resetMessage}
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                  placeholder="tu@email.com"
                />
              </div>

              {resetToken && (
                <div className="space-y-3">
                  <div className="p-4 bg-gradient-to-br from-yellow-900/30 to-orange-900/30 border-2 border-yellow-600/50 rounded-xl">
                    <p className="text-sm font-bold text-yellow-200 mb-3">
                      Enlace de Recuperación Generado:
                    </p>
                    <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-700 mb-3">
                      <p className="text-xs text-white break-all font-mono">
                        {`${window.location.origin}/reset-password?token=${resetToken}`}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(`${window.location.origin}/reset-password?token=${resetToken}`);
                          alert('Enlace copiado al portapapeles');
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                      >
                        <Copy className="w-4 h-4" />
                        Copiar Enlace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href = `/reset-password?token=${resetToken}`;
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Ir Ahora
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 text-center">
                    Este enlace es válido por 1 hora. Guárdalo en un lugar seguro.
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? 'Enviando...' : 'Enviar Enlace'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setResetMessage('');
                    setResetEmail('');
                    setResetToken('');
                  }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>

            {!resetToken && (
              <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-700/50 rounded-lg">
                <p className="text-sm text-yellow-200">
                  <strong>Nota:</strong> Si no recibes el correo, se generará un enlace de recuperación que podrás copiar y usar directamente.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {showAccountCheck && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-blue-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold text-blue-500 mb-4">Verificar Cuenta</h3>

            <p className="text-gray-300 text-sm mb-4">
              Ingresa tu email o nombre de usuario para verificar si tu cuenta existe en el sistema.
            </p>

            {checkMessage && (
              <div className={`mb-4 p-3 rounded-lg ${
                checkMessage.includes('✗')
                  ? 'bg-red-900/50 border border-red-600 text-red-200'
                  : 'bg-green-900/50 border border-green-600 text-green-200'
              }`}>
                {checkMessage}
              </div>
            )}

            <form onSubmit={handleCheckAccount} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email o Nombre de Usuario
                </label>
                <input
                  type="text"
                  value={checkIdentifier}
                  onChange={(e) => setCheckIdentifier(e.target.value)}
                  required
                  className="w-full px-4 py-3 bg-zinc-800/50 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  placeholder="tu@email.com o usuario"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50"
                >
                  {loading ? 'Verificando...' : 'Verificar Cuenta'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAccountCheck(false);
                    setCheckMessage('');
                    setCheckIdentifier('');
                  }}
                  className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-lg transition-all"
                >
                  Cancelar
                </button>
              </div>
            </form>

            <div className="mt-4 p-3 bg-blue-900/20 border border-blue-700/50 rounded-lg">
              <p className="text-sm text-blue-200">
                <strong>Ayuda:</strong> Si tu cuenta no existe, puedes registrarte. Si existe pero no recuerdas tu contraseña, usa "¿Olvidaste tu contraseña?" o contacta al administrador.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
