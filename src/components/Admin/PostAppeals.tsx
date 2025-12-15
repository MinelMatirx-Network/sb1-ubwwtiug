import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { MessageSquare, CheckCircle, XCircle, Clock, AlertTriangle, RotateCcw, Eye, User } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type PostAppeal = Database['public']['Tables']['post_appeals']['Row'] & {
  posts: {
    id: string;
    title: string;
    description: string | null;
    media_urls: string[] | null;
    deleted_at: string | null;
    deletion_reason: string | null;
  };
  profiles: {
    email: string;
    display_name: string | null;
    username: string | null;
  };
};

export default function PostAppeals() {
  const [appeals, setAppeals] = useState<PostAppeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAppeal, setSelectedAppeal] = useState<PostAppeal | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');

  useEffect(() => {
    fetchAppeals();
  }, [filterStatus]);

  const fetchAppeals = async () => {
    let query = supabase
      .from('post_appeals')
      .select(`
        *,
        posts:post_id (
          id,
          title,
          description,
          media_urls,
          deleted_at,
          deletion_reason
        ),
        profiles:user_id (
          email,
          display_name,
          username
        )
      `)
      .order('created_at', { ascending: false });

    if (filterStatus !== 'all') {
      query = query.eq('status', filterStatus);
    }

    const { data, error } = await query;

    if (!error && data) {
      setAppeals(data as PostAppeal[]);
    }
  };

  const handleRestorePost = async (appealId: string, postId: string, userId: string, postTitle: string) => {
    if (!confirm('¿Restaurar esta publicación?')) return;

    setLoading(true);
    try {
      const { error: postError } = await supabase
        .from('posts')
        .update({
          deleted_at: null,
          deleted_by: null,
          deletion_reason: null,
          is_active: true,
          appealed: false
        })
        .eq('id', postId);

      if (postError) throw postError;

      const responseText = adminResponse || 'Apelación aprobada - Publicación restaurada';

      const { error: appealError } = await supabase
        .from('post_appeals')
        .update({
          status: 'approved',
          admin_response: responseText,
          resolved_at: new Date().toISOString()
        })
        .eq('id', appealId);

      if (appealError) throw appealError;

      const { error: notificationError } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          type: 'post_appeal_approved',
          title: 'Apelación Aprobada',
          message: `Tu apelación para la publicación "${postTitle}" ha sido aprobada. La publicación ha sido restaurada.\n\nRespuesta del administrador: ${responseText}`,
          post_id: postId
        });

      if (notificationError) {
        console.error('Error creating notification:', notificationError);
      }

      setMessage('Publicación restaurada exitosamente y usuario notificado');
      setSelectedAppeal(null);
      setAdminResponse('');
      fetchAppeals();
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al restaurar publicación');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectAppeal = async (appealId: string, userId: string, postTitle: string) => {
    if (!adminResponse.trim()) {
      setErrorMessage('Debes proporcionar una razón para rechazar la apelación');
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    if (!confirm('¿Rechazar esta apelación?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('post_appeals')
        .update({
          status: 'rejected',
          admin_response: adminResponse,
          resolved_at: new Date().toISOString()
        })
        .eq('id', appealId);

      if (error) throw error;

      const { error: notificationError } = await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          type: 'post_appeal_rejected',
          title: 'Apelación Rechazada',
          message: `Tu apelación para la publicación "${postTitle}" ha sido rechazada.\n\nRespuesta del administrador: ${adminResponse}`
        });

      if (notificationError) {
        console.error('Error creating notification:', notificationError);
      }

      setMessage('Apelación rechazada y usuario notificado');
      setSelectedAppeal(null);
      setAdminResponse('');
      fetchAppeals();
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error al rechazar apelación');
      setTimeout(() => setErrorMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center gap-1 bg-yellow-600/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold">
            <Clock className="w-3 h-3" />
            PENDIENTE
          </span>
        );
      case 'approved':
        return (
          <span className="flex items-center gap-1 bg-green-600/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">
            <CheckCircle className="w-3 h-3" />
            APROBADA
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center gap-1 bg-red-600/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold">
            <XCircle className="w-3 h-3" />
            RECHAZADA
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-purple-900/30 via-blue-900/30 to-indigo-900/30 border border-purple-600/50 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-4 mb-3">
          <div className="bg-purple-600/20 p-3 rounded-xl backdrop-blur-sm">
            <RotateCcw className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Gestión de Apelaciones
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Revisa y gestiona las apelaciones de publicaciones eliminadas
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div className="bg-green-900/50 border border-green-600 text-green-200 px-4 py-3 rounded-lg animate-slide-up">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-lg animate-slide-up">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { id: 'pending', label: 'Pendientes', count: appeals.filter(a => a.status === 'pending').length, color: 'yellow', icon: Clock },
          { id: 'approved', label: 'Aprobadas', count: appeals.filter(a => a.status === 'approved').length, color: 'green', icon: CheckCircle },
          { id: 'rejected', label: 'Rechazadas', count: appeals.filter(a => a.status === 'rejected').length, color: 'red', icon: XCircle },
          { id: 'all', label: 'Todas', count: appeals.length, color: 'purple', icon: MessageSquare }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id as any)}
              className={`relative overflow-hidden px-4 py-4 rounded-xl font-semibold transition-all transform hover:scale-105 ${
                filterStatus === tab.id
                  ? tab.color === 'yellow'
                    ? 'bg-gradient-to-br from-yellow-600 to-orange-600 text-white shadow-xl shadow-yellow-900/50'
                    : tab.color === 'green'
                    ? 'bg-gradient-to-br from-green-600 to-emerald-600 text-white shadow-xl shadow-green-900/50'
                    : tab.color === 'red'
                    ? 'bg-gradient-to-br from-red-600 to-rose-600 text-white shadow-xl shadow-red-900/50'
                    : 'bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-xl shadow-purple-900/50'
                  : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                <Icon className="w-5 h-5" />
                <div className="text-sm">{tab.label}</div>
                <div className={`text-2xl font-bold ${filterStatus === tab.id ? 'text-white' : 'text-gray-400'}`}>
                  {tab.count}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        {appeals.length === 0 ? (
          <div className="text-center py-16 bg-gradient-to-br from-zinc-900/80 to-zinc-800/50 border-2 border-zinc-700/50 rounded-2xl backdrop-blur-sm">
            <div className="bg-zinc-800/50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-12 h-12 text-gray-600" />
            </div>
            <p className="text-gray-300 text-xl font-semibold">No hay apelaciones</p>
            <p className="text-gray-500 text-sm mt-2">
              {filterStatus !== 'all' ? `No hay apelaciones en estado: ${filterStatus}` : 'No se han recibido apelaciones'}
            </p>
          </div>
        ) : (
          appeals.map((appeal) => (
            <div
              key={appeal.id}
              className="bg-gradient-to-br from-zinc-900 to-black border-2 border-zinc-800 hover:border-purple-600/50 rounded-2xl p-6 transition-all transform hover:scale-[1.01] shadow-xl hover:shadow-2xl hover:shadow-purple-900/20"
            >
              <div className="flex gap-4">
                {appeal.posts.media_urls && appeal.posts.media_urls.length > 0 && (
                  <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-zinc-800">
                    {appeal.posts.media_urls[0].match(/\.(mp4|webm|ogg|mov)$/i) ? (
                      <video
                        src={appeal.posts.media_urls[0]}
                        className="w-full h-full object-cover"
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={appeal.posts.media_urls[0]}
                        alt={appeal.posts.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-white line-clamp-1">
                          {appeal.posts.title}
                        </h3>
                        {getStatusBadge(appeal.status)}
                      </div>
                      {appeal.posts.description && (
                        <p className="text-gray-400 text-sm line-clamp-2 mb-2">{appeal.posts.description}</p>
                      )}
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{appeal.profiles.display_name || appeal.profiles.username || appeal.profiles.email}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(appeal.created_at).toLocaleString('es-ES')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-red-950/40 to-red-900/30 border-2 border-red-700/50 rounded-xl p-4 shadow-lg">
                    <div className="flex items-start gap-3">
                      <div className="bg-red-600/20 p-2 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-red-300 font-bold text-sm mb-2">Motivo original de eliminación:</p>
                        <p className="text-red-100 text-sm leading-relaxed">
                          {appeal.posts.deletion_reason || 'No especificado'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-950/40 to-blue-900/30 border-2 border-blue-700/50 rounded-xl p-4 shadow-lg">
                    <div className="flex items-start gap-3">
                      <div className="bg-blue-600/20 p-2 rounded-lg">
                        <MessageSquare className="w-5 h-5 text-blue-400 flex-shrink-0" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-blue-300 font-bold text-sm mb-2">Mensaje de apelación del usuario:</p>
                        <p className="text-blue-100 text-sm leading-relaxed">{appeal.appeal_message}</p>
                      </div>
                    </div>
                  </div>

                  {appeal.admin_response && (
                    <div className="bg-gradient-to-r from-purple-950/40 to-purple-900/30 border-2 border-purple-700/50 rounded-xl p-4 shadow-lg">
                      <div className="flex items-start gap-3">
                        <div className="bg-purple-600/20 p-2 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-purple-400 flex-shrink-0" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-purple-300 font-bold text-sm mb-2">Respuesta del administrador:</p>
                          <p className="text-purple-100 text-sm leading-relaxed">{appeal.admin_response}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {appeal.status === 'pending' && (
                    <div className="space-y-3 pt-2">
                      {selectedAppeal?.id === appeal.id ? (
                        <div className="bg-gradient-to-br from-zinc-800 to-zinc-900 border-2 border-purple-600/30 rounded-xl p-5 space-y-4 shadow-xl">
                          <div>
                            <label className="block text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
                              <MessageSquare className="w-4 h-4" />
                              Respuesta del administrador
                            </label>
                            <p className="text-xs text-gray-400 mb-2">
                              Opcional para aprobar, obligatorio para rechazar
                            </p>
                            <textarea
                              value={adminResponse}
                              onChange={(e) => setAdminResponse(e.target.value)}
                              rows={4}
                              className="w-full px-4 py-3 bg-zinc-900 border-2 border-zinc-700 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-purple-600 text-sm placeholder-gray-500"
                              placeholder="Escribe una respuesta clara y profesional para el usuario..."
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRestorePost(appeal.id, appeal.post_id, appeal.user_id, appeal.posts.title)}
                              disabled={loading}
                              className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-4 rounded-lg transition-all hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
                            >
                              <RotateCcw className="w-4 h-4" />
                              {loading ? 'Procesando...' : 'Restaurar Publicación'}
                            </button>
                            <button
                              onClick={() => handleRejectAppeal(appeal.id, appeal.user_id, appeal.posts.title)}
                              disabled={loading}
                              className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-lg transition-all hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg"
                            >
                              <XCircle className="w-4 h-4" />
                              {loading ? 'Procesando...' : 'Rechazar Apelación'}
                            </button>
                            <button
                              onClick={() => {
                                setSelectedAppeal(null);
                                setAdminResponse('');
                              }}
                              className="px-6 bg-zinc-700 hover:bg-zinc-600 text-white font-bold rounded-xl transition-all hover:scale-105 shadow-md"
                            >
                              Cancelar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setSelectedAppeal(appeal)}
                          className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 hover:from-purple-700 hover:via-blue-700 hover:to-indigo-700 text-white font-bold py-4 px-6 rounded-xl transition-all hover:scale-[1.02] transform shadow-xl hover:shadow-2xl hover:shadow-purple-900/50 flex items-center justify-center gap-2"
                        >
                          <Eye className="w-5 h-5" />
                          Revisar y Responder Apelación
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
