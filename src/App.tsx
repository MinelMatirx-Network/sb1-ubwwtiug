import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ResetPassword from './components/Auth/ResetPassword';
import BannedScreen from './components/Auth/BannedScreen';
import AgeWarningModal from './components/Auth/AgeWarningModal';
import Header from './components/Layout/Header';
import PostList from './components/Posts/PostList';
import PostDetail from './components/Posts/PostDetail';
import CreatePost from './components/Posts/CreatePost';
import BuyCoinsManual from './components/Coins/BuyCoinsManual';
import BuyCoinsVIP from './components/Coins/BuyCoinsVIP';
import UserProfile from './components/Profile/UserProfile';
import AdminPanel from './components/Admin/AdminPanel';
import TermsAndConditions from './components/Legal/TermsAndConditions';
import ChatList from './components/Chat/ChatList';
import SupportTickets from './components/Support/SupportTickets';
import { APP_VERSION } from './utils/version';

function AppContent() {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [currentView, setCurrentView] = useState<'home' | 'post-detail' | 'create-post' | 'buy-coins' | 'buy-vip' | 'profile' | 'admin' | 'terms' | 'chat' | 'support' | 'auth' | 'reset-password'>('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [chatRecipientId, setChatRecipientId] = useState<string | null>(null);
  const [isBanned, setIsBanned] = useState(false);
  const [checkingBan, setCheckingBan] = useState(true);
  const [showAgeWarning, setShowAgeWarning] = useState(false);
  const [pendingView, setPendingView] = useState<'home' | 'post-detail' | 'create-post' | 'buy-coins' | 'buy-vip' | 'profile' | 'admin' | 'terms' | 'chat' | 'support' | 'auth' | 'reset-password' | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const type = hashParams.get('type');

    if (type === 'recovery') {
      setCurrentView('reset-password');
    }

    const hasAcceptedAgeWarning = localStorage.getItem('ageWarningAccepted');
    if (!hasAcceptedAgeWarning) {
      setShowAgeWarning(true);
    }
  }, []);

  useEffect(() => {
    if (user) {
      checkBanStatus();
      if (pendingView) {
        setCurrentView(pendingView);
        setPendingView(null);
      } else if (currentView === 'auth') {
        setCurrentView('home');
      }
    } else {
      setCheckingBan(false);
      if (currentView !== 'home' && currentView !== 'terms' && currentView !== 'auth' && currentView !== 'buy-coins' && currentView !== 'buy-vip' && currentView !== 'reset-password') {
        setCurrentView('auth');
      }
    }
  }, [user]);

  const checkBanStatus = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_bans')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        if (data.ban_type === 'temporary' && data.expires_at) {
          const expiresDate = new Date(data.expires_at);
          if (expiresDate <= new Date()) {
            await supabase
              .from('user_bans')
              .update({ is_active: false })
              .eq('id', data.id);
            setIsBanned(false);
          } else {
            setIsBanned(true);
          }
        } else {
          setIsBanned(true);
        }
      } else {
        setIsBanned(false);
      }
    } catch (error) {
      console.error('Error verificando estado de baneo:', error);
      setIsBanned(false);
    } finally {
      setCheckingBan(false);
    }
  };

  const handleAcceptAgeWarning = () => {
    localStorage.setItem('ageWarningAccepted', 'true');
    setShowAgeWarning(false);
  };

  if (loading || (user && checkingBan)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-950 via-black to-red-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (user && isBanned) {
    return <BannedScreen />;
  }

  const handleAuthView = (mode: 'login' | 'register', returnToView?: typeof currentView) => {
    setAuthMode(mode);
    if (returnToView && returnToView !== 'auth') {
      setPendingView(returnToView);
    }
    if (currentView !== 'auth') {
      setCurrentView('auth');
    }
  };

  const handleViewPost = (postId: string) => {
    setSelectedPostId(postId);
    setCurrentView('post-detail');
  };

  const handleStartChat = (recipientId: string) => {
    setChatRecipientId(recipientId);
    setCurrentView('chat');
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-red-950 via-black to-red-900 flex flex-col">
        <Header
          onNavigate={setCurrentView}
          currentView={currentView}
          onAuthView={handleAuthView}
        />

        <main className="container mx-auto px-4 py-8 min-h-[calc(100vh-300px)]">
          {currentView === 'home' && (
            <PostList
              onNavigate={setCurrentView}
              onAuthRequired={() => handleAuthView('login')}
              onViewPost={handleViewPost}
            />
          )}
          {currentView === 'post-detail' && selectedPostId && (
            <PostDetail
              postId={selectedPostId}
              onBack={() => setCurrentView('home')}
              onAuthRequired={() => handleAuthView('login')}
              onStartChat={handleStartChat}
            />
          )}
          {currentView === 'terms' && <TermsAndConditions />}
          {currentView === 'reset-password' && <ResetPassword />}
          {currentView === 'auth' && (
            authMode === 'login' ? (
              <Login onToggle={() => setAuthMode('register')} />
            ) : (
              <Register onToggle={() => setAuthMode('login')} />
            )
          )}
          {currentView === 'buy-coins' && <BuyCoinsManual onAuthRequired={() => handleAuthView('login', 'buy-coins')} />}
          {currentView === 'buy-vip' && <BuyCoinsVIP onAuthRequired={() => handleAuthView('login', 'buy-vip')} />}
          {user && currentView === 'create-post' && (
            <CreatePost onSuccess={() => setCurrentView('home')} />
          )}
          {user && currentView === 'profile' && <UserProfile />}
          {user && currentView === 'admin' && <AdminPanel />}
          {user && currentView === 'chat' && (
            <ChatList initialRecipientId={chatRecipientId} />
          )}
          {user && currentView === 'support' && <SupportTickets />}

          {!user && (currentView === 'create-post' || currentView === 'profile' || currentView === 'admin' || currentView === 'chat' || currentView === 'support') && (
            <div className="text-center py-16">
              <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-12 max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-white mb-4">Inicia sesión para continuar</h2>
                <p className="text-gray-400 mb-6">Necesitas una cuenta para acceder a esta sección</p>
                <button
                  onClick={() => handleAuthView('login')}
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105"
                >
                  Iniciar Sesión
                </button>
              </div>
            </div>
          )}
        </main>

        <footer className="bg-zinc-900 mt-auto py-8 border-t border-red-800">
          <div className="container mx-auto px-4">
            <div className="text-center text-gray-400 text-sm">
              <p className="mb-2">InstanSex - Plataforma de contenido para adultos +18</p>
              <p className="text-xs mb-3">Este sitio es exclusivo para mayores de edad</p>
              <button
                onClick={() => setCurrentView('terms')}
                className="text-red-400 hover:text-red-300 transition-colors text-xs underline"
              >
                Términos y Condiciones
              </button>
              <div className="mt-3 text-xs text-gray-600">
                v{APP_VERSION} | Build {new Date().toLocaleDateString()}
              </div>
            </div>
          </div>
        </footer>
      </div>

      {showAgeWarning && <AgeWarningModal onAccept={handleAcceptAgeWarning} />}
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
