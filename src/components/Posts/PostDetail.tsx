import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import {
  ArrowLeft,
  Copy,
  Check,
  MessageCircle,
  User,
  MapPin,
  Heart,
  ChevronLeft,
  ChevronRight,
  Flame,
  Image as ImageIcon,
  Video as VideoIcon,
  Play,
  X,
  Trash2,
  AlertCircle
} from 'lucide-react';
import type { Database } from '../../lib/database.types';
import VIPBadge from '../VIP/VIPBadge';
import PublicProfile from '../Profile/PublicProfile';
import { useAuth } from '../../contexts/AuthContext';

type Post = Database['public']['Tables']['posts']['Row'] & {
  profiles: {
    id: string;
    display_name: string | null;
    is_admin: boolean;
    vip_tier: 'none' | 'vip' | 'vip_plus';
    avatar_url: string | null;
  };
};

interface PostDetailProps {
  postId: string;
  onBack: () => void;
  onAuthRequired: () => void;
  onStartChat: (recipientId: string) => void;
}

const CATEGORIES = {
  'heterosexual': { label: 'Heterosexual', icon: '👫' },
  'gay': { label: 'Gay', icon: '👨‍❤️‍👨' },
  'lesbiana': { label: 'Lesbiana', icon: '👩‍❤️‍👩' },
  'trans': { label: 'Trans', icon: '🏳️‍⚧️' },
  'bisexual': { label: 'Bisexual', icon: '💗' },
  'mujer': { label: 'Mujer', icon: '👩' }
};

const LOCATIONS = {
  'la_paz': 'La Paz',
  'santa_cruz': 'Santa Cruz',
  'cochabamba': 'Cochabamba',
  'oruro': 'Oruro',
  'potosi': 'Potosí',
  'chuquisaca': 'Chuquisaca',
  'tarija': 'Tarija',
  'beni': 'Beni',
  'pando': 'Pando'
};

