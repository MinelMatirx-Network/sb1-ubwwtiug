import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { User, Phone, Image, Video, X } from 'lucide-react';
import VIPBadge from '../VIP/VIPBadge';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Post = Database['public']['Tables']['posts']['Row'];

interface PublicProfileProps {
  userId: string;
  onClose: () => void;
}

export default function PublicProfile({ userId, onClose }: PublicProfileProps) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [mediaTab, setMediaTab] = useState<'photos' | 'videos'>('photos');
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    fetchUserPosts();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPosts(data || []);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  const getMediaUrls = () => {
    const allMedia: string[] = [];
    posts.forEach(post => {
      if (post.media_urls && Array.isArray(post.media_urls)) {
        post.media_urls.forEach((url: string) => {
          if (mediaTab === 'photos' && url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
            allMedia.push(url);
          } else if (mediaTab === 'videos' && url.match(/\.(mp4|webm|ogg|mov)$/i)) {
            allMedia.push(url);
          }
        });
      }
    });
    return allMedia;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-zinc-900 border border-red-800 rounded-lg p-8">
          <p className="text-white">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-zinc-900 border border-red-800 rounded-lg p-8">
          <p className="text-white">Perfil no encontrado</p>
          <button
            onClick={onClose}
            className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    );
  }

  const mediaUrls = getMediaUrls();

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="min-h-screen p-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl overflow-hidden">
            <div className="relative">
              {profile.banner_url ? (
                <div className={`relative ${profile.vip_tier !== 'none' ? 'vip-banner-container' : ''}`}>
                  <img
                    src={profile.banner_url}
                    alt="Banner"
                    className="w-full h-48 object-cover"
                  />
                  {profile.vip_tier === 'vip' && (
                    <div className="absolute inset-0 vip-banner-glow"></div>
                  )}
                  {profile.vip_tier === 'vip_plus' && (
                    <div className="absolute inset-0 vip-plus-banner-glow"></div>
                  )}
                </div>
              ) : (
                <div className="w-full h-48 bg-gradient-to-r from-red-900 to-zinc-900"></div>
              )}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-center gap-4 mb-6 -mt-16">
                <div className="relative">
                  {profile.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt="Avatar"
                      className="w-24 h-24 rounded-full border-4 border-zinc-900 object-cover bg-zinc-800"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full border-4 border-zinc-900 bg-zinc-800 flex items-center justify-center">
                      <User className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  {profile.vip_tier !== 'none' && (
                    <div className="absolute -bottom-2 -right-2">
                      <VIPBadge tier={profile.vip_tier} size="sm" />
                    </div>
                  )}
                </div>
                <div className="flex-1 mt-16">
                  <h2 className="text-2xl font-bold text-white">
                    {profile.display_name || profile.username || 'Usuario'}
                  </h2>
                  <p className="text-gray-400">@{profile.username}</p>
                </div>
              </div>

              {profile.phone && (
                <div className="mb-6 flex items-center gap-2 text-gray-300 bg-zinc-800 p-3 rounded-lg">
                  <Phone className="w-4 h-4" />
                  <span>{profile.phone}</span>
                </div>
              )}

              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setMediaTab('photos')}
                  className={`flex-1 px-4 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${
                    mediaTab === 'photos'
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                  }`}
                >
                  <Image className="w-5 h-5" />
                  Fotos
                </button>
                <button
                  onClick={() => setMediaTab('videos')}
                  className={`flex-1 px-4 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${
                    mediaTab === 'videos'
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                  }`}
                >
                  <Video className="w-5 h-5" />
                  Videos
                </button>
              </div>

              {mediaUrls.length === 0 ? (
                <p className="text-gray-400 text-center py-12">
                  {mediaTab === 'photos' ? 'No hay fotos disponibles' : 'No hay videos disponibles'}
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {mediaUrls.map((url, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedMedia(url)}
                      className="relative aspect-square bg-zinc-800 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity group"
                    >
                      {mediaTab === 'videos' ? (
                        <div className="relative w-full h-full">
                          <video
                            src={url}
                            className="w-full h-full object-cover"
                            preload="metadata"
                          />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="bg-red-600 rounded-full p-3">
                              <Video className="w-6 h-6 text-white" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={url}
                          alt={`Media ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedMedia && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedMedia(null)}
        >
          <button
            onClick={() => setSelectedMedia(null)}
            className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.match(/\.(mp4|webm|ogg|mov)$/i) ? (
              <video
                src={selectedMedia}
                controls
                autoPlay
                className="max-w-full max-h-[90vh] rounded-lg"
              />
            ) : (
              <img
                src={selectedMedia}
                alt="Preview"
                className="max-w-full max-h-[90vh] rounded-lg"
              />
            )}
          </div>
        </div>
      )}

      <style>{`
        .vip-banner-container {
          position: relative;
          overflow: hidden;
        }

        .vip-banner-glow {
          pointer-events: none;
          background: linear-gradient(
            45deg,
            rgba(234, 179, 8, 0.15),
            transparent,
            rgba(234, 179, 8, 0.15)
          );
          animation: vip-shimmer 3s ease-in-out infinite;
        }

        .vip-plus-banner-glow {
          pointer-events: none;
          background: linear-gradient(
            45deg,
            rgba(251, 191, 36, 0.2),
            rgba(168, 85, 247, 0.2),
            rgba(6, 182, 212, 0.2)
          );
          animation: vip-plus-shimmer 2s ease-in-out infinite;
        }

        @keyframes vip-shimmer {
          0%, 100% {
            opacity: 0.5;
            background-position: -200% center;
          }
          50% {
            opacity: 1;
            background-position: 200% center;
          }
        }

        @keyframes vip-plus-shimmer {
          0%, 100% {
            opacity: 0.6;
            transform: translateX(-100%);
          }
          50% {
            opacity: 1;
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
}
