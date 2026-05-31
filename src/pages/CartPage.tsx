import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Package } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice } from '../lib/utils';

export default function CartPage() {
  const { items, itemCount, total, removeFromCart, updateQuantity, loading } = useCart();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
        <div className="w-16 h-16 bg-dark-800 border border-dark-700 rounded-full flex items-center justify-center mb-2">
          <ShoppingBag className="w-8 h-8 text-gray-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Войдите в аккаунт</h2>
        <p className="text-gray-400 text-center">Чтобы просматривать корзину, необходимо войти в аккаунт</p>
        <Link to="/login" className="btn-primary w-full text-center">Войти</Link>
        <Link to="/catalog" className="btn-secondary w-full text-center">Продолжить покупки</Link>
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
        <div className="w-16 h-16 bg-dark-800 border border-dark-700 rounded-full flex items-center justify-center mb-2">
          <ShoppingBag className="w-8 h-8 text-gray-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Корзина пуста</h2>
        <p className="text-gray-400 text-center">Добавьте товары из каталога, чтобы оформить заказ</p>
        <Link to="/catalog" className="btn-primary w-full text-center flex items-center justify-center gap-2">
          Перейти в каталог <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-white mb-2">Корзина</h1>
      <p className="text-gray-500 text-sm mb-8">{itemCount} товар(ов) на сумму {formatPrice(total)}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(item => {
            const product = item.products;
            if (!product) return null;
            return (
              <div key={item.id} className="card p-4 flex gap-4 hover:border-dark-600 transition-colors">
                <Link to={`/product/${product.slug}`} className="flex-shrink-0">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-20 h-20 object-cover rounded-lg bg-dark-700"
                    />
                  ) : (
                    <div className="w-20 h-20 bg-dark-700 rounded-lg flex items-center justify-center">
                      <Package className="w-8 h-8 text-dark-500" />
                    </div>
                  )}
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <div>
                      {product.brands && (
                        <p className="text-xs text-gray-500 mb-0.5">{product.brands.name}</p>
                      )}
                      <Link
                        to={`/product/${product.slug}`}
                        className="text-sm font-medium text-gray-200 hover:text-white transition-colors line-clamp-2"
                      >
                        {product.name}
                      </Link>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-dark-600 rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-700 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-10 text-center text-sm text-white font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-700 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold">{formatPrice(product.price * item.quantity)}</p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-gray-500">{formatPrice(product.price)} / шт.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-white mb-4">Итого</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Товары ({itemCount})</span>
                <span className="text-gray-200">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Доставка</span>
                <span className="text-green-400 font-medium">Бесплатно</span>
              </div>
              <div className="border-t border-dark-700 pt-3 flex justify-between">
                <span className="text-white font-semibold">К оплате</span>
                <span className="text-white font-bold text-lg">{formatPrice(total)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="btn-primary w-full text-center block shadow-[0_0_20px_rgba(124,58,237,0.3)]"
            >
              Оформить заказ
            </Link>
            <Link to="/catalog" className="btn-secondary w-full text-center block mt-3">
              Продолжить покупки
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
