import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  User, Package, Heart, Settings, LogOut, Phone, MapPin,
  Save, ShoppingBag, Clock, Check
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Order } from '../lib/types';
import { formatPrice, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../lib/utils';
import Alert from '../components/ui/Alert';

type Tab = 'info' | 'orders';

export default function ProfilePage() {
  const { user, profile, signOut, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initialTab: Tab = location.pathname.includes('orders') ? 'orders' : 'info';
  const [tab, setTab] = useState<Tab>(initialTab);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    city: profile?.city ?? '',
    address: profile?.address ?? '',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name,
        phone: profile.phone,
        city: profile.city,
        address: profile.address,
      });
    }
  }, [profile]);

  useEffect(() => {
    if (tab === 'orders' && user) {
      setOrdersLoading(true);
      supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setOrders(data ?? []);
          setOrdersLoading(false);
        });
    }
  }, [tab, user]);

  if (!user) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
      <h2 className="text-2xl font-bold text-white">Войдите в аккаунт</h2>
      <Link to="/login" className="btn-primary w-full text-center">Войти</Link>
    </div>
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    const { error: err } = await updateProfile(form);
    if (err) { setError(err); } else { setSuccess('Профиль успешно обновлён'); }
    setSaving(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const tabs = [
    { id: 'info' as Tab, label: 'Мои данные', icon: User },
    { id: 'orders' as Tab, label: 'Заказы', icon: Package },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-primary-600 to-accent-500 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-[0_0_20px_rgba(124,58,237,0.4)]">
            {profile?.full_name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">{profile?.full_name || 'Пользователь'}</h1>
            <p className="text-gray-500 text-sm">{user.email}</p>
            {profile?.role === 'admin' && (
              <span className="badge-accent text-xs mt-0.5 inline-block">Администратор</span>
            )}
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded-lg transition-all text-sm"
        >
          <LogOut className="w-4 h-4" /> Выйти
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <nav className="card p-2 space-y-1">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  tab === t.id
                    ? 'bg-primary-900/50 text-primary-400'
                    : 'text-gray-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}
            <Link
              to="/favorites"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-dark-700 transition-all"
            >
              <Heart className="w-4 h-4" /> Избранное
            </Link>
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-accent-400 hover:text-accent-300 hover:bg-dark-700 transition-all"
              >
                <Settings className="w-4 h-4" /> Админ панель
              </Link>
            )}
          </nav>
        </div>

        {/* Content */}
        <div className="md:col-span-3">
          {tab === 'info' && (
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-6 flex items-center gap-2">
                <User className="w-4 h-4 text-primary-400" /> Личные данные
              </h2>
              {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}
              {error && <Alert type="error" message={error} onClose={() => setError('')} />}
              <form onSubmit={handleSave} className="space-y-4 mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Имя и фамилия</label>
                    <input
                      type="text"
                      value={form.full_name}
                      onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                      className="input-field"
                      placeholder="Иван Иванов"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      <Phone className="w-3.5 h-3.5 inline mr-1" /> Телефон
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      className="input-field"
                      placeholder="+996 700 000 000"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">Город</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                      className="input-field"
                      placeholder="Бишкек"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      <MapPin className="w-3.5 h-3.5 inline mr-1" /> Адрес
                    </label>
                    <input
                      type="text"
                      value={form.address}
                      onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
                      className="input-field"
                      placeholder="ул. Чуй 123, кв. 45"
                    />
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary flex items-center gap-2"
                  >
                    {saving ? <><Save className="w-4 h-4 animate-spin" /> Сохранение...</> : <><Check className="w-4 h-4" /> Сохранить</>}
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'orders' && (
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-6 flex items-center gap-2">
                <Package className="w-4 h-4 text-primary-400" /> Мои заказы
              </h2>
              {ordersLoading ? (
                <div className="py-12 text-center text-gray-500">Загрузка заказов...</div>
              ) : orders.length === 0 ? (
                <div className="py-12 text-center">
                  <ShoppingBag className="w-12 h-12 text-dark-500 mx-auto mb-3" />
                  <p className="text-white font-medium mb-1">Заказов пока нет</p>
                  <p className="text-gray-500 text-sm mb-4">Перейдите в каталог, чтобы оформить заказ</p>
                  <Link to="/catalog" className="btn-primary">В каталог</Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="border border-dark-700 rounded-xl p-4 hover:border-dark-600 transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-3">
                          <p className="text-white font-medium font-mono text-sm">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </p>
                          <span className={`badge ${ORDER_STATUS_COLORS[order.status]} text-xs`}>
                            {ORDER_STATUS_LABELS[order.status]}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="w-3.5 h-3.5" />
                          {new Date(order.created_at).toLocaleDateString('ru-RU')}
                        </div>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">
                        {order.order_items?.length ?? 0} товар(ов)
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-white font-semibold">{formatPrice(order.total)}</p>
                        <p className="text-xs text-gray-500">{order.payment_method}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
