import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Coins, Plus, Minus, Search, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import type { Database } from '../../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export default function CoinManagement() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [coinAmount, setCoinAmount] = useState(0);
  const [operation, setOperation] = useState<'add' | 'subtract'>('add');
  const [showModal, setShowModal] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadUsers();

    const subscription = supabase
      .channel('coin_management_profiles')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'profiles'
        },
        () => {
          loadUsers();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('is_admin', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user: Profile, op: 'add' | 'subtract') => {
    setSelectedUser(user);
    setOperation(op);
    setCoinAmount(0);
    setShowModal(true);
  };

  const handleCoinOperation = async () => {
    if (!selectedUser || coinAmount <= 0) {
      setMessage('Ingresa una cantidad válida');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    if (operation === 'subtract' && coinAmount > selectedUser.coins) {
      setMessage('No puedes quitar más coins de los que tiene el usuario');
      setTimeout(() => setMessage(''), 3000);
      return;
    }

    setLoading(true);
    try {
      const newCoinAmount = operation === 'add'
        ? selectedUser.coins + coinAmount
        : selectedUser.coins - coinAmount;

      const { error } = await supabase
        .from('profiles')
        .update({ coins: newCoinAmount })
        .eq('id', selectedUser.id);

      if (error) throw error;

      await supabase.from('coin_transactions').insert({
        user_id: selectedUser.id,
        amount: operation === 'add' ? coinAmount : -coinAmount,
        type: operation === 'add' ? 'admin_grant' : 'admin_removal',
        description: operation === 'add'
          ? 'Coins otorgados por administrador'
          : 'Coins removidos por administrador'
      });

      await supabase
        .from('notifications')
        .insert({
          user_id: selectedUser.id,
          type: 'system',
          title: operation === 'add' ? 'Coins Recibidos' : 'Coins Ajustados',
          message: operation === 'add'
            ? `Has recibido ${coinAmount} coins por parte de la administración.`
            : `Se han ajustado ${coinAmount} coins de tu cuenta por parte de la administración.`
        });

      setMessage(`Operación exitosa: ${coinAmount} coins ${operation === 'add' ? 'otorgados' : 'removidos'}`);
      setShowModal(false);
      setSelectedUser(null);
      setCoinAmount(0);
      await loadUsers();
    } catch (error: any) {
      console.error('Error en operación de coins:', error);
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 5000);
    }
  };

  const getUserDisplayName = (user: Profile) => {
    if (user.username) {
      return `@${user.username}`;
    }
    return user.email;
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-3 rounded-full">
          <Coins className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Gestión de Coins</h2>
          <p className="text-sm text-gray-400">Administra los coins de los usuarios</p>
        </div>
      </div>

      {message && (
        <div className={`${
          message.includes('Error')
            ? 'bg-red-900/50 border-red-600 text-red-200'
            : 'bg-green-900/50 border-green-600 text-green-200'
        } border px-4 py-3 rounded-lg`}>
          {message}
        </div>
      )}

      <div className="bg-zinc-800 rounded-lg p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por email o username..."
            className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-700 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => (
          <div
            key={user.id}
            className="bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700 rounded-xl p-5 hover:border-yellow-500/50 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-bold text-lg truncate">
                  {user.display_name || user.username || 'Usuario'}
                </h3>
                <p className="text-gray-400 text-sm truncate">
                  {getUserDisplayName(user)}
                </p>
                {user.vip_tier !== 'none' && (
                  <span className={`inline-block mt-2 px-2 py-0.5 text-xs font-bold rounded ${
                    user.vip_tier === 'vip_plus'
                      ? 'bg-gradient-to-r from-yellow-600 to-orange-600 text-white'
                      : 'bg-yellow-600 text-white'
                  }`}>
                    {user.vip_tier === 'vip_plus' ? 'VIP+' : 'VIP'}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-zinc-900/80 border border-yellow-600/30 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-1">Balance Actual</p>
                  <p className="text-2xl font-bold text-yellow-400">
                    {user.coins?.toLocaleString() || 0}
                  </p>
                  <p className="text-xs text-gray-500">coins</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleOpenModal(user, 'add')}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span className="text-sm">Dar</span>
              </button>
              <button
                onClick={() => handleOpenModal(user, 'subtract')}
                className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Minus className="w-4 h-4" />
                <span className="text-sm">Quitar</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && !loading && (
        <div className="text-center py-12">
          <Coins className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No se encontraron usuarios</p>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-zinc-900 to-black border-2 border-yellow-600/50 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className={`p-3 rounded-full ${
                operation === 'add'
                  ? 'bg-green-600/20'
                  : 'bg-red-600/20'
              }`}>
                {operation === 'add' ? (
                  <TrendingUp className="w-6 h-6 text-green-500" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-red-500" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">
                  {operation === 'add' ? 'Otorgar Coins' : 'Quitar Coins'}
                </h3>
                <p className="text-sm text-gray-400">
                  {getUserDisplayName(selectedUser)}
                </p>
              </div>
            </div>

            <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Balance Actual</p>
                  <p className="text-2xl font-bold text-yellow-400">
                    {selectedUser.coins?.toLocaleString() || 0}
                  </p>
                </div>
                {operation === 'add' ? (
                  <Plus className="w-8 h-8 text-green-500" />
                ) : (
                  <Minus className="w-8 h-8 text-red-500" />
                )}
                <div className="text-right">
                  <p className="text-xs text-gray-400 mb-1">
                    {operation === 'add' ? 'Nuevo Balance' : 'Quedará'}
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {operation === 'add'
                      ? (selectedUser.coins + coinAmount).toLocaleString()
                      : (selectedUser.coins - coinAmount).toLocaleString()
                    }
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Cantidad de Coins
              </label>
              <input
                type="number"
                value={coinAmount || ''}
                onChange={(e) => setCoinAmount(parseInt(e.target.value) || 0)}
                min={0}
                max={operation === 'subtract' ? selectedUser.coins : undefined}
                placeholder="0"
                className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 text-white text-center text-2xl font-bold rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"
              />
              {operation === 'subtract' && (
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Máximo: {selectedUser.coins} coins
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedUser(null);
                  setCoinAmount(0);
                }}
                disabled={loading}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleCoinOperation}
                disabled={loading || coinAmount <= 0}
                className={`flex-1 ${
                  operation === 'add'
                    ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800'
                    : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
                } text-white font-bold py-3 px-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    {operation === 'add' ? (
                      <>
                        <Plus className="w-5 h-5" />
                        <span>Otorgar</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-5 h-5" />
                        <span>Quitar</span>
                      </>
                    )}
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
