import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signUp: (email: string, password: string, username: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string, retries = 5) => {
    console.log('Fetching profile for user:', userId);

    for (let i = 0; i < retries; i++) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (error) {
          console.error(`Error fetching profile (attempt ${i + 1}/${retries}):`, error);
          if (i < retries - 1) {
            await new Promise(resolve => setTimeout(resolve, 500 * (i + 1)));
            continue;
          }
          throw error;
        }

        if (data) {
          console.log('Profile loaded successfully:', data.username);
          setProfile(data);
          return true;
        } else {
          console.warn('Profile not found, waiting for creation...');
          if (i < retries - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
            continue;
          }
        }
      } catch (err) {
        console.error(`Exception fetching profile (attempt ${i + 1}/${retries}):`, err);
        if (i < retries - 1) {
          await new Promise(resolve => setTimeout(resolve, 500 * (i + 1)));
        }
      }
    }

    console.error('Failed to fetch profile after all retries');
    return false;
  };

  const refreshProfile = async () => {
    if (user) {
      console.log('Refreshing profile...');
      await fetchProfile(user.id);
    }
  };

  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        console.log('Initializing session...');
        const { data: { session } } = await supabase.auth.getSession();
        const rememberFlag = localStorage.getItem('instansex-remember');
        const browserSessionId = sessionStorage.getItem('instansex-browser-session');

        if (!browserSessionId) {
          const newSessionId = Date.now().toString();
          sessionStorage.setItem('instansex-browser-session', newSessionId);
        }

        const isNewBrowserSession = !browserSessionId;

        if (session && mounted) {
          if (rememberFlag === 'false' && isNewBrowserSession) {
            console.log('Signing out due to remember me flag');
            await supabase.auth.signOut();
            localStorage.removeItem('instansex-remember');
            if (mounted) {
              setUser(null);
              setProfile(null);
              setLoading(false);
            }
          } else {
            console.log('Session found, loading user and profile');
            if (mounted) {
              setUser(session.user);
            }
            const success = await fetchProfile(session.user.id);
            if (!success) {
              console.error('Failed to load profile');
            }
            if (mounted) {
              setLoading(false);
            }
          }
        } else {
          console.log('No session found');
          if (mounted) {
            setLoading(false);
          }
        }
      } catch (error) {
        console.error('Error initializing session:', error);
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Auth state changed:', event);
      (async () => {
        if (session?.user && mounted) {
          console.log('User authenticated, loading profile');
          if (mounted) {
            setUser(session.user);
          }
          const success = await fetchProfile(session.user.id);
          if (!success) {
            console.error('Failed to load profile after auth change');
          }
        } else if (mounted) {
          console.log('User signed out');
          setUser(null);
          setProfile(null);
        }
      })();
    });

    const handleBeforeUnload = () => {
      const rememberFlag = localStorage.getItem('instansex-remember');
      if (rememberFlag === 'false') {
        localStorage.removeItem('instansex-auth');
        localStorage.removeItem('instansex-remember');
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const signIn = async (email: string, password: string, rememberMe: boolean = false) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    localStorage.setItem('instansex-remember', rememberMe ? 'true' : 'false');
  };

  const signUp = async (email: string, password: string, username: string, displayName: string) => {
    console.log('Starting signup process...');

    const { data: existingUser } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', username)
      .maybeSingle();

    if (existingUser) {
      throw new Error('Este nombre de usuario ya está en uso');
    }

    console.log('Registrando usuario con Supabase...');
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username: username,
          display_name: displayName
        },
        emailRedirectTo: undefined
      }
    });

    console.log('Resultado de registro:', { data, error });

    if (error) {
      console.error('Error en signUp:', error);
      throw new Error(error.message || 'Error al crear la cuenta');
    }

    if (!data.user) {
      throw new Error('Error al crear la cuenta. Por favor, intenta de nuevo.');
    }

    if (data.session) {
      console.log('Usuario creado con sesión activa, cargando perfil...');
      localStorage.setItem('instansex-remember', 'false');
      setUser(data.user);
      const success = await fetchProfile(data.user.id);
      if (!success) {
        console.error('Failed to load profile after signup');
      }
    } else if (data.user && !data.session) {
      console.log('Usuario creado pero requiere confirmación de email');
      throw new Error('Cuenta creada exitosamente. Por favor confirma tu email antes de iniciar sesión.');
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setProfile(null);
    localStorage.removeItem('instansex-remember');
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
