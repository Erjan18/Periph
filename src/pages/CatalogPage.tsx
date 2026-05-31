import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, FilterState } from '../lib/types';
import ProductCard from '../components/ui/ProductCard';
import FilterPanel from '../components/ui/FilterPanel';
import Loader from '../components/ui/Loader';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Новинки' },
  { value: 'price_asc', label: 'Цена: по возрастанию' },
  { value: 'price_desc', label: 'Цена: по убыванию' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'name', label: 'По названию' },
];

const DEFAULT_FILTERS: FilterState = {
  category: '',
  brand: '',
  minPrice: 0,
  maxPrice: 100000,
  search: '',
  sortBy: 'newest',
};

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterMobileOpen, setFilterMobileOpen] = useState(false);

  const PAGE_SIZE = 12;

  const [filters, setFilters] = useState<FilterState>({
    category: searchParams.get('category') ?? '',
    brand: searchParams.get('brand') ?? '',
    minPrice: 0,
    maxPrice: 100000,
    search: searchParams.get('search') ?? '',
    sortBy: 'newest',
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('products')
      .select('*, categories(*), brands(*)', { count: 'exact' })
      .eq('active', true);

    if (filters.category) {
      const { data: cat } = await supabase.from('categories').select('id').eq('slug', filters.category).maybeSingle();
      if (cat) query = query.eq('category_id', cat.id);
    }
    if (filters.brand) {
      const { data: br } = await supabase.from('brands').select('id').eq('slug', filters.brand).maybeSingle();
      if (br) query = query.eq('brand_id', br.id);
    }
    if (filters.minPrice > 0) query = query.gte('price', filters.minPrice);
    if (filters.maxPrice < 100000) query = query.lte('price', filters.maxPrice);
    if (filters.search) query = query.ilike('name', `%${filters.search}%`);

    switch (filters.sortBy) {
      case 'price_asc': query = query.order('price', { ascending: true }); break;
      case 'price_desc': query = query.order('price', { ascending: false }); break;
      case 'rating': query = query.order('rating', { ascending: false }); break;
      case 'name': query = query.order('name', { ascending: true }); break;
      default: query = query.order('created_at', { ascending: false });
    }

    query = query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

    const { data, count } = await query;
    setProducts(data ?? []);
    setTotal(count ?? 0);
    setLoading(false);
  }, [filters, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    const cat = searchParams.get('category') ?? '';
    const search = searchParams.get('search') ?? '';
    const brand = searchParams.get('brand') ?? '';
    setFilters(f => ({ ...f, category: cat, search, brand }));
    setPage(1);
  }, [searchParams]);

  const handleFilterChange = (partial: Partial<FilterState>) => {
    setFilters(f => ({ ...f, ...partial }));
    setPage(1);
    if (partial.category !== undefined) setSearchParams(p => { p.set('category', partial.category!); return p; });
    if (partial.brand !== undefined) setSearchParams(p => { p.set('brand', partial.brand!); return p; });
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
    setPage(1);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Каталог товаров</h1>
          <p className="text-gray-500 text-sm mt-1">
            {loading ? 'Загрузка...' : `Найдено ${total} товаров`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Mobile filter */}
          <button
            onClick={() => setFilterMobileOpen(true)}
            className="md:hidden flex items-center gap-2 btn-secondary py-2 text-sm"
          >
            <SlidersHorizontal className="w-4 h-4" /> Фильтры
          </button>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-gray-400" />
            <select
              value={filters.sortBy}
              onChange={e => handleFilterChange({ sortBy: e.target.value as FilterState['sortBy'] })}
              className="bg-dark-800 border border-dark-600 text-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary-500"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* View mode */}
          <div className="flex border border-dark-600 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-primary-700 text-white' : 'text-gray-400 hover:text-white hover:bg-dark-700'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-primary-700 text-white' : 'text-gray-400 hover:text-white hover:bg-dark-700'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active search badge */}
      {filters.search && (
        <div className="mb-4 flex items-center gap-2">
          <span className="text-gray-400 text-sm">Поиск:</span>
          <span className="badge-primary">{filters.search}</span>
          <button
            onClick={() => { handleFilterChange({ search: '' }); setSearchParams(p => { p.delete('search'); return p; }); }}
            className="text-gray-500 hover:text-white text-xs"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex gap-6">
        {/* Filters */}
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleReset}
          mobileOpen={filterMobileOpen}
          onMobileClose={() => setFilterMobileOpen(false)}
        />

        {/* Products */}
        <div className="flex-1 min-w-0">
          {loading ? (
            <Loader className="py-20" text="Загрузка товаров..." />
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">🔍</p>
              <p className="text-white font-semibold text-lg mb-2">Товары не найдены</p>
              <p className="text-gray-500 text-sm mb-6">Попробуйте изменить параметры фильтра</p>
              <button onClick={handleReset} className="btn-primary">Сбросить фильтры</button>
            </div>
          ) : (
            <>
              <div className={`grid gap-4 ${
                viewMode === 'grid'
                  ? 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                  : 'grid-cols-1'
              }`}>
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn-secondary py-2 px-4 text-sm disabled:opacity-40"
                  >
                    Назад
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const p = page <= 3 ? i + 1 : page - 2 + i;
                    if (p < 1 || p > totalPages) return null;
                    return (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                          page === p ? 'bg-primary-600 text-white' : 'bg-dark-700 text-gray-400 hover:text-white hover:bg-dark-600'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="btn-secondary py-2 px-4 text-sm disabled:opacity-40"
                  >
                    Вперёд
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
