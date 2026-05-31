import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Package } from 'lucide-react';
import { Product } from '../../lib/types';
import { formatPrice, getDiscountPercent } from '../../lib/utils';
import { useCart } from '../../contexts/CartContext';
import { useFavorites } from '../../contexts/FavoritesContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isInCart } = useCart();
  const { toggle, isFavorite } = useFavorites();
  const { user } = useAuth();
  const navigate = useNavigate();
  const inCart = isInCart(product.id);
  const fav = isFavorite(product.id);
  const discount = product.original_price ? getDiscountPercent(product.price, product.original_price) : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    await addToCart(product);
  };

  const handleToggleFav = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    await toggle(product.id);
  };

  return (
    <Link
      to={`/product/${product.slug}`}
      className="card group hover:border-primary-700/50 hover:shadow-[0_0_20px_rgba(124,58,237,0.15)] transition-all duration-300 flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-square bg-dark-700 overflow-hidden">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-12 h-12 text-dark-500" />
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 0 && (
            <span className="badge-error text-xs font-bold px-1.5 py-0.5">-{discount}%</span>
          )}
          {product.featured && (
            <span className="badge-accent text-xs px-1.5 py-0.5">Хит</span>
          )}
          {product.stock === 0 && (
            <span className="badge bg-dark-600 text-gray-400 text-xs px-1.5 py-0.5">Нет в наличии</span>
          )}
        </div>

        {/* Fav button */}
        <button
          onClick={handleToggleFav}
          className={`absolute top-2 right-2 p-1.5 rounded-lg transition-all duration-200 ${
            fav
              ? 'bg-red-500/20 text-red-400'
              : 'bg-dark-800/70 text-gray-400 opacity-0 group-hover:opacity-100'
          } hover:scale-110`}
        >
          <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        {product.brands && (
          <p className="text-xs text-gray-500 mb-1 font-medium uppercase tracking-wide">{product.brands.name}</p>
        )}
        <h3 className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors line-clamp-2 mb-2 flex-1">
          {product.name}
        </h3>

        {/* Rating */}
        {product.rating > 0 && (
          <div className="flex items-center gap-1 mb-3">
            <Star className="w-3.5 h-3.5 text-yellow-400 fill-current" />
            <span className="text-xs text-gray-400">{product.rating.toFixed(1)}</span>
            <span className="text-xs text-gray-600">({product.reviews_count})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-end gap-2 mb-3">
          <span className="text-lg font-bold text-white">{formatPrice(product.price)}</span>
          {product.original_price && (
            <span className="text-sm text-gray-500 line-through">{formatPrice(product.original_price)}</span>
          )}
        </div>

        {/* Cart button */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
            inCart
              ? 'bg-green-900/50 text-green-400 border border-green-700/50'
              : product.stock === 0
              ? 'bg-dark-700 text-gray-600 cursor-not-allowed'
              : 'bg-primary-700 hover:bg-primary-600 text-white active:scale-95'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          {inCart ? 'В корзине' : product.stock === 0 ? 'Нет в наличии' : 'В корзину'}
        </button>
      </div>
    </Link>
  );
}
