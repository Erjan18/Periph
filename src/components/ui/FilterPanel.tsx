import { useState, useEffect } from 'react';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Category, Brand, FilterState } from '../../lib/types';
import { supabase } from '../../lib/supabase';

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: Partial<FilterState>) => void;
  onReset: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export default function FilterPanel({ filters, onChange, onReset, mobileOpen, onMobileClose }: FilterPanelProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [priceRange, setPriceRange] = useState({ min: filters.minPrice, max: filters.maxPrice });
  const [sectionsOpen, setSectionsOpen] = useState({ categories: true, brands: true, price: true });

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => setCategories(data ?? []));
    supabase.from('brands').select('*').order('name').then(({ data }) => setBrands(data ?? []));
  }, []);

  useEffect(() => {
    setPriceRange({ min: filters.minPrice, max: filters.maxPrice });
  }, [filters.minPrice, filters.maxPrice]);

  const toggle = (key: keyof typeof sectionsOpen) =>
    setSectionsOpen(s => ({ ...s, [key]: !s[key] }));

  const hasActiveFilters = filters.category || filters.brand || filters.minPrice > 0 || filters.maxPrice < 100000;

  const panel = (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-primary-400" />
          <h2 className="font-semibold text-white">Фильтры</h2>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button onClick={onReset} className="text-xs text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1">
              <X className="w-3 h-3" /> Сбросить
            </button>
          )}
          <button className="md:hidden p-1 text-gray-400 hover:text-white" onClick={onMobileClose}>
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="border border-dark-700 rounded-lg overflow-hidden">
        <button
          onClick={() => toggle('categories')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-300 hover:bg-dark-700 transition-colors"
        >
          Категория
          {sectionsOpen.categories ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {sectionsOpen.categories && (
          <div className="px-3 pb-3 space-y-1">
            <button
              onClick={() => onChange({ category: '' })}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                !filters.category ? 'bg-primary-900/50 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-dark-700'
              }`}
            >
              Все категории
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => onChange({ category: cat.slug })}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  filters.category === cat.slug ? 'bg-primary-900/50 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Brands */}
      <div className="border border-dark-700 rounded-lg overflow-hidden">
        <button
          onClick={() => toggle('brands')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-300 hover:bg-dark-700 transition-colors"
        >
          Бренд
          {sectionsOpen.brands ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {sectionsOpen.brands && (
          <div className="px-3 pb-3 space-y-1 max-h-48 overflow-y-auto">
            <button
              onClick={() => onChange({ brand: '' })}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                !filters.brand ? 'bg-primary-900/50 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-dark-700'
              }`}
            >
              Все бренды
            </button>
            {brands.map(b => (
              <button
                key={b.id}
                onClick={() => onChange({ brand: b.slug })}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                  filters.brand === b.slug ? 'bg-primary-900/50 text-primary-400' : 'text-gray-400 hover:text-white hover:bg-dark-700'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Price */}
      <div className="border border-dark-700 rounded-lg overflow-hidden">
        <button
          onClick={() => toggle('price')}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-300 hover:bg-dark-700 transition-colors"
        >
          Цена (сом)
          {sectionsOpen.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {sectionsOpen.price && (
          <div className="px-4 pb-4">
            <div className="flex gap-2 mb-3">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">От</label>
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={e => setPriceRange(p => ({ ...p, min: +e.target.value }))}
                  onBlur={() => onChange({ minPrice: priceRange.min })}
                  className="input-field py-1.5 text-sm"
                  min={0}
                  placeholder="0"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">До</label>
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={e => setPriceRange(p => ({ ...p, max: +e.target.value }))}
                  onBlur={() => onChange({ maxPrice: priceRange.max })}
                  className="input-field py-1.5 text-sm"
                  min={0}
                  placeholder="100000"
                />
              </div>
            </div>
            <button
              onClick={() => onChange({ minPrice: priceRange.min, maxPrice: priceRange.max })}
              className="w-full py-1.5 bg-primary-700 hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Применить
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block w-64 flex-shrink-0">{panel}</div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={onMobileClose} />
          <div className="relative w-72 bg-dark-900 border-r border-dark-700 h-full overflow-y-auto p-4 animate-slide-right">
            {panel}
          </div>
        </div>
      )}
    </>
  );
}
