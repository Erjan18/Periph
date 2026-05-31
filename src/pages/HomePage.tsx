import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Truck, Headphones, Keyboard, Monitor, MousePointer, Camera, Speaker, Package, Square } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Category } from '../lib/types';
import ProductCard from '../components/ui/ProductCard';
import Loader from '../components/ui/Loader';

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  keyboards: Keyboard,
  mice: MousePointer,
  monitors: Monitor,
  headphones: Headphones,
  webcams: Camera,
  speakers: Speaker,
  mousepads: Square,
  accessories: Package,
};

const features = [
  { icon: Zap, title: 'Быстрая доставка', desc: 'По Бишкеку за 1-2 дня' },
  { icon: Shield, title: 'Гарантия качества', desc: '100% оригинальные товары' },
  { icon: Truck, title: 'Самовывоз', desc: 'Из магазина в центре города' },
  { icon: Headphones, title: 'Поддержка 24/7', desc: 'Всегда на связи' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase
        .from('products')
        .select('*, categories(*), brands(*)')
        .eq('featured', true)
        .eq('active', true)
        .limit(8),
      supabase.from('categories').select('*').order('name'),
    ]).then(([{ data: prods }, { data: cats }]) => {
      setFeatured(prods ?? []);
      setCategories(cats ?? []);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden min-h-[80vh] flex items-center bg-gradient-hero hero-pattern">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-900/50 border border-primary-700/50 rounded-full text-primary-300 text-sm font-medium mb-6 animate-fade-in">
              <Zap className="w-3.5 h-3.5" />
              Лучшие предложения сезона
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6 animate-fade-in animate-delay-100">
              Топовая <span className="text-gradient">периферия</span> для геймеров и профессионалов
            </h1>
            <p className="text-gray-400 text-lg mb-8 leading-relaxed animate-fade-in animate-delay-200">
              Клавиатуры, мыши, мониторы, наушники и всё для вашего рабочего места. Только оригинальные товары с гарантией.
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-in animate-delay-300">
              <Link
                to="/catalog"
                className="btn-primary flex items-center gap-2 text-base px-6 py-3 shadow-[0_0_20px_rgba(124,58,237,0.4)]"
              >
                Перейти в каталог <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/catalog?featured=true" className="btn-secondary flex items-center gap-2 text-base px-6 py-3">
                Хиты продаж
              </Link>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8 mt-12 animate-fade-in animate-delay-300">
              {[
                { value: '500+', label: 'Товаров' },
                { value: '50+', label: 'Брендов' },
                { value: '10K+', label: 'Клиентов' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-2xl font-bold text-gradient">{s.value}</p>
                  <p className="text-gray-500 text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 border-y border-dark-700 bg-dark-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-900/50 border border-primary-700/50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-5 h-5 text-primary-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{f.title}</p>
                  <p className="text-gray-500 text-xs">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="section-title">Категории</h2>
          <Link to="/catalog" className="text-primary-400 hover:text-primary-300 text-sm font-medium flex items-center gap-1 transition-colors">
            Все <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map(cat => {
            const Icon = categoryIcons[cat.slug] ?? Package;
            return (
              <Link
                key={cat.id}
                to={`/catalog?category=${cat.slug}`}
                className="card p-4 flex flex-col items-center gap-2 text-center hover:border-primary-700/60 hover:shadow-[0_0_15px_rgba(124,58,237,0.2)] transition-all duration-300 group"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-primary-900 to-accent-900/50 border border-primary-800/50 rounded-lg flex items-center justify-center group-hover:border-primary-600 transition-colors">
                  <Icon className="w-5 h-5 text-primary-400" />
                </div>
                <span className="text-xs text-gray-400 group-hover:text-white font-medium transition-colors leading-tight">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-8 pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">Хиты продаж</h2>
            <p className="text-gray-500 text-sm mt-1">Самые популярные товары нашего магазина</p>
          </div>
          <Link to="/catalog?featured=true" className="text-primary-400 hover:text-primary-300 text-sm font-medium flex items-center gap-1 transition-colors">
            Все хиты <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        {loading ? (
          <Loader className="py-20" text="Загрузка товаров..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-900/80 via-dark-800 to-accent-900/50 border border-primary-700/40 p-8 md:p-12">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-500/10 rounded-full blur-3xl" />
          </div>
          <div className="relative max-w-lg">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              Собери свой идеальный сетап
            </h2>
            <p className="text-gray-400 mb-6">
              Весь необходимый комплект для геймера или профессионала в одном месте. Скидки при покупке комплекта.
            </p>
            <Link to="/catalog" className="btn-accent inline-flex items-center gap-2">
              Начать сборку <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
