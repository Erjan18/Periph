import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, MapPin, Phone, User, CreditCard, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice } from '../lib/utils';
import Alert from '../components/ui/Alert';

interface FormData {
  full_name: string;
  phone: string;
  city: string;
  address: string;
  payment_method: string;
  notes: string;
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState('');

  const [form, setForm] = useState<FormData>({
    full_name: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    city: profile?.city ?? 'Бишкек',
    address: profile?.address ?? '',
    payment_method: 'cash',
    notes: '',
  });

  if (!user) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
      <h2 className="text-2xl font-bold text-white">Войдите в аккаунт</h2>
      <Link to="/login" className="btn-primary w-full text-center">Войти</Link>
    </div>
  );

  if (!loading && items.length === 0 && !success) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
      <h2 className="text-2xl font-bold text-white">Корзина пуста</h2>
      <Link to="/catalog" className="btn-primary w-full text-center">В каталог</Link>
    </div>
  );

  if (success) return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 max-w-lg mx-auto px-4">
      <div className="w-20 h-20 bg-green-900/30 border border-green-700/50 rounded-full flex items-center justify-center animate-fade-in">
        <Check className="w-10 h-10 text-green-400" />
      </div>
      <div className="text-center animate-slide-up">
        <h2 className="text-2xl font-bold text-white mb-2">Заказ оформлен!</h2>
        <p className="text-gray-400 mb-1">Ваш заказ принят в обработку</p>
        <p className="text-gray-500 text-sm font-mono">#{orderId.slice(0, 8).toUpperCase()}</p>
      </div>
      <div className="card p-4 w-full text-sm text-gray-400">
        <p className="mb-1">Наш менеджер свяжется с вами в течение 30 минут</p>
        <p>Телефон: <span className="text-gray-200">{form.phone}</span></p>
      </div>
      <div className="flex gap-3 w-full">
        <Link to="/profile/orders" className="btn-primary flex-1 text-center">Мои заказы</Link>
        <Link to="/catalog" className="btn-secondary flex-1 text-center">Продолжить</Link>
      </div>
    </div>
  );

  const set = (field: keyof FormData, value: string) => setForm(f => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name || !form.phone || !form.city || !form.address) {
      setError('Заполните все обязательные поля');
      return;
    }
    setLoading(true);
    setError('');

    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        total,
        delivery_address: {
          full_name: form.full_name,
          phone: form.phone,
          city: form.city,
          address: form.address,
        },
        payment_method: form.payment_method,
        notes: form.notes,
        status: 'pending',
      })
      .select()
      .single();

    if (orderErr || !order) {
      setError('Ошибка при создании заказа. Попробуйте ещё раз.');
      setLoading(false);
      return;
    }

    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price_at_purchase: item.products?.price ?? 0,
      product_name: item.products?.name ?? '',
      product_image: item.products?.images?.[0] ?? '',
    }));

    await supabase.from('order_items').insert(orderItems);
    await clearCart();
    setOrderId(order.id);
    setSuccess(true);
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-8">Оформление заказа</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {error && <Alert type="error" message={error} onClose={() => setError('')} />}

            {/* Delivery */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-primary-400" />
                <h2 className="font-semibold text-white">Адрес доставки</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">
                    <User className="w-3.5 h-3.5 inline mr-1" />
                    Имя и фамилия *
                  </label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={e => set('full_name', e.target.value)}
                    className="input-field"
                    placeholder="Иван Иванов"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">
                    <Phone className="w-3.5 h-3.5 inline mr-1" />
                    Телефон *
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => set('phone', e.target.value)}
                    className="input-field"
                    placeholder="+996 700 000 000"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">Город *</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={e => set('city', e.target.value)}
                    className="input-field"
                    placeholder="Бишкек"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1.5">
                    <MapPin className="w-3.5 h-3.5 inline mr-1" />
                    Адрес *
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={e => set('address', e.target.value)}
                    className="input-field"
                    placeholder="ул. Чуй 123, кв. 45"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="w-5 h-5 text-primary-400" />
                <h2 className="font-semibold text-white">Способ оплаты</h2>
              </div>
              <div className="space-y-3">
                {[
                  { value: 'cash', label: 'Наличными при получении' },
                  { value: 'card', label: 'Банковской картой курьеру' },
                  { value: 'transfer', label: 'Банковский перевод' },
                ].map(opt => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                      form.payment_method === opt.value
                        ? 'border-primary-600 bg-primary-900/30'
                        : 'border-dark-600 hover:border-dark-500'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={form.payment_method === opt.value}
                      onChange={e => set('payment_method', e.target.value)}
                      className="accent-primary-600"
                    />
                    <span className="text-gray-300 text-sm">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="card p-6">
              <h2 className="font-semibold text-white mb-4">Комментарий к заказу</h2>
              <textarea
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
                className="input-field h-24 resize-none"
                placeholder="Уточнения по доставке, пожелания..."
              />
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="font-semibold text-white mb-4">Ваш заказ</h2>
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {items.map(item => item.products && (
                  <div key={item.id} className="flex items-center gap-3">
                    {item.products.images?.[0] ? (
                      <img src={item.products.images[0]} alt="" className="w-12 h-12 object-cover rounded-lg bg-dark-700" />
                    ) : (
                      <div className="w-12 h-12 bg-dark-700 rounded-lg flex items-center justify-center">
                        <Package className="w-5 h-5 text-dark-500" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-300 truncate">{item.products.name}</p>
                      <p className="text-xs text-gray-500">{item.quantity} × {formatPrice(item.products.price)}</p>
                    </div>
                    <p className="text-sm text-gray-200 font-medium whitespace-nowrap">
                      {formatPrice(item.products.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
              <div className="border-t border-dark-700 pt-4 space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Доставка</span>
                  <span className="text-green-400">Бесплатно</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span className="text-white">Итого</span>
                  <span className="text-white">{formatPrice(total)}</span>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full shadow-[0_0_20px_rgba(124,58,237,0.3)] disabled:opacity-60"
              >
                {loading ? 'Оформление...' : 'Подтвердить заказ'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
