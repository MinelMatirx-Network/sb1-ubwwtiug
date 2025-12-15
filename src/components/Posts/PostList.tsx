import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Star, Phone, MessageCircle, Flame, Eye, Heart, Crown, Sparkles, User, MapPin, Filter, X, Copy, Check } from 'lucide-react';
import type { Database } from '../../lib/database.types';
import VIPBadge from '../VIP/VIPBadge';
import PublicProfile from '../Profile/PublicProfile';
import { useAuth } from '../../contexts/AuthContext';

type Post = Database['public']['Tables']['posts']['Row'] & {
  profiles: {
    display_name: string | null;
    is_admin: boolean;
    vip_tier: 'none' | 'vip' | 'vip_plus';
    avatar_url: string | null;
  };
};

interface PostListProps {
  onNavigate?: (view: 'chat') => void;
  onAuthRequired?: () => void;
  onViewPost?: (postId: string) => void;
}

const CATEGORIES = [
  { id: 'heterosexual', label: 'Heterosexual', icon: '👫' },
  { id: 'gay', label: 'Gay', icon: '👨‍❤️‍👨' },
  { id: 'lesbiana', label: 'Lesbiana', icon: '👩‍❤️‍👩' },
  { id: 'trans', label: 'Trans', icon: '🏳️‍⚧️' },
  { id: 'bisexual', label: 'Bisexual', icon: '💗' },
  { id: 'mujer', label: 'Mujer', icon: '👩' }
];

const LOCATIONS = [
  { id: 'la_paz', label: 'La Paz' },
  { id: 'santa_cruz', label: 'Santa Cruz' },
  { id: 'cochabamba', label: 'Cochabamba' },
  { id: 'oruro', label: 'Oruro' },
  { id: 'potosi', label: 'Potosí' },
  { id: 'chuquisaca', label: 'Chuquisaca' },
  { id: 'tarija', label: 'Tarija' },
  { id: 'beni', label: 'Beni' },
  { id: 'pando', label: 'Pando' }
];

