import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Shield,
  DollarSign,
  Users,
  FileText,
  Settings,
  Coins,
  CreditCard,
  AlertCircle,
  CheckCircle,
  XCircle,
  X,
  Trash2,
  Edit,
  Key,
  Mail,
  Ban,
  QrCode,
  MessageSquare,
  RotateCcw
} from 'lucide-react';
import type { Database } from '../../lib/database.types';
import PaymentApproval from './PaymentApproval';
import PaymentMethodsConfig from './PaymentMethodsConfig';
import BanSystem from './BanSystem';
import TicketManagement from './TicketManagement';
import PostAppeals from './PostAppeals';
import VIPManagement from './VIPManagement';
import CoinManagement from './CoinManagement';
import EmailSettingsConfig from './EmailSettingsConfig';
import EmailTemplatesEditor from './EmailTemplatesEditor';
import MFAConfiguration from './MFAConfiguration';

type Payment = Database['public']['Tables']['payments']['Row'] & {
  profiles: {
    email: string;
    display_name: string | null;
  };
};

type Post = Database['public']['Tables']['posts']['Row'] & {
  profiles: {
    email: string;
    display_name: string | null;
  };
};

type ChangeRequest = Database['public']['Tables']['change_requests']['Row'] & {
  profiles: {
    email: string;
    display_name: string | null;
  };
};

type Profile = Database['public']['Tables']['profiles']['Row'];