export default function PostDetail({ postId, onBack, onAuthRequired, onStartChat }: PostDetailProps) {
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'photos' | 'videos'>('photos');
  const [fullscreenMedia, setFullscreenMedia] = useState<{ url: string; type: 'photo' | 'video' } | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPostSafe = async () => {
      await fetchPost();
    };

    if (isMounted) {
      fetchPostSafe();
    }

    return () => {
      isMounted = false;
    };
  }, [postId]);

  const fetchPost = async () => {
    const { data, error } = await supabase
      .from('posts')
      .select(`
        *,
        profiles:user_id (
          id,
          display_name,
          is_admin,
          vip_tier,
          avatar_url
        )
      `)
      .eq('id', postId)
      .eq('is_active', true)
      .maybeSingle();

    if (!error && data) {
      setPost(data as Post);
    }
    setLoading(false);
  };

  const isVideo = (url: string): boolean => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
    return videoExtensions.some(ext => url.toLowerCase().includes(ext));
  };

  const photos = post?.media_urls?.filter(url => !isVideo(url)) || [];
  const videos = post?.media_urls?.filter(url => isVideo(url)) || [];

  const handleCopyNumber = () => {
    if (post) {
      navigator.clipboard.writeText(post.contact_number);
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    }
  };

  const handleMessageClick = () => {
    if (user && post) {
      if (user.id === post.user_id) {
        alert('No puedes enviarte mensajes a ti mismo');
        return;
      }
      onStartChat(post.user_id);
    } else {
      onAuthRequired();
    }
  };

  const handleDeletePost = async () => {
    if (!post || !user || !deleteReason.trim() || deleteReason.trim().length < 10) return;

    setDeleting(true);

    try {
      const { data: updateData, error: deleteError } = await supabase
        .from('posts')
        .update({ is_active: false })
        .eq('id', postId)
        .eq('user_id', user.id)
        .select();

      if (deleteError) {
        console.error('Error updating post:', deleteError);
        throw deleteError;
      }

      if (!updateData || updateData.length === 0) {
        throw new Error('No se pudo actualizar la publicación. Verifica que seas el dueño de esta publicación.');
      }

      const { error: notifError } = await supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          type: 'post_deleted',
          title: 'Publicación Eliminada',
          message: `Has eliminado tu publicación "${post.title}". Motivo: ${deleteReason}`,
          post_id: postId
        });

      if (notifError) {
        console.error('Error creating notification:', notifError);
      }

      setShowDeleteModal(false);
      setDeleteReason('');
      alert('Publicación eliminada exitosamente');
      onBack();
    } catch (error: any) {
      console.error('Error deleting post:', error);
      alert(`Error al eliminar la publicación: ${error.message || 'Error desconocido'}`);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 gap-4">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-600 border-t-transparent"></div>
          <Flame className="w-6 h-6 text-red-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        <p className="text-gray-400">Cargando publicación...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-16">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-12 max-w-md mx-auto">
          <Flame className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg mb-2">Publicación no encontrada</p>
          <button
            onClick={onBack}
            className="mt-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-6 rounded-xl transition-all"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  const category = CATEGORIES[post.category as keyof typeof CATEGORIES];
  const location = LOCATIONS[post.location as keyof typeof LOCATIONS];

  return (
    <div className="max-w-6xl mx-auto">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span className="font-medium">Volver</span>
      </button>

      <div className={`bg-zinc-900/70 backdrop-blur-sm rounded-2xl overflow-hidden border shadow-2xl relative ${
        post.profiles.vip_tier === 'vip_plus'
          ? 'vip-plus-border vip-plus-glow'
          : post.profiles.vip_tier === 'vip'
          ? 'vip-border vip-glow'
          : 'border-zinc-800'
      }`}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
          {/* Sección de Media con Tabs */}
          <div className="relative bg-gradient-to-br from-zinc-900 via-black to-zinc-900">
            {/* Header con Avatar y VIP Badge */}
            <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
              {post.profiles.vip_tier !== 'none' && (
                <div className="animate-fade-in">
                  <VIPBadge tier={post.profiles.vip_tier} size="md" />
                </div>
              )}
              <div
                className="cursor-pointer hover:scale-110 transition-all duration-300 ml-auto group"
                onClick={() => setSelectedUserId(post.user_id)}
              >
                {post.profiles.avatar_url ? (
                  <img
                    src={post.profiles.avatar_url}
                    alt={post.profiles.display_name || 'Usuario'}
                    className="w-14 h-14 rounded-full border-3 border-white shadow-2xl shadow-red-500/50 object-cover ring-2 ring-red-500/30 group-hover:ring-red-500/60 transition-all"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full border-3 border-white shadow-2xl shadow-red-500/50 bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center ring-2 ring-red-500/30 group-hover:ring-red-500/60 transition-all">
                    <User className="w-7 h-7 text-white" />
                  </div>
                )}
              </div>
            </div>

            {/* Tabs de Fotos y Videos */}
            {(photos.length > 0 || videos.length > 0) && (
              <div className="absolute top-24 left-0 right-0 z-20 px-4 flex justify-center">
                <div className="flex gap-3 bg-gradient-to-r from-black/80 via-zinc-900/80 to-black/80 backdrop-blur-xl p-2 rounded-2xl border border-zinc-700/50 shadow-2xl">
                  {photos.length > 0 && (
                    <button
                      onClick={() => setActiveTab('photos')}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 transform ${
                        activeTab === 'photos'
                          ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/50 scale-105'
                          : 'bg-zinc-800/50 text-gray-300 hover:text-white hover:bg-zinc-700/50 hover:scale-105'
                      }`}
                    >
                      <ImageIcon className="w-5 h-5" />
                      <span className="text-sm">Fotos</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        activeTab === 'photos' ? 'bg-white/20' : 'bg-red-600/80'
                      }`}>
                        {photos.length}
                      </span>
                    </button>
                  )}
                  {videos.length > 0 && (
                    <button
                      onClick={() => setActiveTab('videos')}
                      className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 transform ${
                        activeTab === 'videos'
                          ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg shadow-red-500/50 scale-105'
                          : 'bg-zinc-800/50 text-gray-300 hover:text-white hover:bg-zinc-700/50 hover:scale-105'
                      }`}
                    >
                      <VideoIcon className="w-5 h-5" />
                      <span className="text-sm">Videos</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        activeTab === 'videos' ? 'bg-white/20' : 'bg-red-600/80'
                      }`}>
                        {videos.length}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Contenido de Fotos */}
            {activeTab === 'photos' && photos.length > 0 && (
              <div className="min-h-[500px] lg:min-h-screen flex flex-col bg-gradient-to-b from-transparent via-zinc-900/20 to-transparent">
                <div className="flex-1 grid grid-cols-2 gap-3 p-6 pt-44 overflow-y-auto max-h-[600px] lg:max-h-screen custom-scrollbar">
                  {photos.map((photo, index) => (
                    <div
                      key={index}
                      className="relative aspect-square bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl overflow-hidden cursor-pointer group hover:scale-[1.03] transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-red-500/20 border border-zinc-700/30"
                      onClick={() => setFullscreenMedia({ url: photo, type: 'photo' })}
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <img
                        src={photo}
                        alt={`Foto ${index + 1}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                          <span className="text-white font-bold text-sm bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full">
                            Foto {index + 1}
                          </span>
                          <div className="bg-red-600 p-2 rounded-full">
                            <ImageIcon className="w-4 h-4 text-white" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Contenido de Videos */}
            {activeTab === 'videos' && videos.length > 0 && (
              <div className="min-h-[500px] lg:min-h-screen flex flex-col bg-gradient-to-b from-transparent via-zinc-900/20 to-transparent">
                <div className="flex-1 grid grid-cols-1 gap-4 p-6 pt-44 overflow-y-auto max-h-[600px] lg:max-h-screen custom-scrollbar">
                  {videos.map((video, index) => (
                    <div
                      key={index}
                      className="relative bg-black rounded-2xl overflow-hidden shadow-2xl border border-zinc-700/50 hover:border-red-500/50 transition-all duration-300 group"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="relative">
                        <video
                          src={video}
                          className="w-full h-auto object-contain bg-black"
                          controls
                          preload="metadata"
                          controlsList="nodownload"
                        />
                        <div className="absolute top-3 left-3 bg-gradient-to-r from-red-600 to-pink-600 text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg">
                          <VideoIcon className="w-4 h-4" />
                          <span className="text-xs font-bold">Video {index + 1}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mensaje si no hay media */}
            {photos.length === 0 && videos.length === 0 && (
              <div className="min-h-[500px] lg:min-h-screen flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-3xl p-12 border border-zinc-700/50">
                    <ImageIcon className="w-20 h-20 text-gray-600 mx-auto mb-4 animate-pulse" />
                    <p className="text-gray-400 text-lg font-medium">No hay fotos o videos disponibles</p>
                    <p className="text-gray-500 text-sm mt-2">Esta publicación aún no tiene contenido multimedia</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Información del post */}
          <div className="p-6 lg:p-8 flex flex-col bg-gradient-to-br from-zinc-900/50 to-black/50">
            <div className="flex-1">
              {/* Título */}
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-6 leading-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {post.title}
              </h1>

              {/* Información del usuario */}
              <div
                className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-800 cursor-pointer hover:bg-gradient-to-r hover:from-zinc-800/50 hover:to-red-900/20 p-4 -m-4 rounded-xl transition-all duration-300 group"
                onClick={() => setSelectedUserId(post.user_id)}
              >
                {post.profiles.avatar_url ? (
                  <img
                    src={post.profiles.avatar_url}
                    alt={post.profiles.display_name || 'Usuario'}
                    className="w-14 h-14 rounded-full object-cover border-2 border-red-500/30 group-hover:border-red-500 transition-all shadow-lg"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center border-2 border-red-500/30 group-hover:border-red-500 transition-all shadow-lg">
                    <User className="w-7 h-7 text-white" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-white font-bold text-lg group-hover:text-red-400 transition-colors">
                    {post.profiles.display_name || 'Usuario'}
                  </p>
                  <p className="text-gray-400 text-sm flex items-center gap-2">
                    <Flame className="w-3.5 h-3.5 text-red-500" />
                    {new Date(post.created_at).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
                {post.profiles.vip_tier !== 'none' && (
                  <VIPBadge tier={post.profiles.vip_tier} size="sm" />
                )}
              </div>

              {/* Categoría y ubicación */}
              <div className="flex flex-wrap gap-3 mb-6">
                {category && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-pink-600/20 to-purple-600/20 border border-pink-500/50 px-5 py-2.5 rounded-full shadow-lg hover:shadow-pink-500/20 transition-all hover:scale-105 cursor-default">
                    <span className="text-xl">{category.icon}</span>
                    <span className="text-pink-300 font-bold text-sm">{category.label}</span>
                  </div>
                )}
                {location && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-red-600/20 to-orange-600/20 border border-red-500/50 px-5 py-2.5 rounded-full shadow-lg hover:shadow-red-500/20 transition-all hover:scale-105 cursor-default">
                    <MapPin className="w-4 h-4 text-red-400" />
                    <span className="text-red-300 font-bold text-sm">{location}</span>
                  </div>
                )}
              </div>

              {/* Descripción */}
              {post.description && (
                <div className="mb-6 bg-zinc-800/30 rounded-xl p-5 border border-zinc-700/50">
                  <h3 className="text-gray-300 font-bold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Heart className="w-4 h-4 text-red-500" />
                    Descripción
                  </h3>
                  <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-base">
                    {post.description}
                  </p>
                </div>
              )}
            </div>

            {/* Botones de acción */}
            <div className="space-y-4 pt-6 border-t border-zinc-700/50">
              <button
                onClick={handleCopyNumber}
                className="w-full bg-gradient-to-r from-green-600 via-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.03] shadow-xl shadow-green-900/50 hover:shadow-2xl hover:shadow-green-900/70 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                {copiedNumber ? (
                  <>
                    <Check className="w-6 h-6 animate-bounce" />
                    <span className="text-lg">¡Número Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                    <span className="text-lg">Copiar Número</span>
                  </>
                )}
              </button>

              <button
                onClick={handleMessageClick}
                className="w-full bg-gradient-to-r from-red-600 via-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.03] shadow-xl shadow-red-900/50 hover:shadow-2xl hover:shadow-red-900/70 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <span className="text-lg">
                  {user ? 'Enviar Mensaje' : 'Iniciar Sesión para Chatear'}
                </span>
              </button>

              {user && user.id === post.user_id && (
                <button
                  onClick={() => setShowDeleteModal(true)}
                  className="w-full bg-gradient-to-r from-zinc-700 via-zinc-800 to-zinc-900 hover:from-red-700 hover:to-red-900 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all transform hover:scale-[1.03] shadow-xl shadow-zinc-900/50 hover:shadow-2xl hover:shadow-red-900/70 group relative overflow-hidden border border-zinc-700 hover:border-red-600"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  <Trash2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <span className="text-lg">Eliminar Publicación</span>
                </button>
              )}

              {!user && (
                <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 text-center">
                  <p className="text-gray-400 text-sm flex items-center justify-center gap-2">
                    <Flame className="w-4 h-4 text-red-500" />
                    Necesitas iniciar sesión para enviar mensajes
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {selectedUserId && (
        <PublicProfile
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
        />
      )}

      {fullscreenMedia && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 animate-fade-in">
          <button
            onClick={() => setFullscreenMedia(null)}
            className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-all shadow-2xl z-10 group"
          >
            <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
          </button>

          {fullscreenMedia.type === 'photo' ? (
            <img
              src={fullscreenMedia.url}
              alt="Vista completa"
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
            />
          ) : (
            <video
              src={fullscreenMedia.url}
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              controls
              autoPlay
            />
          )}
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-gradient-to-br from-zinc-900 to-black border border-red-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-600/20 p-3 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-white">Eliminar Publicación</h3>
            </div>

            <p className="text-gray-400 mb-4">
              ¿Estás seguro de que deseas eliminar esta publicación? Por favor, proporciona un motivo:
            </p>

            <textarea
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Escribe el motivo de eliminación..."
              className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none h-32 mb-4"
              maxLength={500}
            />

            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>{deleteReason.length}/500 caracteres</span>
              {deleteReason.length < 10 && (
                <span className="text-yellow-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  Mínimo 10 caracteres
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteReason('');
                }}
                disabled={deleting}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeletePost}
                disabled={deleting || deleteReason.trim().length < 10}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Eliminando...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-5 h-5" />
                    <span>Eliminar</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }

        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(0, 0, 0, 0.3);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(180deg, #dc2626, #db2777);
          border-radius: 10px;
        }

        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(180deg, #ef4444, #ec4899);
        }
      `}</style>
    </div>
  );
}