export default function PostList({ onNavigate, onAuthRequired, onViewPost }: PostListProps) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchPostsSafe = async () => {
      await fetchPosts();
    };

    if (isMounted) {
      fetchPostsSafe();
    }

    const subscription = supabase
      .channel('posts_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        if (isMounted) {
          fetchPostsSafe();
        }
      })
      .subscribe();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [selectedCategory, selectedLocation]);

  const fetchPosts = async () => {
    let query = supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (
          display_name,
          is_admin,
          vip_tier,
          avatar_url
        )
      `)
      .eq('is_active', true);

    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }

    if (selectedLocation) {
      query = query.eq('location', selectedLocation);
    }

    query = query
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });

    const { data, error } = await query;

    if (!error && data) {
      setPosts(data as Post[]);
    }
    setLoading(false);
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedLocation(null);
  };

  const hasActiveFilters = selectedCategory || selectedLocation;

  const handleCopyNumber = (number: string) => {
    navigator.clipboard.writeText(number);
    setCopiedNumber(number);
    setTimeout(() => setCopiedNumber(null), 2000);
  };

  const handleMessageClick = () => {
    if (user && onNavigate) {
      onNavigate('chat');
    } else if (onAuthRequired) {
      onAuthRequired();
    }
  };

  const featuredPosts = posts.filter(p => p.is_featured);
  const regularPosts = posts.filter(p => !p.is_featured);

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-red-500" />
            <h3 className="text-white font-bold">Filtros</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="ml-2 text-xs bg-red-600/20 hover:bg-red-600/30 text-red-400 px-3 py-1 rounded-full transition-colors flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Limpiar
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="md:hidden text-gray-400 hover:text-white transition-colors"
          >
            {showFilters ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>

        <div className={`space-y-4 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div>
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-red-500" />
              <label className="text-sm font-semibold text-gray-300">Departamento</label>
            </div>
            <div className="flex flex-wrap gap-2">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => setSelectedLocation(selectedLocation === loc.id ? null : loc.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105 ${
                    selectedLocation === loc.id
                      ? 'bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-900/50 scale-105'
                      : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 hover:text-white'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <Heart className="w-4 h-4 text-pink-500" />
              <label className="text-sm font-semibold text-gray-300">Categoría</label>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105 flex items-center gap-2 ${
                    selectedCategory === cat.id
                      ? 'bg-gradient-to-r from-pink-600 to-red-600 text-white shadow-lg shadow-pink-900/50 scale-105'
                      : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 hover:text-white'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center min-h-96 gap-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-600 border-t-transparent"></div>
            <Flame className="w-6 h-6 text-red-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <p className="text-gray-400">Cargando contenido caliente...</p>
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-12 max-w-md mx-auto">
            <Flame className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-2">Aún no hay publicaciones</p>
            <p className="text-gray-500 text-sm">Sé el primero en compartir contenido</p>
          </div>
        </div>
      )}

      {!loading && featuredPosts.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-600 to-red-600 px-4 py-2 rounded-full">
              <Flame className="w-5 h-5 text-white" />
              <h2 className="text-white font-bold uppercase tracking-wider">Destacados</h2>
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-red-600/50 to-transparent"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {featuredPosts.map((post, index) => (
              <div
                key={post.id}
                className={`group relative bg-zinc-900 rounded-2xl overflow-hidden border-2 transition-all duration-300 hover:scale-[1.02] hover-lift animate-slide-up ${
                  post.profiles.vip_tier === 'vip_plus'
                    ? 'border-gradient-vip-plus hover:shadow-2xl hover:shadow-purple-500/30 vip-plus-card-glow'
                    : post.profiles.vip_tier === 'vip'
                    ? 'border-yellow-500/50 hover:border-yellow-500 hover:shadow-2xl hover:shadow-yellow-500/20'
                    : 'border-yellow-500/50 hover:border-yellow-500 hover:shadow-2xl hover:shadow-yellow-500/20'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                  post.profiles.vip_tier === 'vip_plus'
                    ? 'bg-gradient-to-r from-yellow-400 via-purple-500 to-cyan-400 animate-pulse-slow'
                    : 'bg-gradient-to-r from-yellow-600 via-red-600 to-yellow-600 animate-pulse'
                }`}></div>

                <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                  {post.profiles.vip_tier === 'vip_plus' ? (
                    <div className="flex items-center gap-2 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 px-3 py-1.5 rounded-full shadow-lg shadow-red-500/50 animate-pulse">
                      <Crown className="w-4 h-4 text-white fill-white animate-bounce drop-shadow-lg" />
                      <Sparkles className="w-3 h-3 text-white animate-spin" />
                      <span className="text-xs font-black text-white uppercase drop-shadow-md">VIP+</span>
                    </div>
                  ) : post.profiles.vip_tier === 'vip' ? (
                    <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 px-3 py-1.5 rounded-full shadow-lg shadow-yellow-500/50 animate-pulse">
                      <Crown className="w-4 h-4 text-white fill-white drop-shadow-lg" />
                      <span className="text-xs font-black text-white uppercase drop-shadow-md">VIP</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-gradient-to-r from-yellow-500 to-yellow-600 px-3 py-1.5 rounded-full shadow-lg shadow-yellow-500/50">
                      <Star className="w-4 h-4 text-white fill-white animate-pulse" />
                      <span className="text-xs font-black text-white uppercase drop-shadow-md">Destacado</span>
                    </div>
                  )}
                </div>

                <div
                  className="absolute top-3 right-3 z-10 cursor-pointer hover:scale-110 transition-transform"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedUserId(post.user_id);
                  }}
                >
                  {post.profiles.avatar_url ? (
                    <img
                      src={post.profiles.avatar_url}
                      alt={post.profiles.display_name || 'Usuario'}
                      className="w-12 h-12 rounded-full border-2 border-white shadow-lg object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full border-2 border-white shadow-lg bg-zinc-700 flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>

                {post.media_urls && post.media_urls.length > 0 && (
                  <div
                    className="aspect-square bg-zinc-800 relative overflow-hidden cursor-pointer"
                    onClick={() => onViewPost?.(post.id)}
                  >
                    <img
                      src={post.media_urls[0]}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    {post.media_urls.length > 1 && (
                      <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-red-400" />
                        <span className="text-xs font-bold text-white">+{post.media_urls.length - 1}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-5">
                  <h3
                    className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-red-400 transition-colors cursor-pointer"
                    onClick={() => onViewPost?.(post.id)}
                  >
                    {post.title}
                  </h3>
                  {post.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">{post.description}</p>
                  )}

                  <div className="flex gap-2 mb-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyNumber(post.contact_number);
                      }}
                      className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 shadow-lg shadow-green-900/30"
                    >
                      {copiedNumber === post.contact_number ? (
                        <>
                          <Check className="w-5 h-5" />
                          <span className="text-sm">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-5 h-5" />
                          <span className="text-sm">Copiar número</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewPost?.(post.id);
                      }}
                      className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 shadow-lg shadow-red-900/30"
                    >
                      <Eye className="w-5 h-5" />
                      <span className="text-sm">Ver Más</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <Flame className="w-3 h-3 text-red-500" />
                    <span>
                      {new Date(post.created_at).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short'
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && regularPosts.length > 0 && (
        <div>
          {featuredPosts.length > 0 && (
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-full">
                <Heart className="w-4 h-4 text-red-500" />
                <h2 className="text-white font-bold uppercase tracking-wider text-sm">Recientes</h2>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-zinc-700 to-transparent"></div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {regularPosts.map((post, index) => (
              <div
                key={post.id}
                className={`group bg-zinc-900/70 backdrop-blur-sm rounded-xl overflow-hidden border transition-all duration-300 hover:shadow-xl animate-fade-in hover:scale-[1.02] relative ${
                  post.profiles.vip_tier === 'vip_plus'
                    ? 'vip-plus-border vip-plus-glow hover:shadow-red-900/30'
                    : post.profiles.vip_tier === 'vip'
                    ? 'vip-border vip-glow hover:shadow-yellow-900/30'
                    : 'border-zinc-800 hover:border-red-600/50 hover:shadow-red-900/10'
                }`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {post.media_urls && post.media_urls.length > 0 && (
                  <div
                    className="aspect-[3/4] bg-zinc-800 relative overflow-hidden cursor-pointer"
                    onClick={() => onViewPost?.(post.id)}
                  >
                    <img
                      src={post.media_urls[0]}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {post.profiles.vip_tier === 'vip_plus' && (
                      <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 bg-gradient-to-r from-red-600 via-orange-500 to-red-600 px-2.5 py-1 rounded-full shadow-lg shadow-red-500/50 animate-pulse">
                        <Crown className="w-3 h-3 text-white fill-white animate-bounce drop-shadow-lg" />
                        <Sparkles className="w-2.5 h-2.5 text-white animate-spin" />
                        <span className="text-xs font-bold text-white drop-shadow-md">VIP+</span>
                      </div>
                    )}

                    {post.profiles.vip_tier === 'vip' && (
                      <div className="absolute top-2 left-2 z-10 flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 px-2.5 py-1 rounded-full shadow-lg shadow-yellow-500/50 animate-pulse">
                        <Crown className="w-3 h-3 text-white fill-white drop-shadow-lg" />
                        <span className="text-xs font-bold text-white drop-shadow-md">VIP</span>
                      </div>
                    )}

                    <div
                      className="absolute top-2 right-2 z-10 cursor-pointer hover:scale-110 transition-transform"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedUserId(post.user_id);
                      }}
                    >
                      {post.profiles.avatar_url ? (
                        <img
                          src={post.profiles.avatar_url}
                          alt={post.profiles.display_name || 'Usuario'}
                          className="w-10 h-10 rounded-full border-2 border-white shadow-lg object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full border-2 border-white shadow-lg bg-zinc-700 flex items-center justify-center">
                          <User className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>

                    {post.media_urls.length > 1 && (
                      <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Eye className="w-3 h-3 text-red-400" />
                        <span className="text-xs font-semibold text-white">+{post.media_urls.length - 1}</span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </div>
                )}

                <div className="p-4">
                  <h3
                    className="text-lg font-bold text-white mb-1.5 line-clamp-1 group-hover:text-red-400 transition-colors cursor-pointer"
                    onClick={() => onViewPost?.(post.id)}
                  >
                    {post.title}
                  </h3>
                  {post.description && (
                    <p className="text-gray-400 text-xs mb-3 line-clamp-2">{post.description}</p>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyNumber(post.contact_number);
                      }}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs"
                    >
                      {copiedNumber === post.contact_number ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copiar número</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onViewPost?.(post.id);
                      }}
                      className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-3 rounded-lg transition-all flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-xs">Ver</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedUserId && (
        <PublicProfile
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
        />
      )}

      <style>{`
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .vip-plus-card-glow {
          position: relative;
        }

        .vip-plus-card-glow::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 1rem;
          padding: 2px;
          background: linear-gradient(45deg, #fbbf24, #a855f7, #06b6d4, #fbbf24);
          background-size: 300% 300%;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          animation: vip-plus-border 3s ease infinite;
          pointer-events: none;
        }

        @keyframes vip-plus-border {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .border-gradient-vip-plus {
          border-color: transparent;
        }
      `}</style>
    </div>
  );
}
