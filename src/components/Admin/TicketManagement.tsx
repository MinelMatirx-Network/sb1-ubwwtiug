import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { MessageSquare, Clock, CheckCircle, AlertCircle, User, X, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

type Ticket = {
  id: string;
  user_id: string;
  subject: string;
  message: string;
  status: 'open' | 'in_progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  admin_response: string | null;
  admin_id: string | null;
  created_at: string;
  updated_at: string;
  profiles: {
    display_name: string | null;
    email: string;
    avatar_url: string | null;
  };
};

export default function TicketManagement() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [response, setResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'in_progress' | 'closed'>('all');

  useEffect(() => {
    fetchTickets();

    const subscription = supabase
      .channel('admin_tickets_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets' }, () => {
        fetchTickets();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [filterStatus]);

  const fetchTickets = async () => {
    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        profiles:user_id (
          display_name,
          email,
          avatar_url
        )
      `);

    if (filterStatus !== 'all') {
      query = query.eq('status', filterStatus);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (!error && data) {
      setTickets(data as Ticket[]);
    }
    setLoading(false);
  };

  const handleUpdateTicket = async (ticketId: string, updates: Partial<Ticket>) => {
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('support_tickets')
        .update({ ...updates, admin_id: user?.id })
        .eq('id', ticketId);

      if (error) throw error;

      fetchTickets();
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket({ ...selectedTicket, ...updates } as Ticket);
      }
    } catch (error) {
      console.error('Error actualizando ticket:', error);
      alert('Error al actualizar el ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRespondTicket = async () => {
    if (!selectedTicket || !response.trim()) return;

    await handleUpdateTicket(selectedTicket.id, {
      admin_response: response,
      status: 'in_progress'
    });

    setResponse('');
  };

  const handleCloseTicket = async (ticketId: string) => {
    await handleUpdateTicket(ticketId, { status: 'closed' });
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      open: 'bg-blue-600/20 text-blue-400 border-blue-600/50',
      in_progress: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/50',
      closed: 'bg-green-600/20 text-green-400 border-green-600/50'
    };

    const labels = {
      open: 'Abierto',
      in_progress: 'En Progreso',
      closed: 'Cerrado'
    };

    const icons = {
      open: <AlertCircle className="w-4 h-4" />,
      in_progress: <Clock className="w-4 h-4" />,
      closed: <CheckCircle className="w-4 h-4" />
    };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${styles[status as keyof typeof styles]}`}>
        {icons[status as keyof typeof icons]}
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      low: 'bg-gray-600/20 text-gray-400 border-gray-600/50',
      medium: 'bg-orange-600/20 text-orange-400 border-orange-600/50',
      high: 'bg-red-600/20 text-red-400 border-red-600/50'
    };

    const labels = {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta'
    };

    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${styles[priority as keyof typeof styles]}`}>
        {labels[priority as keyof typeof labels]}
      </span>
    );
  };

  const filteredTicketsCount = {
    all: tickets.length,
    open: tickets.filter(t => t.status === 'open').length,
    in_progress: tickets.filter(t => t.status === 'in_progress').length,
    closed: tickets.filter(t => t.status === 'closed').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="bg-gradient-to-r from-red-600 to-red-700 p-6">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-white" />
            <div>
              <h2 className="text-2xl font-bold text-white">Gestión de Tickets</h2>
              <p className="text-red-100 text-sm">Responde a las consultas de los usuarios</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="flex gap-2 mb-6 overflow-x-auto">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap ${
                filterStatus === 'all'
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-800 text-gray-400 hover:bg-zinc-700'
              }`}
            >
              Todos ({filteredTicketsCount.all})
            </button>
            <button
              onClick={() => setFilterStatus('open')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap ${
                filterStatus === 'open'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-800 text-gray-400 hover:bg-zinc-700'
              }`}
            >
              Abiertos ({filteredTicketsCount.open})
            </button>
            <button
              onClick={() => setFilterStatus('in_progress')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap ${
                filterStatus === 'in_progress'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-zinc-800 text-gray-400 hover:bg-zinc-700'
              }`}
            >
              En Progreso ({filteredTicketsCount.in_progress})
            </button>
            <button
              onClick={() => setFilterStatus('closed')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap ${
                filterStatus === 'closed'
                  ? 'bg-green-600 text-white'
                  : 'bg-zinc-800 text-gray-400 hover:bg-zinc-700'
              }`}
            >
              Cerrados ({filteredTicketsCount.closed})
            </button>
          </div>

          {tickets.length === 0 ? (
            <div className="text-center py-16">
              <MessageSquare className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No hay tickets en esta categoría</p>
            </div>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-5 hover:border-red-600/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {ticket.profiles.avatar_url ? (
                          <img
                            src={ticket.profiles.avatar_url}
                            alt={ticket.profiles.display_name || 'Usuario'}
                            className="w-10 h-10 rounded-full object-cover border-2 border-red-600"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-zinc-700 flex items-center justify-center border-2 border-red-600">
                            <User className="w-5 h-5 text-white" />
                          </div>
                        )}
                        <div>
                          <p className="text-white font-semibold">
                            {ticket.profiles.display_name || 'Usuario'}
                          </p>
                          <p className="text-gray-400 text-xs">{ticket.profiles.email}</p>
                        </div>
                      </div>
                      <h3 className="text-white font-bold text-lg mb-2">{ticket.subject}</h3>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(ticket.status)}
                        {getPriorityBadge(ticket.priority)}
                      </div>
                    </div>
                    <span className="text-gray-400 text-sm">
                      {new Date(ticket.created_at).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm line-clamp-2">{ticket.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  {selectedTicket.profiles.avatar_url ? (
                    <img
                      src={selectedTicket.profiles.avatar_url}
                      alt={selectedTicket.profiles.display_name || 'Usuario'}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center border-2 border-white">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <div>
                    <p className="text-white font-semibold">
                      {selectedTicket.profiles.display_name || 'Usuario'}
                    </p>
                    <p className="text-red-100 text-sm">{selectedTicket.profiles.email}</p>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">{selectedTicket.subject}</h2>
                <div className="flex items-center gap-3">
                  {getStatusBadge(selectedTicket.status)}
                  {getPriorityBadge(selectedTicket.priority)}
                </div>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-white hover:bg-white/10 p-2 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-gray-400 text-sm mb-3">
                  Creado el {new Date(selectedTicket.created_at).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
                <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg p-4">
                  <p className="text-gray-300 font-semibold mb-2">Mensaje del Usuario:</p>
                  <p className="text-white whitespace-pre-wrap">{selectedTicket.message}</p>
                </div>
              </div>

              {selectedTicket.admin_response && (
                <div>
                  <p className="text-green-400 font-semibold mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Tu Respuesta
                  </p>
                  <div className="bg-green-600/10 border border-green-600/30 rounded-lg p-4">
                    <p className="text-gray-300 whitespace-pre-wrap">{selectedTicket.admin_response}</p>
                  </div>
                </div>
              )}

              {selectedTicket.status !== 'closed' && (
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Responder al Usuario
                  </label>
                  <textarea
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    rows={5}
                    className="w-full bg-zinc-800 border border-zinc-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
                    placeholder="Escribe tu respuesta aquí..."
                  />
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={handleRespondTicket}
                      disabled={submitting || !response.trim()}
                      className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      <Send className="w-5 h-5" />
                      {submitting ? 'Enviando...' : 'Enviar Respuesta'}
                    </button>
                    <button
                      onClick={() => handleCloseTicket(selectedTicket.id)}
                      disabled={submitting}
                      className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cerrar Ticket
                    </button>
                  </div>
                </div>
              )}

              {selectedTicket.status === 'closed' && (
                <div className="bg-green-600/10 border border-green-600/30 rounded-lg p-4">
                  <p className="text-green-300 text-sm flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Este ticket ha sido cerrado
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