export default function AdminPanel() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'payments' | 'posts' | 'users' | 'settings' | 'requests' | 'manual_payments' | 'payment_methods_config' | 'bans' | 'tickets' | 'appeals' | 'vip_management' | 'coin_management' | 'email_settings' | 'email_templates' | 'mfa_config'>('manual_payments');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [adminSettings, setAdminSettings] = useState({
    newEmail: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [deletePostModal, setDeletePostModal] = useState<{ show: boolean; postId: string; postTitle: string; userId: string }>({
    show: false,
    postId: '',
    postTitle: '',
    userId: ''
  });
  const [deletePostReason, setDeletePostReason] = useState('');

  const fetchData = useCallback(async () => {
    if (activeTab === 'payments') {
      const { data } = await supabase
        .from('payments')
        .select(`
          *,
          profiles:user_id (email, display_name)
        `)
        .order('created_at', { ascending: false });

      if (data) setPayments(data as Payment[]);
    } else if (activeTab === 'posts') {
      const { data } = await supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id (email, display_name)
        `)
        .order('created_at', { ascending: false });

      if (data) setPosts(data as Post[]);
    } else if (activeTab === 'users') {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) setUsers(data);
    } else if (activeTab === 'requests') {
      const { data } = await supabase
        .from('change_requests')
        .select(`
          *,
          profiles:user_id (email, display_name)
        `)
        .order('created_at', { ascending: false });

      if (data) setChangeRequests(data as ChangeRequest[]);
    }
  }, [activeTab]);

  useEffect(() => {
    if (user && profile?.is_admin) {
      fetchData();
    }
  }, [user, profile, fetchData]);

  const approvePayment = async (payment: Payment) => {
    if (!profile?.is_admin) {
      alert('No tienes permisos para realizar esta acción');
      return;
    }
    setLoading(true);
    try {
      const { error: paymentError } = await supabase
        .from('payments')
        .update({
          status: 'approved',
          processed_at: new Date().toISOString(),
          processed_by: profile.id
        })
        .eq('id', payment.id);

      if (paymentError) throw paymentError;

      const { data: userData } = await supabase
        .from('profiles')
        .select('coins')
        .eq('id', payment.user_id)
        .single();

      if (userData) {
        await supabase
          .from('profiles')
          .update({ coins: userData.coins + payment.coins })
          .eq('id', payment.user_id);

        await supabase.from('coin_transactions').insert({
          user_id: payment.user_id,
          amount: payment.coins,
          type: 'purchase',
          description: `Compra aprobada - ${payment.payment_method}`
        });
      }

      setMessage('Pago aprobado y coins otorgados');
      fetchData();
    } catch (err: any) {
      setMessage('Error al aprobar pago');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const [rejectPaymentModal, setRejectPaymentModal] = useState<{ show: boolean; paymentId: string }>({ show: false, paymentId: '' });
  const [rejectionReason, setRejectionReason] = useState('');

  const rejectPayment = async () => {
    if (!profile?.is_admin) {
      alert('No tienes permisos para realizar esta acción');
      return;
    }
    if (!rejectionReason.trim() || rejectionReason.trim().length < 10) return;

    setLoading(true);
    try {
      await supabase
        .from('payments')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason,
          processed_at: new Date().toISOString(),
          processed_by: profile.id
        })
        .eq('id', rejectPaymentModal.paymentId);

      setMessage('Pago rechazado');
      setRejectPaymentModal({ show: false, paymentId: '' });
      setRejectionReason('');
      fetchData();
    } catch (err: any) {
      setMessage('Error al rechazar pago');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const openDeletePostModal = (post: Post) => {
    setDeletePostModal({
      show: true,
      postId: post.id,
      postTitle: post.title,
      userId: post.user_id
    });
    setDeletePostReason('');
  };

  const removePost = async () => {
    if (!profile?.is_admin) {
      alert('No tienes permisos para realizar esta acción');
      return;
    }
    if (!deletePostReason.trim() || deletePostReason.trim().length < 10) return;

    setLoading(true);
    try {
      const { data: updateData, error: updateError } = await supabase
        .from('posts')
        .update({
          is_active: false,
          deleted_at: new Date().toISOString(),
          deleted_by: profile.id,
          deletion_reason: deletePostReason,
          can_appeal: true,
          appealed: false
        })
        .eq('id', deletePostModal.postId)
        .select();

      if (updateError) {
        console.error('Error updating post:', updateError);
        throw updateError;
      }

      if (!updateData || updateData.length === 0) {
        console.error('No post was updated');
        throw new Error('No se pudo actualizar la publicación. Verifica que exista y que tengas permisos.');
      }

      const { error: notifError } = await supabase
        .from('notifications')
        .insert({
          user_id: deletePostModal.userId,
          type: 'post_deleted_by_admin',
          title: 'Publicación Eliminada por Administración',
          message: `Tu publicación "${deletePostModal.postTitle}" ha sido eliminada por un administrador. Motivo: ${deletePostReason}. Puedes apelar esta decisión desde tu perfil.`,
          post_id: deletePostModal.postId
        });

      if (notifError) {
        console.error('Error creating notification:', notifError);
      }

      setMessage('Publicación eliminada y notificación enviada');
      setDeletePostModal({ show: false, postId: '', postTitle: '', userId: '' });
      setDeletePostReason('');
      fetchData();
    } catch (err: any) {
      console.error('Error removing post:', err);
      setMessage(`Error: ${err.message || 'Error al eliminar publicación'}`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };


  const processChangeRequest = async (requestId: string, approve: boolean) => {
    if (!profile?.is_admin) {
      alert('No tienes permisos para realizar esta acción');
      return;
    }
    setLoading(true);
    try {
      await supabase
        .from('change_requests')
        .update({
          status: approve ? 'approved' : 'rejected',
          processed_at: new Date().toISOString(),
          processed_by: profile.id
        })
        .eq('id', requestId);

      setMessage(approve ? 'Solicitud aprobada' : 'Solicitud rechazada');
      fetchData();
    } catch (err: any) {
      setMessage('Error al procesar solicitud');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const changeAdminEmail = async () => {
    if (!adminSettings.newEmail) {
      setMessage('Ingresa un correo válido');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        email: adminSettings.newEmail
      });

      if (error) throw error;

      setMessage('Correo actualizado correctamente. Revisa tu nuevo correo para confirmar el cambio.');
      setAdminSettings({ ...adminSettings, newEmail: '' });
    } catch (err: any) {
      setMessage(err.message || 'Error al cambiar correo');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const changeAdminPassword = async () => {
    if (!adminSettings.newPassword || adminSettings.newPassword.length < 6) {
      setMessage('La contraseña debe tener al menos 6 caracteres');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (adminSettings.newPassword !== adminSettings.confirmPassword) {
      setMessage('Las contraseñas no coinciden');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: adminSettings.newPassword
      });

      if (error) throw error;

      setMessage('Contraseña actualizada correctamente');
      setAdminSettings({ ...adminSettings, newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      setMessage(err.message || 'Error al cambiar contraseña');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (!profile?.is_admin) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <p className="text-white text-xl">No tienes permisos de administrador</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-zinc-900 border border-red-800 rounded-lg shadow-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="w-7 h-7 text-red-500" />
            Panel de Administración
          </h2>
        </div>

        {message && (
          <div className="bg-green-900/50 border border-green-600 text-green-200 px-4 py-3 rounded mb-4">
            {message}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
          <button
            onClick={() => setActiveTab('manual_payments')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'manual_payments'
                ? 'bg-gradient-to-br from-green-600 to-green-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <CheckCircle className="w-5 h-5" />
            <span className="hidden sm:inline">Pagos</span>
          </button>
          <button
            onClick={() => setActiveTab('vip_management')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'vip_management'
                ? 'bg-gradient-to-br from-yellow-600 to-orange-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span className="hidden sm:inline">VIP</span>
          </button>
          <button
            onClick={() => setActiveTab('coin_management')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'coin_management'
                ? 'bg-gradient-to-br from-amber-600 to-yellow-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Coins className="w-5 h-5" />
            <span className="hidden sm:inline">Coins</span>
          </button>
          <button
            onClick={() => setActiveTab('bans')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'bans'
                ? 'bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Ban className="w-5 h-5" />
            <span className="hidden sm:inline">Baneos</span>
          </button>
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'tickets'
                ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="hidden sm:inline">Tickets</span>
          </button>
          <button
            onClick={() => setActiveTab('appeals')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'appeals'
                ? 'bg-gradient-to-br from-purple-600 to-purple-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <RotateCcw className="w-5 h-5" />
            <span className="hidden sm:inline">Apelaciones</span>
          </button>
          <button
            onClick={() => setActiveTab('payment_methods_config')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'payment_methods_config'
                ? 'bg-gradient-to-br from-pink-600 to-red-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span className="hidden sm:inline">Métodos Pago</span>
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'posts'
                ? 'bg-gradient-to-br from-orange-600 to-red-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="hidden sm:inline">Posts</span>
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'users'
                ? 'bg-gradient-to-br from-cyan-600 to-blue-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="hidden sm:inline">Users</span>
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'requests'
                ? 'bg-gradient-to-br from-yellow-600 to-orange-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Edit className="w-5 h-5" />
            <span className="hidden sm:inline">Cambios</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'settings'
                ? 'bg-gradient-to-br from-gray-600 to-gray-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Settings className="w-5 h-5" />
            <span className="hidden sm:inline">Config</span>
          </button>
          <button
            onClick={() => setActiveTab('email_settings')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'email_settings'
                ? 'bg-gradient-to-br from-cyan-600 to-blue-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Mail className="w-5 h-5" />
            <span className="hidden sm:inline">SMTP</span>
          </button>
          <button
            onClick={() => setActiveTab('email_templates')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'email_templates'
                ? 'bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="hidden sm:inline">Emails</span>
          </button>
          <button
            onClick={() => setActiveTab('mfa_config')}
            className={`px-4 py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'mfa_config'
                ? 'bg-gradient-to-br from-emerald-600 to-green-700 text-white shadow-lg scale-105'
                : 'bg-zinc-800 text-gray-300 hover:bg-zinc-700'
            }`}
          >
            <Shield className="w-5 h-5" />
            <span className="hidden sm:inline">2FA</span>
          </button>
        </div>

        {activeTab === 'payments' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Gestión de Pagos</h3>
            {payments.filter(p => p.status === 'pending').length === 0 ? (
              <p className="text-gray-400 text-center py-8">No hay pagos pendientes</p>
            ) : (
              <div className="space-y-3">
                {payments
                  .filter(p => p.status === 'pending')
                  .map((payment) => (
                    <div
                      key={payment.id}
                      className="bg-zinc-800 border border-zinc-700 rounded-lg p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-white font-semibold">
                            {payment.profiles.display_name || payment.profiles.email}
                          </p>
                          <p className="text-gray-400 text-sm">{payment.profiles.email}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-bold text-lg">{payment.coins} coins</p>
                          <p className="text-gray-400 text-sm">${payment.amount}</p>
                        </div>
                      </div>

                      <div className="bg-zinc-900 rounded p-3 mb-3 text-sm">
                        <p className="text-gray-300">
                          <span className="font-semibold">Método:</span> {payment.payment_method}
                        </p>
                        <p className="text-gray-300">
                          <span className="font-semibold">Referencia:</span> {payment.payment_reference}
                        </p>
                        {payment.payment_proof_url && (
                          <a
                            href={payment.payment_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-red-400 hover:text-red-300"
                          >
                            Ver comprobante
                          </a>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => approvePayment(payment)}
                          disabled={loading}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Aprobar
                        </button>
                        <button
                          onClick={() => setRejectPaymentModal({ show: true, paymentId: payment.id })}
                          disabled={loading}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-5 h-5" />
                          Rechazar
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-zinc-700">
              <h4 className="text-lg font-bold text-white mb-4">Historial de Pagos</h4>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {payments
                  .filter(p => p.status !== 'pending')
                  .map((payment) => (
                    <div
                      key={payment.id}
                      className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">{payment.profiles.email}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-white font-semibold">{payment.coins} coins</span>
                          <span
                            className={`px-2 py-1 rounded text-xs font-semibold ${
                              payment.status === 'approved'
                                ? 'bg-green-900/50 text-green-300'
                                : 'bg-red-900/50 text-red-300'
                            }`}
                          >
                            {payment.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'posts' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Gestión de Publicaciones</h3>
            {posts.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No hay publicaciones</p>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className={`border rounded-lg p-4 ${
                      post.is_active
                        ? 'bg-zinc-800 border-zinc-700'
                        : 'bg-red-900/20 border-red-800'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="text-white font-semibold">{post.title}</h4>
                          {post.is_featured && (
                            <span className="bg-yellow-600 text-white text-xs px-2 py-1 rounded">
                              DESTACADO
                            </span>
                          )}
                          {!post.is_active && (
                            <span className="bg-red-600 text-white text-xs px-2 py-1 rounded">
                              ELIMINADO
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-sm mb-2">
                          Usuario: {post.profiles.display_name || post.profiles.email}
                        </p>
                        {post.description && (
                          <p className="text-gray-300 text-sm mb-2">{post.description}</p>
                        )}
                        {!post.is_active && post.removal_reason && (
                          <p className="text-red-400 text-sm">
                            Motivo: {post.removal_reason}
                          </p>
                        )}
                      </div>
                      {post.is_active && (
                        <button
                          onClick={() => openDeletePostModal(post)}
                          disabled={loading}
                          className="bg-red-900/50 hover:bg-red-900 text-red-300 p-2 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Gestión de Usuarios</h3>

            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="bg-zinc-800 border border-zinc-700 rounded-lg p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-white font-semibold">
                          {user.display_name || user.email}
                        </p>
                        {user.is_admin && (
                          <span className="bg-red-600 text-white text-xs px-2 py-1 rounded">
                            ADMIN
                          </span>
                        )}
                        {user.vip_tier === 'vip_plus' && (
                          <span className="bg-gradient-to-r from-red-600 via-yellow-600 to-red-600 text-white text-xs px-2 py-1 rounded font-bold">
                            VIP+
                          </span>
                        )}
                        {user.vip_tier === 'vip' && (
                          <span className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white text-xs px-2 py-1 rounded font-bold">
                            VIP
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                      {user.phone && (
                        <p className="text-gray-400 text-sm">{user.phone}</p>
                      )}
                      {user.vip_tier !== 'none' && user.vip_expires_at && (
                        <p className="text-yellow-400 text-xs mt-1">
                          VIP expira: {new Date(user.vip_expires_at).toLocaleDateString('es-ES')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 bg-zinc-900 px-3 py-2 rounded">
                        <Coins className="w-5 h-5 text-yellow-500" />
                        <span className="text-white font-bold">{user.coins}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Solicitudes de Cambios</h3>
            {changeRequests.filter(r => r.status === 'pending').length === 0 ? (
              <p className="text-gray-400 text-center py-8">No hay solicitudes pendientes</p>
            ) : (
              <div className="space-y-3">
                {changeRequests
                  .filter(r => r.status === 'pending')
                  .map((request) => (
                    <div
                      key={request.id}
                      className="bg-zinc-800 border border-zinc-700 rounded-lg p-4"
                    >
                      <div className="mb-3">
                        <p className="text-white font-semibold">
                          {request.profiles.display_name || request.profiles.email}
                        </p>
                        <p className="text-gray-400 text-sm">{request.profiles.email}</p>
                      </div>

                      <div className="bg-zinc-900 rounded p-3 mb-3 text-sm space-y-2">
                        <p className="text-gray-300">
                          <span className="font-semibold">Tipo:</span>{' '}
                          {request.request_type === 'password' ? 'Cambio de contraseña' : 'Cambio de correo'}
                        </p>
                        {request.current_value && (
                          <p className="text-gray-300">
                            <span className="font-semibold">Actual:</span> {request.current_value}
                          </p>
                        )}
                        <p className="text-gray-300">
                          <span className="font-semibold">Nuevo:</span> {request.new_value}
                        </p>
                        <p className="text-gray-300">
                          <span className="font-semibold">Motivo:</span> {request.reason}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => processChangeRequest(request.id, true)}
                          disabled={loading}
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                          <CheckCircle className="w-5 h-5" />
                          Aprobar
                        </button>
                        <button
                          onClick={() => processChangeRequest(request.id, false)}
                          disabled={loading}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                        >
                          <XCircle className="w-5 h-5" />
                          Rechazar
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-yellow-900/20 to-red-900/20 border border-yellow-700/50 rounded-lg p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="w-6 h-6 text-yellow-500" />
                Configuración de Administrador
              </h3>

              <div className="space-y-6">
                <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-red-400" />
                    Cambiar Correo Electrónico
                  </h4>
                  <p className="text-gray-400 text-sm mb-3">
                    Al cambiar tu correo, deberás verificar el nuevo correo electrónico.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={adminSettings.newEmail}
                      onChange={(e) => setAdminSettings({ ...adminSettings, newEmail: e.target.value })}
                      placeholder="nuevo@correo.com"
                      className="flex-1 px-4 py-2 bg-zinc-900 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                    <button
                      onClick={changeAdminEmail}
                      disabled={loading || !adminSettings.newEmail}
                      className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cambiar
                    </button>
                  </div>
                </div>

                <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <Key className="w-5 h-5 text-red-400" />
                    Cambiar Contraseña
                  </h4>
                  <p className="text-gray-400 text-sm mb-3">
                    La nueva contraseña debe tener al menos 6 caracteres.
                  </p>
                  <div className="space-y-3">
                    <input
                      type="password"
                      value={adminSettings.newPassword}
                      onChange={(e) => setAdminSettings({ ...adminSettings, newPassword: e.target.value })}
                      placeholder="Nueva contraseña"
                      className="w-full px-4 py-2 bg-zinc-900 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                    <input
                      type="password"
                      value={adminSettings.confirmPassword}
                      onChange={(e) => setAdminSettings({ ...adminSettings, confirmPassword: e.target.value })}
                      placeholder="Confirmar contraseña"
                      className="w-full px-4 py-2 bg-zinc-900 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                    />
                    <button
                      onClick={changeAdminPassword}
                      disabled={loading || !adminSettings.newPassword || !adminSettings.confirmPassword}
                      className="w-full bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cambiar Contraseña
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {activeTab === 'manual_payments' && <PaymentApproval />}

        {activeTab === 'payment_methods_config' && <PaymentMethodsConfig />}

        {activeTab === 'bans' && <BanSystem />}
        {activeTab === 'tickets' && <TicketManagement />}
        {activeTab === 'appeals' && <PostAppeals />}
        {activeTab === 'vip_management' && <VIPManagement />}
        {activeTab === 'coin_management' && <CoinManagement />}
        {activeTab === 'email_settings' && <EmailSettingsConfig />}
        {activeTab === 'email_templates' && <EmailTemplatesEditor />}
        {activeTab === 'mfa_config' && <MFAConfiguration />}
      </div>

      {deletePostModal.show && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-zinc-900 to-black border border-red-500/30 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-600/20 p-3 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Eliminar Publicación</h3>
                <p className="text-sm text-gray-400">{deletePostModal.postTitle}</p>
              </div>
            </div>

            <p className="text-gray-400 mb-4">
              Esta acción eliminará la publicación y notificará al usuario. Proporciona un motivo claro:
            </p>

            <textarea
              value={deletePostReason}
              onChange={(e) => setDeletePostReason(e.target.value)}
              placeholder="Motivo de eliminación (ej: Contenido inapropiado, incumplimiento de términos, etc.)"
              className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none h-32 mb-4"
              maxLength={500}
            />

            <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
              <span>{deletePostReason.length}/500 caracteres</span>
              {deletePostReason.length < 10 && (
                <span className="text-yellow-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  Mínimo 10 caracteres
                </span>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setDeletePostModal({ show: false, postId: '', postTitle: '', userId: '' });
                  setDeletePostReason('');
                }}
                disabled={loading}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={removePost}
                disabled={loading || deletePostReason.trim().length < 10}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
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

      {rejectPaymentModal.show && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-red-500/40 rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="bg-red-600/20 p-3 rounded-full">
                  <XCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Rechazar Pago</h3>
                  <p className="text-sm text-gray-400">Esta acción notificará al usuario</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setRejectPaymentModal({ show: false, paymentId: '' });
                  setRejectionReason('');
                }}
                disabled={loading}
                className="text-gray-400 hover:text-white transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-6">
              <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
                <p className="text-yellow-300 text-sm flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>El usuario recibirá una notificación con el motivo del rechazo. Sé claro y profesional.</span>
                </p>
              </div>

              <label className="block text-white font-medium mb-2">
                Motivo del Rechazo
              </label>
              <textarea
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Ej: Comprobante de pago inválido, información incorrecta, monto no coincide, etc."
                className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none h-32"
                maxLength={500}
                disabled={loading}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm text-gray-500">{rejectionReason.length}/500 caracteres</span>
                {rejectionReason.length < 10 && rejectionReason.length > 0 && (
                  <span className="text-sm text-yellow-500 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    Mínimo 10 caracteres
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setRejectPaymentModal({ show: false, paymentId: '' });
                  setRejectionReason('');
                }}
                disabled={loading}
                className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={rejectPayment}
                disabled={loading || rejectionReason.trim().length < 10}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5" />
                    <span>Rechazar Pago</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
