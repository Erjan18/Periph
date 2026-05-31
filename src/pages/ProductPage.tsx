import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart, Heart, Star, Package, ArrowLeft,
  ChevronLeft, ChevronRight, Truck, Shield, RotateCcw, Check
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product } from '../lib/types';
import { formatPrice, getDiscountPercent } from '../lib/utils';
import { useCart } from '../contexts/CartContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { useAuth } from '../contexts/AuthContext';
import ProductCard from '../components/ui/ProductCard';
import Loader from '../components/ui/Loader';
import Toast from '../components/ui/Toast';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const { addToCart, isInCart } = useCart();
  const { toggle, isFavorite } = useFavorites();
  const { user } = useAuth();

  useEffect(() => {
    if (!slug) return;
    supabase
      .from('products')
      .select('*, categories(*), brands(*)')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data }) => {
        setProduct(data);
        setLoading(false);
        if (data?.category_id) {
          supabase
            .from('products')
            .select('*, categories(*), brands(*)')
            .eq('category_id', data.category_id)
            .neq('id', data.id)
            .eq('active', true)
            .limit(4)
            .then(({ data: rel }) => setRelated(rel ?? []));
        }
      });
  }, [slug]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    if (!product) return;
    await addToCart(product, qty);
    setToast({ msg: 'Товар добавлен в корзину', type: 'success' });
  };

  const handleToggleFav = async () => {
    if (!user) { navigate('/login'); return; }
    if (!product) return;
    await toggle(product.id);
  };

  if (loading) return <Loader className="min-h-[60vh]" text="Загрузка товара..." />;
  if (!product) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <p className="text-2xl font-bold text-white">Товар не найден</p>
      <Link to="/catalog" className="btn-primary">В каталог</Link>
    </div>
  );

  const fav = isFavorite(product.id);
  const inCart = isInCart(product.id);
  const discount = product.original_price ? getDiscountPercent(product.price, product.original_price) : 0;
  const images = product.images?.length ? product.images : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-white transition-colors">Главная</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-white transition-colors">Каталог</Link>
        {product.categories && (
          <>
            <span>/</span>
            <Link to={`/catalog?category=${product.categories.slug}`} className="hover:text-white transition-colors">
              {product.categories.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-gray-300 truncate">{product.name}</span>
      </div>

      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-gray-400 hover:text-white mb-6 transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Назад
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <div className="relative aspect-square bg-dark-800 rounded-xl overflow-hidden border border-dark-700 mb-3">
            {images.length > 0 ? (
              <img
                src={images[imgIdx]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-20 h-20 text-dark-500" />
              </div>
            )}
            {discount > 0 && (
              <div className="absolute top-3 left-3 badge-error text-sm font-bold px-2 py-1">-{discount}%</div>
            )}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-dark-900/80 rounded-lg text-white hover:bg-dark-700 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setImgIdx(i => (i + 1) % images.length)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-dark-900/80 rounded-lg text-white hover:bg-dark-700 transition-all"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                    i === imgIdx ? 'border-primary-500' : 'border-dark-700 hover:border-dark-500'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.brands && (
            <p className="text-accent-400 text-sm font-semibold mb-1">{product.brands.name}</p>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">{product.name}</h1>

          {/* Rating */}
          {product.rating > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < Math.round(product.rating) ? 'text-yellow-400 fill-current' : 'text-dark-500'}`}
                  />
                ))}
              </div>
              <span className="text-gray-400 text-sm">{product.rating.toFixed(1)} ({product.reviews_count} отзывов)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-end gap-3 mb-6">
            <span className="text-3xl font-bold text-white">{formatPrice(product.price)}</span>
            {product.original_price && (
              <span className="text-lg text-gray-500 line-through mb-0.5">{formatPrice(product.original_price)}</span>
            )}
            {discount > 0 && (
              <span className="badge-error text-sm font-bold mb-0.5">-{discount}%</span>
            )}
          </div>

          {/* Stock */}
          <div className={`flex items-center gap-2 mb-6 text-sm font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {product.stock > 0 ? (
              <><Check className="w-4 h-4" /> В наличии ({product.stock} шт.)</>
            ) : (
              <><Package className="w-4 h-4" /> Нет в наличии</>
            )}
          </div>

          {/* Quantity + Cart */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center border border-dark-600 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-700 transition-colors text-lg"
                >
                  −
                </button>
                <span className="w-12 text-center text-white font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-dark-700 transition-colors text-lg"
                >
                  +
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm transition-all ${
                  inCart
                    ? 'bg-green-900/50 text-green-400 border border-green-700'
                    : 'bg-primary-600 hover:bg-primary-500 text-white shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:shadow-[0_0_20px_rgba(124,58,237,0.5)]'
                } active:scale-95`}
              >
                <ShoppingCart className="w-4 h-4" />
                {inCart ? 'В корзине' : 'Добавить в корзину'}
              </button>
              <button
                onClick={handleToggleFav}
                className={`p-3 rounded-lg border transition-all ${
                  fav
                    ? 'bg-red-500/20 border-red-700/50 text-red-400'
                    : 'border-dark-600 text-gray-400 hover:border-red-700/50 hover:text-red-400'
                }`}
              >
                <Heart className={`w-5 h-5 ${fav ? 'fill-current' : ''}`} />
              </button>
            </div>
          )}

          {/* Perks */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { icon: Truck, label: 'Быстрая доставка' },
              { icon: Shield, label: 'Гарантия 1 год' },
              { icon: RotateCcw, label: 'Возврат 14 дней' },
            ].map(perk => (
              <div key={perk.label} className="flex flex-col items-center gap-1.5 p-3 bg-dark-800 rounded-lg border border-dark-700 text-center">
                <perk.icon className="w-4 h-4 text-primary-400" />
                <span className="text-xs text-gray-400">{perk.label}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          <div className="mb-6">
            <h3 className="text-white font-semibold mb-2">Описание</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{product.description}</p>
          </div>

          {/* Specs */}
          {Object.keys(product.specs || {}).length > 0 && (
            <div>
              <h3 className="text-white font-semibold mb-3">Характеристики</h3>
              <div className="border border-dark-700 rounded-lg overflow-hidden">
                {Object.entries(product.specs).map(([key, value], i) => (
                  <div
                    key={key}
                    className={`flex items-center px-4 py-3 text-sm ${i % 2 === 0 ? 'bg-dark-800' : 'bg-dark-800/50'}`}
                  >
                    <span className="text-gray-400 w-1/2">{key}</span>
                    <span className="text-gray-200 w-1/2">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="section-title mb-6">Похожие товары</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
