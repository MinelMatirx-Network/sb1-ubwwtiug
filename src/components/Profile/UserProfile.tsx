import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { User, Phone, Edit, Trash2, CheckCircle, XCircle, Camera, ImageIcon, Upload, Video, Image, Grid3x3, AlertTriangle, Clock, FileText, MessageSquare, Coins, Sparkles, Shield } from 'lucide-react';
import VIPBadge from '../VIP/VIPBadge';
import TwoFactorSetup from '../Auth/TwoFactorSetup';
import type { Database } from '../../lib/database.types';

type Post = Database['public']['Tables']['posts']['Row'];

export default function UserProfile() {
  const { user, profile, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [deletedPosts, setDeletedPosts] = useState<Post[]>([]);
  const [postTab, setPostTab] = useState<'active' | 'deleted'>('active');
  const [mediaTab, setMediaTab] = useState<'all' | 'photos' | 'videos'>('all');
  const [appealingPost, setAppealingPost] = useState<string | null>(null);
  const [appealMessage, setAppealMessage] = useState('');
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [showEmailChange, setShowEmailChange] = useState(false);
  const [passwordReason, setPasswordReason] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [emailReason, setEmailReason] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [daysUntilUsernameChange, setDaysUntilUsernameChange] = useState<number | null>(null);
  const [show2FASetup, setShow2FASetup] = useState(false);

  const calculateDaysUntilUsernameChange = useCallback(() => {
    if (!profile?.username_last_changed) {
      setDaysUntilUsernameChange(0);
      return;
    }

    const lastChanged = new Date(profile.username_last_changed);
    const now = new Date();
    const daysSinceChange = Math.floor((now.getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24));
    const daysRemaining = 30 - daysSinceChange;

    setDaysUntilUsernameChange(daysRemaining > 0 ? daysRemaining : 0);
  }, [profile]);

  const fetchUserPosts = useCallback(async () => {
    const { data: activePosts } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', profile!.id)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    const { data: removedPosts } = await supabase
      .from('posts')
      .select('*')
      .eq('user_id', profile!.id)
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });

    if (activePosts) setPosts(activePosts);
    if (removedPosts) setDeletedPosts(removedPosts);
  }, [profile]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setUsername(profile.username || '');
      setPhone(profile.phone || '');
      setBirthDate(profile.birth_date || '');
      setAvatarUrl(profile.avatar_url || '');
      setBannerUrl(profile.banner_url || '');
      fetchUserPosts();
      calculateDaysUntilUsernameChange();
    }
  }, [profile, fetchUserPosts, calculateDaysUntilUsernameChange]);

  const handleAppealPost = async (postId: string) => {
    if (!appealMessage.trim()) {
      setErrorMessage('Escribe un mensaje explicando por qué deberían restaurar tu publicación');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('post_appeals').insert({
        post_id: postId,
        user_id: profile!.id,
        appeal_message: appealMessage,
        status: 'pending'
      });

      if (error) throw error;

      await supabase
        .from('posts')
        .update({ appealed: true })
        .eq('id', postId);

      setMessage('Apelación enviada. Un administrador la revisará pronto.');
      setAppealingPost(null);
      setAppealMessage('');
      fetchUserPosts();
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al enviar apelación');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file: File, bucket: 'avatars' | 'banners') => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${profile!.id}/${Date.now()}.${fileExt}`;

    const { data: existingFiles } = await supabase
      .storage
      .from(bucket)
      .list(profile!.id);

    if (existingFiles && existingFiles.length > 0) {
      for (const oldFile of existingFiles) {
        await supabase.storage
          .from(bucket)
          .remove([`${profile!.id}/${oldFile.name}`]);
      }
    }

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage('La imagen de perfil debe ser menor a 5MB');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    setUploadingAvatar(true);
    try {
      const url = await uploadImage(file, 'avatars');
      setAvatarUrl(url);

      const { error } = await supabase
        .from('profiles')
        .update({ avatar_url: url, updated_at: new Date().toISOString() })
        .eq('id', profile!.id);

      if (error) throw error;

      await refreshProfile();
      setMessage('Foto de perfil actualizada');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage('Error al subir la imagen');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('La imagen de banner debe ser menor a 10MB');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    setUploadingBanner(true);
    try {
      const url = await uploadImage(file, 'banners');
      setBannerUrl(url);

      const { error } = await supabase
        .from('profiles')
        .update({ banner_url: url, updated_at: new Date().toISOString() })
        .eq('id', profile!.id);

      if (error) throw error;

      await refreshProfile();
      setMessage('Foto de banner actualizada');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage('Error al subir la imagen');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleUpdateProfile = async () => {
    setLoading(true);
    setErrorMessage('');

    if (birthDate) {
      const age = Math.floor((new Date().getTime() - new Date(birthDate).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (age < 18) {
        setErrorMessage('Debes tener al menos 18 años para usar esta plataforma');
        setTimeout(() => setErrorMessage(''), 5000);
        setLoading(false);
        return;
      }
    }

    const usernameChanged = username !== profile?.username;
    if (usernameChanged && daysUntilUsernameChange !== null && daysUntilUsernameChange > 0) {
      setErrorMessage(`Puedes cambiar tu nombre de usuario en ${daysUntilUsernameChange} días`);
      setTimeout(() => setErrorMessage(''), 5000);
      setLoading(false);
      return;
    }

    if (usernameChanged && username.trim().length < 3) {
      setErrorMessage('El nombre de usuario debe tener al menos 3 caracteres');
      setTimeout(() => setErrorMessage(''), 5000);
      setLoading(false);
      return;
    }

    try {
      const updateData: any = {
        display_name: displayName || null,
        phone: phone || null,
        birth_date: birthDate || null,
        updated_at: new Date().toISOString()
      };

      if (usernameChanged) {
        updateData.username = username || null;
        updateData.username_last_changed = new Date().toISOString();
      }

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', profile!.id);

      if (error) throw error;

      await refreshProfile();
      setEditMode(false);
      setMessage(usernameChanged
        ? 'Perfil actualizado. Podrás cambiar tu nombre de usuario nuevamente en 30 días.'
        : 'Perfil actualizado correctamente');
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al actualizar perfil');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChangeRequest = async () => {
    if (!newPassword || !passwordReason) {
      setErrorMessage('Completa todos los campos');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('change_requests').insert({
        user_id: profile!.id,
        request_type: 'password',
        new_value: newPassword,
        reason: passwordReason
      });

      if (error) throw error;

      setMessage('Solicitud de cambio de contraseña enviada. Se procesará en las próximas 24 horas.');
      setShowPasswordChange(false);
      setNewPassword('');
      setPasswordReason('');
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      setErrorMessage('Error al enviar solicitud');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChangeRequest = async () => {
    if (!newEmail || !emailReason) {
      setErrorMessage('Completa todos los campos');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      if (!profile) return;

      const { error } = await supabase.from('change_requests').insert({
        user_id: profile.id,
        request_type: 'email',
        current_value: profile.email,
        new_value: newEmail,
        reason: emailReason
      });

      if (error) throw error;

      setMessage('Tu petición de cambio de correo ha sido enviada. En 24 horas se aprobará si se puede cambiar o no.');
      setShowEmailChange(false);
      setNewEmail('');
      setEmailReason('');
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      setErrorMessage('Error al enviar solicitud');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (postId: string) => {
    if (!profile) return;
    if (!confirm('¿Eliminar esta publicación?')) return;

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId)
      .eq('user_id', profile.id);

    if (!error) {
      fetchUserPosts();
    }
  };

  const getVIPAvatarClass = () => {
    if (profile?.vip_tier === 'vip') {
      return 'ring-4 ring-yellow-500 animate-pulse-slow shadow-lg shadow-yellow-500/50';
    } else if (profile?.vip_tier === 'vip_plus') {
      return 'ring-4 ring-gradient-vip-plus animate-pulse-slow shadow-lg shadow-purple-500/50';
    }
    return 'ring-4 ring-zinc-900';
  };

  if (!user || !profile) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-600"></div>
            <span className="ml-3 text-gray-400">Cargando perfil...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl overflow-hidden">
        <div className={`relative h-48 bg-gradient-to-br from-red-900 to-zinc-900 group ${profile.vip_tier !== 'none' ? 'vip-banner-container' : ''}`}>
          {bannerUrl ? (
            <>
              <img
                src={bannerUrl}
                alt="Banner"
                className="w-full h-full object-cover"
              />
              {profile.vip_tier === 'vip' && (
                <div className="absolute inset-0 vip-banner-glow pointer-events-none"></div>
              )}
              {profile.vip_tier === 'vip_plus' && (
                <div className="absolute inset-0 vip-plus-banner-glow pointer-events-none"></div>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="w-16 h-16 text-gray-600" />
            </div>
          )}
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <label className="bg-black/70 hover:bg-black/90 text-white px-4 py-2 rounded-lg cursor-pointer flex items-center gap-2 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                disabled={uploadingBanner}
                className="hidden"
              />
              {uploadingBanner ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="text-sm">Subiendo...</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  <span className="text-sm">Cambiar Banner</span>
                </>
              )}
            </label>
          </div>
        </div>

        <div className="relative px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 mb-4">
            <div className="flex items-end gap-4">
              <div className="relative group">
                <div className={`w-32 h-32 rounded-full bg-zinc-800 overflow-hidden ${getVIPAvatarClass()} transition-all duration-300`}>
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <User className="w-16 h-16 text-gray-600" />
                    </div>
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-red-600 hover:bg-red-700 text-white p-2 rounded-full cursor-pointer transition-colors opacity-0 group-hover:opacity-100">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                  {uploadingAvatar ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </label>
              </div>

              <div className="mb-2 flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-white">
                    {profile.display_name || profile.username || 'Usuario'}
                  </h2>
                  {profile.vip_tier !== 'none' && (
                    <div className="transform hover:scale-110 transition-transform">
                      <VIPBadge tier={profile.vip_tier} size="md" />
                    </div>
                  )}
                </div>
                {profile.username && (
                  <p className="text-gray-400 text-sm mb-2">@{profile.username}</p>
                )}
                {profile.vip_tier !== 'none' && profile.vip_expires_at && (
                  <p className="text-yellow-400 text-xs mb-3 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Membresía {profile.vip_tier === 'vip_plus' ? 'VIP+' : 'VIP'} válida hasta: {new Date(profile.vip_expires_at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </p>
                )}

                <div className="inline-block bg-gradient-to-r from-yellow-600/20 via-yellow-500/20 to-orange-600/20 border-2 border-yellow-500/50 rounded-xl p-3 backdrop-blur-sm shadow-lg shadow-yellow-500/20">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-yellow-500/20 rounded-full blur-xl animate-pulse"></div>
                      <div className="relative bg-gradient-to-br from-yellow-500 to-orange-600 p-2.5 rounded-full">
                        <Coins className="w-6 h-6 text-white" />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-yellow-200/80 font-medium">Balance de Coins</p>
                      <p className="text-2xl font-bold text-yellow-400 tracking-wide">
                        {profile.coins?.toLocaleString() || 0}
                        <span className="text-sm ml-1 text-yellow-300">coins</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {!editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="mt-4 md:mt-0 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Edit className="w-4 h-4" />
                Editar Perfil
              </button>
            )}
          </div>

          {message && (
            <div className="bg-green-900/50 border border-green-600 text-green-200 px-4 py-3 rounded mb-4">
              {message}
            </div>
          )}

          {errorMessage && (
            <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded mb-4">
              {errorMessage}
            </div>
          )}

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center justify-between">
                  <span>Nombre de Usuario</span>
                  {daysUntilUsernameChange !== null && daysUntilUsernameChange > 0 && (
                    <span className="text-xs text-yellow-500">
                      Cambio en {daysUntilUsernameChange} días
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!editMode}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 disabled:text-gray-400 disabled:cursor-not-allowed"
                  placeholder="usuario123"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Cambio permitido cada 30 días
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nombre para mostrar
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  disabled={!editMode}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 disabled:text-gray-400 disabled:cursor-not-allowed"
                  placeholder="Juan Pérez"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center justify-between">
                  <span>Correo Electrónico</span>
                  {!editMode && (
                    <button
                      onClick={() => setShowEmailChange(true)}
                      className="text-xs text-red-500 hover:text-red-400 transition-colors"
                    >
                      Solicitar cambio
                    </button>
                  )}
                </label>
                <input
                  type="email"
                  value={profile.email}
                  disabled
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-gray-400 rounded-lg cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Teléfono
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!editMode}
                  className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 disabled:text-gray-400 disabled:cursor-not-allowed"
                  placeholder="+591 12345678"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Fecha de Nacimiento
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                disabled={!editMode}
                max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split('T')[0]}
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 disabled:text-gray-400 disabled:cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">Debes ser mayor de 18 años</p>
            </div>

            {editMode && (
              <div className="flex gap-2">
                <button
                  onClick={handleUpdateProfile}
                  disabled={loading}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : 'Guardar Cambios'}
                </button>
                <button
                  onClick={() => {
                    setEditMode(false);
                    setDisplayName(profile.display_name || '');
                    setPhone(profile.phone || '');
                    setBirthDate(profile.birth_date || '');
                  }}
                  className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-2 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
              </div>
            )}

            {!editMode && (
              <button
                onClick={() => setShowPasswordChange(true)}
                className="w-full bg-zinc-700 hover:bg-zinc-600 text-white py-2 rounded-lg transition-colors"
              >
                Cambiar Contraseña
              </button>
            )}
          </div>
        </div>
      </div>

      {showPasswordChange && (
        <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Solicitar Cambio de Contraseña</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nueva Contraseña
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Motivo del cambio
              </label>
              <textarea
                value={passwordReason}
                onChange={(e) => setPasswordReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="Explica por qué necesitas cambiar tu contraseña..."
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handlePasswordChangeRequest}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition-colors"
              >
                Enviar Solicitud
              </button>
              <button
                onClick={() => {
                  setShowPasswordChange(false);
                  setNewPassword('');
                  setPasswordReason('');
                }}
                className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-2 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {showEmailChange && (
        <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">Solicitar Cambio de Correo</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Correo Actual
              </label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-gray-400 rounded-lg cursor-not-allowed"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nuevo Correo
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="nuevo@email.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Motivo del cambio
              </label>
              <textarea
                value={emailReason}
                onChange={(e) => setEmailReason(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                placeholder="Explica por qué necesitas cambiar tu correo..."
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleEmailChangeRequest}
                disabled={loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition-colors"
              >
                Enviar Solicitud
              </button>
              <button
                onClick={() => {
                  setShowEmailChange(false);
                  setNewEmail('');
                  setEmailReason('');
                }}
                className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white font-bold py-2 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-red-500" />
          <div>
            <h3 className="text-xl font-bold text-white">Seguridad de la Cuenta</h3>
            <p className="text-sm text-gray-400">Protege tu cuenta con autenticación de dos factores</p>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-zinc-800 rounded-lg border border-zinc-700">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-white font-semibold">Autenticación de Dos Factores (2FA)</p>
              {profile?.mfa_enabled && (
                <span className="inline-flex items-center gap-1 bg-green-500/10 text-green-500 px-2 py-0.5 rounded-full text-xs font-semibold">
                  <CheckCircle className="w-3 h-3" />
                  Activo
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400">
              {profile?.mfa_enabled
                ? 'Tu cuenta está protegida con 2FA. Necesitarás un código adicional al iniciar sesión.'
                : 'Añade una capa extra de seguridad a tu cuenta con códigos de verificación.'}
            </p>
          </div>
          {!profile?.mfa_enabled ? (
            <button
              onClick={() => setShow2FASetup(true)}
              className="ml-4 flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-2 px-4 rounded-lg transition-all"
            >
              <Shield className="w-4 h-4" />
              Activar 2FA
            </button>
          ) : (
            <button
              onClick={async () => {
                if (confirm('¿Estás seguro de desactivar la autenticación de dos factores? Esto reducirá la seguridad de tu cuenta.')) {
                  try {
                    const factors = await supabase.auth.mfa.listFactors();
                    if (factors.data.totp.length > 0) {
                      for (const factor of factors.data.totp) {
                        await supabase.auth.mfa.unenroll({ factorId: factor.id });
                      }
                    }
                    await supabase
                      .from('profiles')
                      .update({ mfa_enabled: false })
                      .eq('id', user?.id);
                    await refreshProfile();
                    setMessage('2FA desactivado exitosamente');
                  } catch (error: any) {
                    setErrorMessage('Error al desactivar 2FA: ' + error.message);
                  }
                }
              }}
              className="ml-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-all"
            >
              Desactivar 2FA
            </button>
          )}
        </div>
      </div>

      {show2FASetup && (
        <TwoFactorSetup
          onSuccess={async () => {
            setShow2FASetup(false);
            await refreshProfile();
            setMessage('2FA activado exitosamente');
          }}
          onCancel={() => setShow2FASetup(false)}
        />
      )}

      <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-white">Mis Publicaciones</h3>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">Total:</span>
            <span className="bg-green-600 text-white px-3 py-1 rounded-full font-bold">
              {posts.length} activas
            </span>
            {deletedPosts.length > 0 && (
              <span className="bg-red-600 text-white px-3 py-1 rounded-full font-bold">
                {deletedPosts.length} eliminadas
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2 mb-4 border-b border-zinc-800">
          <button
            onClick={() => setPostTab('active')}
            className={`px-6 py-3 font-semibold flex items-center gap-2 transition-all relative ${
              postTab === 'active'
                ? 'text-red-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            Activas ({posts.length})
            {postTab === 'active' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500"></div>
            )}
          </button>
          <button
            onClick={() => setPostTab('deleted')}
            className={`px-6 py-3 font-semibold flex items-center gap-2 transition-all relative ${
              postTab === 'deleted'
                ? 'text-red-500'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Historial ({deletedPosts.length})
            {postTab === 'deleted' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500"></div>
            )}
          </button>
        </div>

        {postTab === 'active' && (
          <>
            <div className="flex gap-2 mb-6 overflow-x-auto">
              <button
                onClick={() => setMediaTab('all')}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                  mediaTab === 'all'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                }`}
              >
                <Grid3x3 className="w-4 h-4" />
                Todas
              </button>
              <button
                onClick={() => setMediaTab('photos')}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                  mediaTab === 'photos'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                }`}
              >
                <Image className="w-4 h-4" />
                Fotos
              </button>
              <button
                onClick={() => setMediaTab('videos')}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 whitespace-nowrap transition-all ${
                  mediaTab === 'videos'
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
                }`}
              >
                <Video className="w-4 h-4" />
                Videos
              </button>
            </div>
          </>
        )}

        {postTab === 'active' && (() => {
          const filteredPosts = posts.filter(post => {
            if (mediaTab === 'photos') {
              return post.media_urls && post.media_urls.some((url: string) =>
                url.match(/\.(jpg|jpeg|png|gif|webp)$/i)
              );
            }
            if (mediaTab === 'videos') {
              return post.media_urls && post.media_urls.some((url: string) =>
                url.match(/\.(mp4|webm|ogg|mov)$/i)
              );
            }
            return true;
          });

          if (filteredPosts.length === 0) {
            return (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">
                  {mediaTab === 'photos' && 'No tienes publicaciones con fotos'}
                  {mediaTab === 'videos' && 'No tienes publicaciones con videos'}
                  {mediaTab === 'all' && 'No tienes publicaciones activas'}
                </p>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden hover:border-green-600/50 transition-all hover-lift animate-scale-in"
                >
                  {post.media_urls && post.media_urls.length > 0 && (
                    <div className="relative aspect-square bg-zinc-900">
                      {post.media_urls[0].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                        <video
                          src={post.media_urls[0]}
                          controls
                          className="w-full h-full object-cover"
                          preload="metadata"
                        />
                      ) : (
                        <img
                          src={post.media_urls[0]}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {post.media_urls.length > 1 && (
                        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                          +{post.media_urls.length - 1}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="text-white font-semibold text-sm line-clamp-1">{post.title}</h4>
                      {post.is_featured && (
                        <span className="bg-yellow-600 text-white text-xs px-2 py-0.5 rounded animate-pulse">
                          VIP
                        </span>
                      )}
                    </div>
                    {post.description && (
                      <p className="text-gray-400 text-xs mb-2 line-clamp-2">{post.description}</p>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <p className="text-gray-500 text-xs">
                          {new Date(post.created_at).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                      <button
                        onClick={() => deletePost(post.id)}
                        className="bg-red-900/50 hover:bg-red-900 text-red-300 p-1.5 rounded-lg transition-all hover:scale-110"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}

        {postTab === 'deleted' && (
          <div className="space-y-4">
            {deletedPosts.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No tienes publicaciones eliminadas</p>
                <p className="text-gray-500 text-sm mt-2">Todas tus publicaciones están activas</p>
              </div>
            ) : (
              deletedPosts.map((post) => (
                <div
                  key={post.id}
                  className="bg-zinc-800 border-2 border-red-900/50 rounded-lg p-4 animate-slide-up"
                >
                  <div className="flex gap-4">
                    {post.media_urls && post.media_urls.length > 0 && (
                      <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-zinc-900">
                        {post.media_urls[0].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                          <video
                            src={post.media_urls[0]}
                            className="w-full h-full object-cover"
                            preload="metadata"
                          />
                        ) : (
                          <img
                            src={post.media_urls[0]}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-white font-bold text-base line-clamp-1">{post.title}</h4>
                          {post.description && (
                            <p className="text-gray-400 text-sm line-clamp-2 mt-1">{post.description}</p>
                          )}
                        </div>
                        <span className="flex-shrink-0 bg-red-600 text-white text-xs px-2 py-1 rounded-full font-bold">
                          ELIMINADA
                        </span>
                      </div>

                      <div className="bg-red-950/30 border border-red-800/50 rounded-lg p-3 mt-3">
                        <div className="flex items-start gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-red-300 font-semibold text-sm">Motivo de eliminación:</p>
                            <p className="text-red-200 text-sm mt-1">
                              {post.deletion_reason || 'No se especificó motivo'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-400 mt-2">
                          <Clock className="w-3 h-3" />
                          Eliminada el {new Date(post.deleted_at!).toLocaleString('es-ES')}
                        </div>
                      </div>

                      {post.can_appeal && !post.appealed && (
                        <div className="mt-3">
                          {appealingPost === post.id ? (
                            <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-3 space-y-3">
                              <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                  Explica por qué crees que tu publicación debe ser restaurada:
                                </label>
                                <textarea
                                  value={appealMessage}
                                  onChange={(e) => setAppealMessage(e.target.value)}
                                  rows={3}
                                  className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 text-sm"
                                  placeholder="Describe tu caso..."
                                />
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleAppealPost(post.id)}
                                  disabled={loading}
                                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-all hover:scale-105 disabled:opacity-50 text-sm"
                                >
                                  {loading ? 'Enviando...' : 'Enviar Apelación'}
                                </button>
                                <button
                                  onClick={() => {
                                    setAppealingPost(null);
                                    setAppealMessage('');
                                  }}
                                  className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white font-semibold rounded-lg transition-colors text-sm"
                                >
                                  Cancelar
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => setAppealingPost(post.id)}
                              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                            >
                              <MessageSquare className="w-4 h-4" />
                              Apelar Eliminación
                            </button>
                          )}
                        </div>
                      )}

                      {post.appealed && (
                        <div className="mt-3 bg-blue-950/30 border border-blue-800/50 rounded-lg p-3 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-400" />
                          <p className="text-blue-300 text-sm font-medium">
                            Apelación enviada - En revisión por administración
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }
        .animate-pulse-slow {
          animation: pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .ring-gradient-vip-plus {
          border-image: linear-gradient(45deg, #fbbf24, #a855f7, #06b6d4) 1;
        }

        .vip-banner-container {
          position: relative;
          overflow: hidden;
        }

        .vip-banner-glow {
          background: linear-gradient(
            45deg,
            rgba(234, 179, 8, 0.2),
            transparent,
            rgba(234, 179, 8, 0.2)
          );
          background-size: 200% 200%;
          animation: vip-shimmer 3s ease-in-out infinite;
        }

        .vip-plus-banner-glow {
          background: linear-gradient(
            45deg,
            rgba(251, 191, 36, 0.25),
            rgba(168, 85, 247, 0.25),
            rgba(6, 182, 212, 0.25)
          );
          background-size: 300% 300%;
          animation: vip-plus-shimmer 4s ease-in-out infinite;
        }

        @keyframes vip-shimmer {
          0%, 100% {
            opacity: 0.6;
            background-position: 0% 50%;
          }
          50% {
            opacity: 1;
            background-position: 100% 50%;
          }
        }

        @keyframes vip-plus-shimmer {
          0%, 100% {
            opacity: 0.7;
            background-position: 0% 50%;
          }
          50% {
            opacity: 1;
            background-position: 100% 50%;
          }
        }
      `}</style>
    </div>
  );
}
