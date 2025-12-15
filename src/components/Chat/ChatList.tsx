import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { MessageCircle, Search, User } from 'lucide-react';
import ChatWindow from './ChatWindow';

type Conversation = {
  id: string;
  user1_id: string;
  user2_id: string;
  updated_at: string;
  otherUser: {
    id: string;
    display_name: string | null;
    avatar_url: string | null;
  };
  lastMessage?: {
    content: string;
    created_at: string;
    is_read: boolean;
  };
};

interface ChatListProps {
  initialRecipientId?: string | null;
}

export default function ChatList({ initialRecipientId }: ChatListProps) {
  const { user, profile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [creatingConversation, setCreatingConversation] = useState(false);

  useEffect(() => {
    const mountedRef = { current: true };

    if (user) {
      fetchConversations(mountedRef);

      const subscription = supabase
        .channel('conversations_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'conversations' }, () => {
          fetchConversations(mountedRef);
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
          fetchConversations(mountedRef);
        })
        .subscribe();

      return () => {
        mountedRef.current = false;
        subscription.unsubscribe();
      };
    }
  }, [user]);

  useEffect(() => {
    if (initialRecipientId && user && conversations.length > 0) {
      handleInitialRecipient();
    }
  }, [initialRecipientId, user, conversations]);

  const fetchConversations = async (mountedRef?: { current: boolean }) => {
    if (!user) return;

    try {
      const { data: convData, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .order('updated_at', { ascending: false });

      if (convError) throw convError;
      if (mountedRef && !mountedRef.current) return;

      const conversationsWithDetails = await Promise.all(
        (convData || []).map(async (conv) => {
          const otherUserId = conv.user1_id === user.id ? conv.user2_id : conv.user1_id;

          const { data: userData } = await supabase
            .from('profiles')
            .select('id, display_name, avatar_url')
            .eq('id', otherUserId)
            .single();

          const { data: lastMsg } = await supabase
            .from('messages')
            .select('content, created_at, is_read')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          return {
            ...conv,
            otherUser: userData || { id: otherUserId, display_name: null, avatar_url: null },
            lastMessage: lastMsg || undefined
          };
        })
      );

      if (mountedRef && !mountedRef.current) return;
      setConversations(conversationsWithDetails);
    } catch (error) {
      console.error('Error cargando conversaciones:', error);
    } finally {
      if (!mountedRef || mountedRef.current) {
        setLoading(false);
      }
    }
  };

  const handleInitialRecipient = async () => {
    if (!initialRecipientId || !user || creatingConversation) return;

    setCreatingConversation(true);

    try {
      const existingConv = conversations.find(
        conv => conv.otherUser.id === initialRecipientId
      );

      if (existingConv) {
        setSelectedConversation(existingConv.id);
      } else {
        const { data: newConv, error } = await supabase
          .from('conversations')
          .insert({
            user1_id: user.id,
            user2_id: initialRecipientId
          })
          .select()
          .single();

        if (error) throw error;

        if (newConv) {
          const { data: userData } = await supabase
            .from('profiles')
            .select('id, display_name, avatar_url')
            .eq('id', initialRecipientId)
            .single();

          const newConvWithDetails: Conversation = {
            ...newConv,
            otherUser: userData || { id: initialRecipientId, display_name: null, avatar_url: null }
          };

          setConversations(prev => [newConvWithDetails, ...prev]);
          setSelectedConversation(newConv.id);
        }
      }
    } catch (error) {
      console.error('Error creando conversación:', error);
    } finally {
      setCreatingConversation(false);
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.otherUser.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  if (selectedConversation) {
    const conv = conversations.find(c => c.id === selectedConversation);
    if (conv) {
      return (
        <ChatWindow
          conversation={conv}
          onBack={() => setSelectedConversation(null)}
        />
      );
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-zinc-900 border border-red-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="bg-gradient-to-r from-red-600 to-red-700 p-6">
          <div className="flex items-center gap-3 mb-4">
            <MessageCircle className="w-8 h-8 text-white" />
            <h1 className="text-2xl font-bold text-white">Mensajes</h1>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar conversaciones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 text-white placeholder-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50"
            />
          </div>
        </div>

        <div className="divide-y divide-zinc-800">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-16 px-4">
              <MessageCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-2">No tienes conversaciones</p>
              <p className="text-gray-500 text-sm">Contacta a alguien desde las publicaciones para iniciar un chat</p>
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setSelectedConversation(conv.id)}
                className="w-full p-4 hover:bg-zinc-800/50 transition-colors flex items-center gap-4 text-left"
              >
                {conv.otherUser.avatar_url ? (
                  <img
                    src={conv.otherUser.avatar_url}
                    alt={conv.otherUser.display_name || 'Usuario'}
                    className="w-14 h-14 rounded-full object-cover border-2 border-red-600"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-zinc-700 flex items-center justify-center border-2 border-red-600">
                    <User className="w-7 h-7 text-white" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="text-white font-semibold mb-1">
                    {conv.otherUser.display_name || 'Usuario'}
                  </h3>
                  {conv.lastMessage && (
                    <p className="text-gray-400 text-sm truncate">
                      {conv.lastMessage.content || 'Archivo multimedia'}
                    </p>
                  )}
                </div>

                {conv.lastMessage && (
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {new Date(conv.lastMessage.created_at).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: 'short'
                      })}
                    </p>
                    {!conv.lastMessage.is_read && (
                      <div className="w-2 h-2 bg-red-600 rounded-full ml-auto mt-1"></div>
                    )}
                  </div>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
