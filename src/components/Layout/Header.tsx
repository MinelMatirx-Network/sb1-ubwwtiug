import { useAuth } from '../../contexts/AuthContext';
import { Crown, Coins, LogOut, User, Shield, Flame, Menu, X, LogIn, UserPlus, MessageCircle, HeadphonesIcon } from 'lucide-react';
import { Link } from '../Router';
import { useState } from 'react';
import NotificationCenter from '../Notifications/NotificationCenter';

interface HeaderProps {
  onNavigate: (view: string) => void;
  currentView: string;
  onAuthView: (mode: 'login' | 'register') => void;
}

export default function Header({ onNavigate, currentView, onAuthView }: HeaderProps) {
  const { user, profile, signOut } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-zinc-900/95 backdrop-blur-md border-b border-red-800/50 sticky top-0 z-50 shadow-xl shadow-black/50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 group"
          >
            <div className="relative">
              <Flame className="w-8 h-8 text-red-600 group-hover:text-red-500 transition-colors" />
              <div className="absolute inset-0 blur-lg bg-red-600/30 group-hover:bg-red-500/40 transition-colors"></div>
            </div>
            <span className="text-2xl font-black bg-gradient-to-r from-red-600 via-red-500 to-red-600 bg-clip-text text-transparent">
              InstanSex
            </span>
          </button>

          {user ? (
            <>
              <nav className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => onNavigate('home')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    currentView === 'home'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                      : 'text-gray-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  Inicio
                </button>
                <button
                  onClick={() => onNavigate('create-post')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    currentView === 'create-post'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                      : 'text-gray-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  Publicar
                </button>
                <button
                  onClick={() => onNavigate('buy-coins')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    currentView === 'buy-coins'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                      : 'text-gray-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  <Coins className="w-4 h-4 inline mr-1" />
                  Coins
                </button>
                <button
                  onClick={() => onNavigate('buy-vip')}
                  className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                    currentView === 'buy-vip'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                      : 'text-gray-300 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  <Crown className="w-4 h-4 inline mr-1" />
                  VIP
                </button>
              </nav>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-600/20 to-yellow-500/20 border border-yellow-600/50 px-4 py-2 rounded-full backdrop-blur-sm">
                    <Coins className="w-5 h-5 text-yellow-500 animate-pulse" />
                    <span className="font-black text-white text-lg">{profile?.coins ?? 0}</span>
                  </div>
                  <div className="absolute inset-0 blur-md bg-yellow-500/10 rounded-full -z-10"></div>
                </div>

                {profile?.is_admin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="hidden md:flex items-center gap-2 bg-gradient-to-r from-red-600 via-red-700 to-red-600 hover:from-yellow-600 hover:via-red-600 hover:to-yellow-600 text-white px-4 py-2 rounded-full font-bold transition-all shadow-lg shadow-red-900/40 hover:shadow-yellow-500/40 relative overflow-hidden group animate-pulse hover:animate-none"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/30 to-yellow-500/0 animate-[shimmer_2s_infinite]"></div>
                    <Shield className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform" />
                    <span className="relative z-10">Admin</span>
                    <Crown className="w-5 h-5 text-yellow-300 relative z-10 animate-bounce group-hover:scale-125 transition-transform" />
                  </button>
                )}

                <button
                  onClick={() => onNavigate('chat')}
                  className={`hidden md:block p-2.5 rounded-full transition-all ${
                    currentView === 'chat'
                      ? 'bg-red-600 shadow-lg shadow-red-900/40'
                      : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                  title="Mensajes"
                >
                  <MessageCircle className="w-5 h-5 text-white" />
                </button>

                <button
                  onClick={() => onNavigate('support')}
                  className={`hidden md:block p-2.5 rounded-full transition-all ${
                    currentView === 'support'
                      ? 'bg-red-600 shadow-lg shadow-red-900/40'
                      : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                  title="Soporte"
                >
                  <HeadphonesIcon className="w-5 h-5 text-white" />
                </button>

                <div className="hidden md:block">
                  <NotificationCenter />
                </div>

                <button
                  onClick={() => onNavigate('profile')}
                  className={`hidden md:block p-2.5 rounded-full transition-all ${
                    currentView === 'profile'
                      ? 'bg-red-600 shadow-lg shadow-red-900/40'
                      : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                >
                  <User className="w-5 h-5 text-white" />
                </button>

                <button
                  onClick={() => signOut()}
                  className="hidden md:block p-2.5 rounded-full bg-zinc-800 hover:bg-red-600 transition-all"
                >
                  <LogOut className="w-5 h-5 text-white" />
                </button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors"
                >
                  {mobileMenuOpen ? (
                    <X className="w-6 h-6 text-white" />
                  ) : (
                    <Menu className="w-6 h-6 text-white" />
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => onAuthView('login')}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-gray-300 hover:text-white hover:bg-zinc-800 transition-all"
              >
                <LogIn className="w-5 h-5" />
                <span className="hidden sm:inline">Iniciar Sesión</span>
              </button>
              <button
                onClick={() => onAuthView('register')}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg shadow-red-900/30 transition-all transform hover:scale-105"
              >
                <UserPlus className="w-5 h-5" />
                <span className="hidden sm:inline">Registrarse</span>
              </button>
            </div>
          )}
        </div>

        {user && mobileMenuOpen && (
          <nav className="md:hidden mt-4 pt-4 border-t border-zinc-800 space-y-2 pb-2">
            <button
              onClick={() => {
                onNavigate('home');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                currentView === 'home'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              Inicio
            </button>
            <button
              onClick={() => {
                onNavigate('create-post');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                currentView === 'create-post'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              Publicar
            </button>
            <button
              onClick={() => {
                onNavigate('buy-coins');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                currentView === 'buy-coins'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              <Coins className="w-5 h-5" />
              Comprar Coins
            </button>
            <button
              onClick={() => {
                onNavigate('buy-vip');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                currentView === 'buy-vip'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              <Crown className="w-5 h-5" />
              Hazte VIP
            </button>
            {profile?.is_admin && (
              <button
                onClick={() => {
                  onNavigate('admin');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                  currentView === 'admin'
                    ? 'bg-red-600 text-white'
                    : 'text-gray-300 hover:bg-zinc-800'
                }`}
              >
                <Shield className="w-5 h-5" />
                Panel Admin
                <Crown className="w-5 h-5 text-yellow-500 ml-auto" />
              </button>
            )}
            <button
              onClick={() => {
                onNavigate('chat');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                currentView === 'chat'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              <MessageCircle className="w-5 h-5" />
              Mensajes
            </button>
            <button
              onClick={() => {
                onNavigate('support');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                currentView === 'support'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              <HeadphonesIcon className="w-5 h-5" />
              Soporte
            </button>
            <button
              onClick={() => {
                onNavigate('profile');
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-lg font-semibold transition-all ${
                currentView === 'profile'
                  ? 'bg-red-600 text-white'
                  : 'text-gray-300 hover:bg-zinc-800'
              }`}
            >
              Mi Perfil
            </button>
            <button
              onClick={() => signOut()}
              className="w-full text-left px-4 py-3 rounded-lg font-semibold text-gray-300 hover:bg-zinc-800 transition-all"
            >
              Cerrar Sesión
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
