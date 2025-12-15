import { AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

interface AgeWarningModalProps {
  onAccept: () => void;
}

export default function AgeWarningModal({ onAccept }: AgeWarningModalProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`fixed inset-0 backdrop-blur-md bg-black/40 flex items-center justify-center z-50 p-4 transition-all duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`bg-gradient-to-br from-gray-900 to-black border-2 border-red-600 rounded-2xl p-8 max-w-md w-full shadow-2xl transform transition-all duration-700 ${
          isVisible ? 'scale-100 rotate-0' : 'scale-50 -rotate-12'
        }`}
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-600/20 rounded-full mb-4 animate-pulse">
            <AlertTriangle className="w-12 h-12 text-red-500 animate-bounce" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2 animate-pulse">Advertencia +18</h2>
          <div className="h-1 w-24 bg-gradient-to-r from-red-600 to-red-800 mx-auto rounded-full animate-pulse"></div>
        </div>

        <div className="bg-red-900/20 border border-red-600/30 rounded-xl p-6 mb-6 transform hover:scale-105 transition-transform duration-300">
          <p className="text-red-200 text-center leading-relaxed mb-4 font-medium">
            Este es un sitio exclusivo para adultos mayores de 18 años.
          </p>
          <p className="text-red-300 text-center text-sm leading-relaxed">
            Si tienes menos de 18 años, tu cuenta puede ser <span className="font-bold text-red-400 animate-pulse">BANEADA</span>.
          </p>
        </div>

        <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-xl p-4 mb-6 transform hover:scale-105 transition-transform duration-300">
          <p className="text-yellow-200 text-center text-sm">
            Al continuar, confirmas que eres mayor de edad y aceptas los términos de uso.
          </p>
        </div>

        <button
          onClick={onAccept}
          className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-red-900/50 animate-pulse hover:animate-none"
        >
          Soy mayor de 18 años - Aceptar
        </button>

        <p className="text-gray-500 text-xs text-center mt-4">
          Al hacer clic en &quot;Aceptar&quot;, confirmas que tienes 18 años o más
        </p>
      </div>
    </div>
  );
}
