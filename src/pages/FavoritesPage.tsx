import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import { useAuth } from '../contexts/AuthContext';
import ProductCard from '../components/ui/ProductCard';

export default function FavoritesPage() {
  const { favorites, loading } = useFavorites();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
        <div className="w-16 h-16 bg-dark-800 border border-dark-700 rounded-full flex items-center justify-center mb-2">
          <Heart className="w-8 h-8 text-gray-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Войдите в аккаунт</h2>
        <p className="text-gray-400 text-center">Чтобы добавлять товары в избранное, необходимо войти</p>
        <Link to="/login" className="btn-primary w-full text-center">Войти</Link>
      </div>
    );
  }

  if (!loading && favorites.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 max-w-md mx-auto px-4">
        <div className="w-16 h-16 bg-dark-800 border border-dark-700 rounded-full flex items-center justify-center mb-2">
          <Heart className="w-8 h-8 text-gray-500" />
        </div>
        <h2 className="text-2xl font-bold text-white">Список пуст</h2>
        <p className="text-gray-400 text-center">Добавляйте понравившиеся товары в избранное</p>
        <Link to="/catalog" className="btn-primary w-full text-center flex items-center justify-center gap-2">
          Перейти в каталог <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Heart className="w-6 h-6 text-red-400" />
        <h1 className="text-2xl font-bold text-white">Избранное</h1>
      </div>
      <p className="text-gray-500 text-sm mb-8">{favorites.length} товар(ов)</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {favorites.map(fav => fav.products && (
          <ProductCard key={fav.id} product={fav.products} />
        ))}
      </div>
    </div>
  );
}
