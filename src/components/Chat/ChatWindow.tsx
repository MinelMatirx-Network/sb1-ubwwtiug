import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, Send, Image as ImageIcon, Video, X, User } from 'lucide-react';

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string | null;
  media_urls: string[];
  is_read: boolean;
  created_at: string;
};

type Conversation = {
  id: string;
  user1_id: string;
  user2_id: string;
  otherUser: {
    id: string;
    display_name: string | null;
    avatar_url: string | null;
  };
};

interface ChatWindowProps {
  conversation: Conversation;
  onBack: () => void;
}

export default function ChatWindow({ conversation, onBack }: ChatWindowProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();

    const subscription = supabase
      .channel(`messages_${conversation.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversation.id}`
      }, () => {
        fetchMessages();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [conversation.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversation.id)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
      markAsRead();
    }
  };

  const markAsRead = async () => {
    if (!user) return;

    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', conversation.id)
      .neq('sender_id', user.id)
      .eq('is_read', false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (file.type.startsWith('image/') && file.size > 10 * 1024 * 1024) {
        alert('Las imágenes no deben superar 10MB');
        return;
      }
      if (file.type.startsWith('video/') && file.size > 50 * 1024 * 1024) {
        alert('Los videos no deben superar 50MB');
        return;
      }
      setSelectedFiles(prev => [...prev, file]);
      const url = URL.createObjectURL(file);
      setPreviewUrls(prev => [...prev, url]);
    });
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
  };

  const uploadFiles = async (): Promise<string[]> => {
    if (!user || selectedFiles.length === 0) return [];

    const uploadedUrls: string[] = [];

    try {
      for (const file of selectedFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('chat-media')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('chat-media')
          .getPublicUrl(fileName);

        uploadedUrls.push(publicUrl);
      }

      return uploadedUrls;
    } catch (error) {
      console.error('Error subiendo archivos:', error);
      throw error;
    }
  };

  const handleSend = async () => {
    if (!user || (!newMessage.trim() && selectedFiles.length === 0)) return;

    setSending(true);

    try {
      const mediaUrls = await uploadFiles();

      const { error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversation.id,
          sender_id: user.id,
          content: newMessage.trim() || null,
          media_urls: mediaUrls
        });

      if (error) throw error;

      setNewMessage('');
      setSelectedFiles([]);
      previewUrls.forEach(url => URL.revokeObjectURL(url));
      setPreviewUrls([]);
    } catch (error) {
      console.error('Error enviando mensaje:', error);
      alert('Error al enviar el mensaje');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-black border border-zinc-800/50 rounded-2xl overflow-hidden shadow-2xl flex flex-col h-[calc(100vh-200px)]">
        <div className="bg-gradient-to-r from-zinc-900 via-zinc-800 to-zinc-900 p-4 flex items-center gap-4 border-b border-zinc-800/50 backdrop-blur-xl">
          <button
            onClick={onBack}
            className="text-white hover:bg-white/10 p-2 rounded-full transition-all transform hover:scale-110"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>

          {conversation.otherUser.avatar_url ? (
            <img
              src={conversation.otherUser.avatar_url}
              alt={conversation.otherUser.display_name || 'Usuario'}
              className="w-11 h-11 rounded-full object-cover border-2 border-red-500/50 shadow-lg"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 flex items-center justify-center border-2 border-red-500/50 shadow-lg">
              <User className="w-6 h-6 text-white" />
            </div>
          )}

          <div className="flex-1">
            <h2 className="text-lg font-bold text-white">
              {conversation.otherUser.display_name || 'Usuario'}
            </h2>
            <p className="text-xs text-gray-400">Toca para ver perfil</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950">
          {messages.map((message) => {
            const isMine = message.sender_id === user?.id;
            return (
              <div
                key={message.id}
                className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] shadow-lg ${
                    isMine
                      ? 'bg-gradient-to-br from-red-600/90 to-red-700/90 rounded-2xl rounded-br-md'
                      : 'bg-zinc-800/90 rounded-2xl rounded-bl-md'
                  } p-3 backdrop-blur-sm`}
                >
                  {message.media_urls && message.media_urls.length > 0 && (
                    <div className="space-y-2 mb-2">
                      {message.media_urls.map((url, index) => {
                        const isVideo = url.match(/\.(mp4|webm|ogg)$/i);
                        return isVideo ? (
                          <video
                            key={index}
                            src={url}
                            controls
                            className="rounded-lg max-w-full"
                          />
                        ) : (
                          <img
                            key={index}
                            src={url}
                            alt="Archivo multimedia"
                            className="rounded-lg max-w-full"
                          />
                        );
                      })}
                    </div>
                  )}

                  {message.content && (
                    <p className="text-white break-words">{message.content}</p>
                  )}

                  <p className={`text-xs mt-1 ${isMine ? 'text-red-200' : 'text-gray-500'}`}>
                    {new Date(message.created_at).toLocaleTimeString('es-ES', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {previewUrls.length > 0 && (
          <div className="p-4 bg-zinc-900 border-t border-zinc-800">
            <div className="flex gap-2 flex-wrap">
              {previewUrls.map((url, index) => {
                const file = selectedFiles[index];
                const isVideo = file?.type.startsWith('video/');
                return (
                  <div key={index} className="relative group">
                    {isVideo ? (
                      <div className="w-20 h-20 bg-zinc-800 rounded-lg flex items-center justify-center">
                        <Video className="w-8 h-8 text-red-500" />
                      </div>
                    ) : (
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    )}
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="p-4 bg-zinc-900 border-t border-zinc-800">
          <div className="flex items-end gap-2">
            <label className="cursor-pointer text-red-500 hover:text-red-400 transition-colors">
              <ImageIcon className="w-6 h-6" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                disabled={sending}
              />
            </label>

            <label className="cursor-pointer text-red-500 hover:text-red-400 transition-colors">
              <Video className="w-6 h-6" />
              <input
                type="file"
                accept="video/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                disabled={sending}
              />
            </label>

            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              rows={1}
              disabled={sending}
              className="flex-1 bg-zinc-800 text-white border border-zinc-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
            />

            <button
              onClick={handleSend}
              disabled={sending || (!newMessage.trim() && selectedFiles.length === 0)}
              className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white p-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
