import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { Upload, X, Image as ImageIcon, AlertCircle, Clock, Video } from 'lucide-react';
import VIPBadge, { VIPLimitsDisplay } from '../VIP/VIPBadge';

interface CreatePostProps {
  onSuccess: () => void;
}

const COST_PER_POST = 10;

export default function CreatePost({ onSuccess }: CreatePostProps) {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [category, setCategory] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [videoUrls, setVideoUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  if (authLoading || !profile) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
            <span className="ml-3 text-gray-400">Cargando...</span>
          </div>
        </div>
      </div>
    );
  }

  const maxDailyPosts = profile.vip_tier === 'vip' ? 20 : profile.vip_tier === 'vip_plus' ? 45 : 1;
  const hasVIP = profile.vip_tier !== 'none';
  const postsRemaining = maxDailyPosts - profile.daily_posts_count;
  const canPostByVIPLimit = hasVIP && postsRemaining > 0;
  const canPostForFree = !profile.free_post_used && !hasVIP;
  const hasEnoughCoins = profile.coins >= COST_PER_POST;
  const willUseCoins = hasVIP ? !canPostByVIPLimit && hasEnoughCoins : !canPostForFree && hasEnoughCoins;
  const canPost = canPostByVIPLimit || canPostForFree || hasEnoughCoins;

  const getTimeUntilReset = () => {
    if (!profile.posts_reset_at) return '';

    const now = new Date();
    const reset = new Date(profile.posts_reset_at);
    const diff = reset.getTime() - now.getTime();

    if (diff < 0) return 'muy pronto';

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

    files.forEach(file => {
      if (!validImageTypes.includes(file.type)) {
        alert(`Tipo de archivo no válido: ${file.type}. Solo se permiten imágenes (JPG, PNG, GIF, WEBP)`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('Las fotos no deben superar 10MB');
        return;
      }
      setPhotoFiles(prev => [...prev, file]);
      const url = URL.createObjectURL(file);
      setPhotoUrls(prev => [...prev, url]);
    });
    e.target.value = '';
  };

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validVideoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];

    files.forEach(file => {
      if (!validVideoTypes.includes(file.type)) {
        alert(`Tipo de archivo no válido: ${file.type}. Solo se permiten videos (MP4, WEBM, OGG, MOV, AVI, MKV)`);
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        alert('Los videos no deben superar 50MB');
        return;
      }
      setVideoFiles(prev => [...prev, file]);
      setVideoUrls(prev => [...prev, file.name]);
    });
    e.target.value = '';
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photoUrls[index]);
    setPhotoFiles(photoFiles.filter((_, i) => i !== index));
    setPhotoUrls(photoUrls.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setVideoFiles(videoFiles.filter((_, i) => i !== index));
    setVideoUrls(videoUrls.filter((_, i) => i !== index));
  };

  const uploadFiles = async (): Promise<string[]> => {
    if (!user) return [];

    setUploading(true);
    const uploadedUrls: string[] = [];

    try {
      for (const file of photoFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('post-media')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('post-media')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      for (const file of videoFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('post-media')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('post-media')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      return uploadedUrls;
    } catch (error) {
      console.error('Error subiendo archivos:', error);
      throw error;
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    console.log('handleSubmit called', { user: !!user, profile: !!profile, authLoading });

    if (!user || !profile) {
      setError('Error de autenticación. Por favor, recarga la página.');
      return;
    }

    if (!canPost) {
      setError('No tienes suficientes coins para publicar');
      return;
    }

    if (photoFiles.length === 0 && videoFiles.length === 0) {
      setError('Debes agregar al menos una foto o video');
      return;
    }

    console.log('Starting post creation...');
    setLoading(true);

    try {
      console.log('Uploading files...');
      const uploadedUrls = await uploadFiles();

      if (uploadedUrls.length === 0) {
        throw new Error('Error al subir los archivos');
      }

      console.log('Creating post in database...');
      const { error: postError } = await supabase
        .from('posts')
        .insert({
          user_id: profile.id,
          title,
          description,
          contact_number: contactNumber,
          media_urls: uploadedUrls,
          is_featured: hasVIP,
          category: category || null,
          location: location || null
        });

      if (postError) {
        console.error('Post creation error:', postError);
        throw postError;
      }

      console.log('Post created successfully');

      if (canPostByVIPLimit) {
        const newCount = profile.daily_posts_count + 1;
        const today = new Date().toISOString().split('T')[0];
        const resetTime = new Date();
        resetTime.setHours(24, 0, 0, 0);

        const { error: updateError } = await supabase
          .from('profiles')
          .update({
            daily_posts_count: newCount,
            last_post_date: today,
            posts_reset_at: resetTime.toISOString()
          })
          .eq('id', profile.id);

        if (updateError) throw updateError;

        await supabase.from('coin_transactions').insert({
          user_id: profile.id,
          amount: 0,
          type: 'vip_post',
          description: `Publicación VIP gratis (${newCount}/${maxDailyPosts})`
        });
      } else if (willUseCoins) {
        const newCoins = profile.coins - COST_PER_POST;

        const { error: updateError } = await supabase
          .from('profiles')
          .update({ coins: newCoins })
          .eq('id', profile.id);

        if (updateError) throw updateError;

        await supabase.from('coin_transactions').insert({
          user_id: profile.id,
          amount: -COST_PER_POST,
          type: 'spent',
          description: hasVIP ? `Publicación extra (límite VIP excedido)` : 'Publicación con coins'
        });
      } else if (canPostForFree) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ free_post_used: true })
          .eq('id', profile.id);

        if (updateError) throw updateError;
      }

      await refreshProfile();

      setTitle('');
      setDescription('');
      setContactNumber('');
      setCategory('');
      setLocation('');
      setPhotoFiles([]);
      setVideoFiles([]);
      setPhotoUrls([]);
      setVideoUrls([]);

      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Error al crear la publicación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
      {hasVIP && <VIPLimitsDisplay profile={profile} />}

      <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6 hover-lift">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Crear Publicación</h2>
          {hasVIP && <VIPBadge tier={profile.vip_tier} />}
        </div>

        {!canPost && (
          <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded mb-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No puedes publicar</p>
              <p className="text-sm mt-1">
                Necesitas {COST_PER_POST} coins para publicar.
              </p>
            </div>
          </div>
        )}

        {hasVIP && !canPostByVIPLimit && hasEnoughCoins && (
          <div className="bg-yellow-900/50 border border-yellow-600 text-yellow-200 px-4 py-3 rounded mb-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Límite VIP alcanzado</p>
              <p className="text-sm mt-1">
                Has usado tus {maxDailyPosts} publicaciones gratis. Esta publicación te costará {COST_PER_POST} coins.
                Reinicio en: {getTimeUntilReset()}.
              </p>
            </div>
          </div>
        )}

        {canPostForFree && !hasVIP && (
          <div className="bg-green-900/50 border border-green-600 text-green-200 px-4 py-3 rounded mb-4">
            ¡Primera publicación GRATIS! Las siguientes costarán {COST_PER_POST} coins o hazte VIP.
          </div>
        )}

        {error && (
          <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Título *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="Ej: Chica sexy disponible 24/7"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Descripción
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="Describe tu servicio..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Número de Contacto (WhatsApp/Teléfono) *
            </label>
            <input
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              required
              className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              placeholder="+591 12345678"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Categoría *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="">Selecciona una categoría</option>
                <option value="heterosexual">Heterosexual</option>
                <option value="gay">Gay</option>
                <option value="lesbiana">Lesbiana</option>
                <option value="trans">Trans</option>
                <option value="bisexual">Bisexual</option>
                <option value="mujer">Mujer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Departamento *
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
              >
                <option value="">Selecciona un departamento</option>
                <option value="la_paz">La Paz</option>
                <option value="santa_cruz">Santa Cruz</option>
                <option value="cochabamba">Cochabamba</option>
                <option value="oruro">Oruro</option>
                <option value="potosi">Potosí</option>
                <option value="chuquisaca">Chuquisaca (Sucre)</option>
                <option value="tarija">Tarija</option>
                <option value="beni">Beni</option>
                <option value="pando">Pando</option>
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Fotos *
              </label>
              <label className="cursor-pointer block">
                <div className="border-2 border-dashed border-zinc-700 hover:border-red-600 rounded-lg p-6 text-center transition-colors bg-zinc-800/50 hover:bg-zinc-800">
                  <Upload className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm font-medium">Subir Fotos</p>
                  <p className="text-gray-600 text-xs mt-1">Máximo 10MB por foto</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoSelect}
                  className="hidden"
                  disabled={uploading || loading}
                />
              </label>

              {photoUrls.length > 0 && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {photoUrls.map((url, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={url}
                        alt={`Foto ${index + 1}`}
                        className="w-full aspect-square object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Videos
              </label>
              <label className="cursor-pointer block">
                <div className="border-2 border-dashed border-zinc-700 hover:border-red-600 rounded-lg p-6 text-center transition-colors bg-zinc-800/50 hover:bg-zinc-800">
                  <Video className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm font-medium">Subir Videos</p>
                  <p className="text-gray-600 text-xs mt-1">Máximo 50MB por video</p>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={handleVideoSelect}
                  className="hidden"
                  disabled={uploading || loading}
                />
              </label>

              {videoUrls.length > 0 && (
                <div className="space-y-2 mt-3">
                  {videoUrls.map((url, index) => (
                    <div key={index} className="relative group bg-zinc-800 rounded-lg p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Video className="w-5 h-5 text-red-500" />
                        <span className="text-sm text-white truncate max-w-[150px]">{url}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVideo(index)}
                        className="bg-red-600 hover:bg-red-700 p-1 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !canPost || uploading}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] hover:shadow-lg hover:shadow-red-900/50 active:scale-95"
          >
            {uploading
              ? 'Subiendo archivos...'
              : loading
              ? 'Publicando...'
              : hasVIP
              ? `Publicar (${postsRemaining} disponibles)`
              : canPostForFree
              ? 'Publicar Gratis'
              : `Publicar (${COST_PER_POST} coins)`}
          </button>
        </form>
      </div>
    </div>
  );
}
