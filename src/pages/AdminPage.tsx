import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingBag, Users, TrendingUp,
  Plus, Edit, Trash2, Eye, X, Check, Search,
  Upload, Settings, ArrowUpRight, RefreshCw, Tag, Star
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Product, Order, Category, Brand } from '../lib/types';
import { formatPrice, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/ui/Loader';
import Alert from '../components/ui/Alert';
import Toast from '../components/ui/Toast';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'categories' | 'brands';

interface Stats {
  total_products: number;
  active_products: number;
  total_orders: number;
  pending_orders: number;
  total_revenue: number;
  total_users: number;
}

interface ProductForm {
  name: string;
  slug: string;
  description: string;
  price: string;
  original_price: string;
  category_id: string;
  brand_id: string;
  stock: string;
  images: string;
  featured: boolean;
  active: boolean;
  specs: string;
  rating: string;
}

const EMPTY_PRODUCT: ProductForm = {
  name: '', slug: '', description: '', price: '', original_price: '',
  category_id: '', brand_id: '', stock: '0', images: '',
  featured: false, active: true, specs: '', rating: '0',
};

export default function AdminPage() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<AdminTab>('dashboard');

  // Data state
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Product modal
  const [productModal, setProductModal] = useState<'add' | 'edit' | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductForm>(EMPTY_PRODUCT);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);

  // Category/Brand modal
  const [catModal, setCatModal] = useState<'add' | 'edit' | null>(null);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({ name: '', slug: '', description: '' });

  const [brandModal, setBrandModal] = useState<'add' | 'edit' | null>(null);
  const [editBrand, setEditBrand] = useState<Brand | null>(null);
  const [brandForm, setBrandForm] = useState({ name: '', slug: '' });

  // Auth guard
  useEffect(() => {
    if (!authLoading && user && profile && profile.role !== 'admin') {
      navigate('/');
    }
  }, [authLoading, user, profile, navigate]);

  const loadMeta = useCallback(async () => {
    const [{ data: cats, error: catErr }, { data: brs, error: brErr }] = await Promise.all([
      supabase.from('categories').select('*').order('name'),
      supabase.from('brands').select('*').order('name'),
    ]);
    if (!catErr) setCategories(cats ?? []);
    if (!brErr) setBrands(brs ?? []);
  }, []);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    const { data, error } = await supabase.rpc('get_admin_stats');
    if (!error && data) {
      setStats(data as Stats);
    }
    setStatsLoading(false);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(*), brands(*)')
      .order('created_at', { ascending: false });
    if (!error) setProducts(data ?? []);
    setLoading(false);
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });
    if (!error) setOrders(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (profile?.role !== 'admin') return;
    loadMeta();
  }, [profile, loadMeta]);

  useEffect(() => {
    if (profile?.role !== 'admin') return;
    if (tab === 'dashboard') loadStats();
    if (tab === 'products') loadProducts();
    if (tab === 'orders') loadOrders();
  }, [tab, profile, loadStats, loadProducts, loadOrders]);

  // ============ PRODUCTS ============
  const openAddProduct = () => {
    setProductForm(EMPTY_PRODUCT);
    setEditProduct(null);
    setFormError('');
    setProductModal('add');
  };

  const openEditProduct = (p: Product) => {
    setEditProduct(p);
    setProductForm({
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: String(p.price),
      original_price: p.original_price ? String(p.original_price) : '',
      category_id: p.category_id ?? '',
      brand_id: p.brand_id ?? '',
      stock: String(p.stock),
      images: (p.images ?? []).join('\n'),
      featured: p.featured,
      active: p.active,
      rating: String(p.rating),
      specs: Object.entries(p.specs ?? {}).map(([k, v]) => `${k}: ${v}`).join('\n'),
    });
    setFormError('');
    setProductModal('edit');
  };

  const parseSpecs = (text: string): Record<string, string> =>
    Object.fromEntries(
      text.split('\n')
        .map(l => l.split(':').map(s => s.trim()))
        .filter(([k, v]) => k && v)
    );

  const genSlug = (name: string) =>
    name.toLowerCase()
      .replace(/[а-яё]/gi, c => ({ а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ё:'yo' } as Record<string,string>)[c.toLowerCase()] ?? c)
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

  const handleSaveProduct = async () => {
    if (!productForm.name.trim()) { setFormError('Введите название товара'); return; }
    if (!productForm.price || isNaN(parseFloat(productForm.price))) { setFormError('Введите корректную цену'); return; }
    setSaving(true);
    setFormError('');

    const slug = productForm.slug.trim() || genSlug(productForm.name);
    const payload = {
      name: productForm.name.trim(),
      slug,
      description: productForm.description.trim(),
      price: parseFloat(productForm.price),
      original_price: productForm.original_price ? parseFloat(productForm.original_price) : null,
      category_id: productForm.category_id || null,
      brand_id: productForm.brand_id || null,
      stock: parseInt(productForm.stock) || 0,
      images: productForm.images.split('\n').map(s => s.trim()).filter(Boolean),
      featured: productForm.featured,
      active: productForm.active,
      rating: parseFloat(productForm.rating) || 0,
      specs: parseSpecs(productForm.specs),
      updated_at: new Date().toISOString(),
    };

    let err;
    if (productModal === 'edit' && editProduct) {
      ({ error: err } = await supabase.from('products').update(payload).eq('id', editProduct.id));
    } else {
      ({ error: err } = await supabase.from('products').insert(payload));
    }

    if (err) {
      setFormError(
        err.message.includes('duplicate') || err.message.includes('unique')
          ? `Товар со slug "${slug}" уже существует. Измените название или slug.`
          : err.message
      );
    } else {
      setProductModal(null);
      setToast({ msg: productModal === 'edit' ? 'Товар обновлён' : 'Товар добавлен', type: 'success' });
      await loadProducts();
      if (tab === 'dashboard') await loadStats();
    }
    setSaving(false);
  };

  const handleDeleteProduct = async () => {
    if (!deleteConfirm) return;
    const { error } = await supabase
      .from('products')
      .update({ active: false, updated_at: new Date().toISOString() })
      .eq('id', deleteConfirm.id);
    setDeleteConfirm(null);
    if (error) {
      setToast({ msg: 'Ошибка при удалении', type: 'error' });
    } else {
      setToast({ msg: 'Товар деактивирован', type: 'success' });
      await loadProducts();
    }
  };

  const handleToggleActive = async (p: Product) => {
    await supabase.from('products').update({ active: !p.active }).eq('id', p.id);
    await loadProducts();
    setToast({ msg: p.active ? 'Товар скрыт' : 'Товар активирован', type: 'success' });
  };

  // ============ ORDERS ============
  const handleOrderStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId);
    if (!error) {
      await loadOrders();
      setToast({ msg: 'Статус обновлён', type: 'success' });
    }
  };

  // ============ CATEGORIES ============
  const handleSaveCategory = async () => {
    if (!catForm.name.trim()) return;
    const slug = catForm.slug || genSlug(catForm.name);
    const payload = { name: catForm.name.trim(), slug, description: catForm.description.trim() };
    let err;
    if (catModal === 'edit' && editCat) {
      ({ error: err } = await supabase.from('categories').update(payload).eq('id', editCat.id));
    } else {
      ({ error: err } = await supabase.from('categories').insert(payload));
    }
    if (!err) {
      setCatModal(null);
      await loadMeta();
      setToast({ msg: catModal === 'edit' ? 'Категория обновлена' : 'Категория добавлена', type: 'success' });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    await supabase.from('categories').delete().eq('id', id);
    await loadMeta();
    setToast({ msg: 'Категория удалена', type: 'success' });
  };

  // ============ BRANDS ============
  const handleSaveBrand = async () => {
    if (!brandForm.name.trim()) return;
    const slug = brandForm.slug || genSlug(brandForm.name);
    const payload = { name: brandForm.name.trim(), slug };
    let err;
    if (brandModal === 'edit' && editBrand) {
      ({ error: err } = await supabase.from('brands').update(payload).eq('id', editBrand.id));
    } else {
      ({ error: err } = await supabase.from('brands').insert(payload));
    }
    if (!err) {
      setBrandModal(null);
      await loadMeta();
      setToast({ msg: brandModal === 'edit' ? 'Бренд обновлён' : 'Бренд добавлен', type: 'success' });
    }
  };

  const handleDeleteBrand = async (id: string) => {
    await supabase.from('brands').delete().eq('id', id);
    await loadMeta();
    setToast({ msg: 'Бренд удалён', type: 'success' });
  };

  // ============ GUARDS ============
  if (authLoading) return <Loader className="min-h-screen" text="Загрузка..." />;
  if (!user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-white text-xl font-bold mb-4">Требуется авторизация</p>
        <Link to="/login" className="btn-primary">Войти</Link>
      </div>
    </div>
  );
  if (profile && profile.role !== 'admin') return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-white text-xl font-bold mb-2">Доступ запрещён</p>
        <p className="text-gray-400 mb-4">У вас нет прав администратора</p>
        <Link to="/" className="btn-secondary">На главную</Link>
      </div>
    </div>
  );

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchQ.toLowerCase()) ||
    p.brands?.name?.toLowerCase().includes(searchQ.toLowerCase()) ||
    p.categories?.name?.toLowerCase().includes(searchQ.toLowerCase())
  );

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{className?: string}> }[] = [
    { id: 'dashboard', label: 'Обзор', icon: LayoutDashboard },
    { id: 'products', label: 'Товары', icon: Package },
    { id: 'orders', label: 'Заказы', icon: ShoppingBag },
    { id: 'categories', label: 'Категории', icon: Tag },
    { id: 'brands', label: 'Бренды', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-dark-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-accent-600 to-primary-600 rounded-xl flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Панель администратора</h1>
              <p className="text-gray-500 text-xs">{user.email}</p>
            </div>
          </div>
          <Link to="/" className="btn-secondary py-2 px-4 text-sm flex items-center gap-1.5">
            <ArrowUpRight className="w-3.5 h-3.5" /> Сайт
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-dark-800 border border-dark-700 rounded-xl p-1 mb-6 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                tab === t.id
                  ? 'bg-primary-700 text-white shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-dark-700'
              }`}
            >
              <t.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* ===== DASHBOARD ===== */}
        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Статистика магазина</h2>
              <button onClick={loadStats} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all" title="Обновить">
                <RefreshCw className={`w-4 h-4 ${statsLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {statsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="card p-5 animate-pulse">
                    <div className="h-4 bg-dark-700 rounded w-24 mb-3" />
                    <div className="h-7 bg-dark-700 rounded w-16" />
                  </div>
                ))}
              </div>
            ) : stats ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: 'Всего товаров', value: stats.total_products, sub: `${stats.active_products} активных`, icon: Package, color: 'text-primary-400', bg: 'border-primary-800/50' },
                  { label: 'Всего заказов', value: stats.total_orders, sub: `${stats.pending_orders} ожидают`, icon: ShoppingBag, color: 'text-accent-400', bg: 'border-accent-800/50' },
                  { label: 'Выручка', value: formatPrice(stats.total_revenue), sub: 'все заказы', icon: TrendingUp, color: 'text-green-400', bg: 'border-green-800/50' },
                  { label: 'Пользователи', value: stats.total_users, sub: 'зарегистрировано', icon: Users, color: 'text-yellow-400', bg: 'border-yellow-800/50' },
                  { label: 'Ожидают', value: stats.pending_orders, sub: 'новых заказов', icon: ShoppingBag, color: 'text-orange-400', bg: 'border-orange-800/50' },
                  { label: 'Категории', value: categories.length, sub: `+ ${brands.length} брендов`, icon: Tag, color: 'text-pink-400', bg: 'border-pink-800/50' },
                ].map(s => (
                  <div key={s.label} className={`card border p-5 hover:bg-dark-700/50 transition-colors ${s.bg}`}>
                    <div className="flex items-start justify-between mb-3">
                      <p className="text-gray-400 text-sm">{s.label}</p>
                      <s.icon className={`w-5 h-5 ${s.color} flex-shrink-0`} />
                    </div>
                    <p className={`text-2xl font-bold ${s.color} mb-0.5`}>{String(s.value)}</p>
                    <p className="text-gray-600 text-xs">{s.sub}</p>
                  </div>
                ))}
              </div>
            ) : (
              <Alert type="error" message="Не удалось загрузить статистику. Убедитесь, что вы вошли как администратор." />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="card p-5">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary-400" /> Быстрые действия
                </h3>
                <div className="space-y-2">
                  <button onClick={() => { setTab('products'); openAddProduct(); }} className="w-full flex items-center gap-3 p-3 bg-dark-700 hover:bg-dark-600 rounded-lg transition-all text-left group">
                    <Plus className="w-4 h-4 text-primary-400" />
                    <span className="text-gray-300 text-sm group-hover:text-white">Добавить новый товар</span>
                  </button>
                  <button onClick={() => { setTab('orders'); }} className="w-full flex items-center gap-3 p-3 bg-dark-700 hover:bg-dark-600 rounded-lg transition-all text-left group">
                    <ShoppingBag className="w-4 h-4 text-accent-400" />
                    <span className="text-gray-300 text-sm group-hover:text-white">Управление заказами</span>
                    {stats && stats.pending_orders > 0 && (
                      <span className="ml-auto badge-warning text-xs">{stats.pending_orders}</span>
                    )}
                  </button>
                  <button onClick={() => { setTab('categories'); }} className="w-full flex items-center gap-3 p-3 bg-dark-700 hover:bg-dark-600 rounded-lg transition-all text-left group">
                    <Tag className="w-4 h-4 text-green-400" />
                    <span className="text-gray-300 text-sm group-hover:text-white">Управление категориями</span>
                  </button>
                  <button onClick={() => { setTab('brands'); }} className="w-full flex items-center gap-3 p-3 bg-dark-700 hover:bg-dark-600 rounded-lg transition-all text-left group">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-gray-300 text-sm group-hover:text-white">Управление брендами</span>
                  </button>
                </div>
              </div>
              <div className="card p-5">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-accent-400" /> Последние заказы
                </h3>
                {orders.slice(0, 5).length === 0 ? (
                  <p className="text-gray-500 text-sm">Нет заказов</p>
                ) : (
                  <div className="space-y-2">
                    {orders.slice(0, 5).map(o => (
                      <div key={o.id} className="flex items-center justify-between py-2 border-b border-dark-700 last:border-0">
                        <div>
                          <p className="text-gray-300 text-sm font-mono">#{o.id.slice(0, 8).toUpperCase()}</p>
                          <p className="text-gray-500 text-xs">{new Date(o.created_at).toLocaleDateString('ru-RU')}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white text-sm font-semibold">{formatPrice(o.total)}</p>
                          <span className={`badge text-xs ${ORDER_STATUS_COLORS[o.status]}`}>{ORDER_STATUS_LABELS[o.status]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===== PRODUCTS ===== */}
        {tab === 'products' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
                  placeholder="Поиск товаров..."
                  className="input-field pl-9 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <button onClick={loadProducts} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all">
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
                <button onClick={openAddProduct} className="btn-primary flex items-center gap-2 py-2 text-sm">
                  <Plus className="w-4 h-4" /> Добавить товар
                </button>
              </div>
            </div>

            {loading ? (
              <Loader className="py-16" text="Загрузка товаров..." />
            ) : (
              <div className="card overflow-hidden">
                <div className="px-4 py-3 border-b border-dark-700 flex items-center justify-between">
                  <p className="text-gray-400 text-sm">{filteredProducts.length} товаров</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-dark-700 bg-dark-800/50">
                        <th className="text-left px-4 py-3 text-gray-400 font-medium w-12">#</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Товар</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium hidden lg:table-cell">Категория</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium hidden md:table-cell">Бренд</th>
                        <th className="text-right px-4 py-3 text-gray-400 font-medium">Цена</th>
                        <th className="text-center px-4 py-3 text-gray-400 font-medium hidden sm:table-cell">Склад</th>
                        <th className="text-center px-4 py-3 text-gray-400 font-medium">Статус</th>
                        <th className="text-right px-4 py-3 text-gray-400 font-medium">Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((p, idx) => (
                        <tr key={p.id} className="border-b border-dark-800 hover:bg-dark-800/40 transition-colors">
                          <td className="px-4 py-3 text-gray-600 text-xs">{idx + 1}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {p.images?.[0] ? (
                                <img src={p.images[0]} alt="" className="w-9 h-9 object-cover rounded-lg bg-dark-700 flex-shrink-0" />
                              ) : (
                                <div className="w-9 h-9 bg-dark-700 rounded-lg flex items-center justify-center flex-shrink-0">
                                  <Package className="w-4 h-4 text-dark-500" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-gray-200 font-medium truncate max-w-[180px]">{p.name}</p>
                                {p.featured && (
                                  <span className="text-xs text-accent-400 font-medium">Хит</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">{p.categories?.name ?? '—'}</td>
                          <td className="px-4 py-3 text-gray-400 text-xs hidden md:table-cell">{p.brands?.name ?? '—'}</td>
                          <td className="px-4 py-3 text-right">
                            <p className="text-white font-semibold whitespace-nowrap">{formatPrice(p.price)}</p>
                            {p.original_price && (
                              <p className="text-gray-500 text-xs line-through">{formatPrice(p.original_price)}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-center hidden sm:table-cell">
                            <span className={`text-sm font-medium ${p.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {p.stock > 0 ? p.stock : '0'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleToggleActive(p)}
                              className={`badge text-xs cursor-pointer hover:opacity-80 transition-opacity ${p.active ? 'badge-success' : 'badge-error'}`}
                            >
                              {p.active ? 'Активен' : 'Скрыт'}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1">
                              <Link
                                to={`/product/${p.slug}`}
                                target="_blank"
                                className="p-1.5 text-gray-500 hover:text-white hover:bg-dark-700 rounded-lg transition-all"
                                title="Просмотр"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => openEditProduct(p)}
                                className="p-1.5 text-gray-500 hover:text-accent-400 hover:bg-dark-700 rounded-lg transition-all"
                                title="Редактировать"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirm({ id: p.id, name: p.name })}
                                className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"
                                title="Деактивировать"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredProducts.length === 0 && (
                    <div className="py-16 text-center text-gray-500">
                      {searchQ ? `Товары по запросу "${searchQ}" не найдены` : 'Нет товаров'}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== ORDERS ===== */}
        {tab === 'orders' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Управление заказами</h2>
              <button onClick={loadOrders} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {loading ? (
              <Loader className="py-16" text="Загрузка заказов..." />
            ) : (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-dark-700 bg-dark-800/50">
                        <th className="text-left px-4 py-3 text-gray-400 font-medium">Заказ</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium hidden md:table-cell">Клиент</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium hidden sm:table-cell">Адрес</th>
                        <th className="text-right px-4 py-3 text-gray-400 font-medium">Сумма</th>
                        <th className="text-center px-4 py-3 text-gray-400 font-medium">Статус</th>
                        <th className="text-left px-4 py-3 text-gray-400 font-medium hidden lg:table-cell">Дата</th>
                        <th className="text-right px-4 py-3 text-gray-400 font-medium">Изменить статус</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(order => {
                        const addr = order.delivery_address as Record<string, string>;
                        return (
                          <tr key={order.id} className="border-b border-dark-800 hover:bg-dark-800/40 transition-colors">
                            <td className="px-4 py-3">
                              <p className="text-white font-mono text-sm font-semibold">#{order.id.slice(0, 8).toUpperCase()}</p>
                              <p className="text-gray-500 text-xs">{order.order_items?.length ?? 0} поз.</p>
                            </td>
                            <td className="px-4 py-3 hidden md:table-cell">
                              <p className="text-gray-300 text-sm">{addr?.full_name ?? '—'}</p>
                              <p className="text-gray-500 text-xs">{addr?.phone ?? ''}</p>
                            </td>
                            <td className="px-4 py-3 hidden sm:table-cell">
                              <p className="text-gray-400 text-xs">{addr?.city ?? ''}</p>
                              <p className="text-gray-500 text-xs truncate max-w-[120px]">{addr?.address ?? ''}</p>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <p className="text-white font-bold">{formatPrice(order.total)}</p>
                              <p className="text-gray-500 text-xs">{order.payment_method}</p>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`badge text-xs ${ORDER_STATUS_COLORS[order.status]}`}>
                                {ORDER_STATUS_LABELS[order.status]}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                              {new Date(order.created_at).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                              <br />
                              {new Date(order.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end">
                                <select
                                  value={order.status}
                                  onChange={e => handleOrderStatus(order.id, e.target.value)}
                                  className="bg-dark-700 border border-dark-600 text-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-primary-500 cursor-pointer hover:border-dark-500 transition-colors"
                                >
                                  {Object.entries(ORDER_STATUS_LABELS).map(([v, l]) => (
                                    <option key={v} value={v}>{l}</option>
                                  ))}
                                </select>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {orders.length === 0 && (
                    <div className="py-16 text-center text-gray-500">Заказов пока нет</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== CATEGORIES ===== */}
        {tab === 'categories' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Категории товаров</h2>
              <button
                onClick={() => { setCatForm({ name: '', slug: '', description: '' }); setEditCat(null); setCatModal('add'); }}
                className="btn-primary flex items-center gap-2 py-2 text-sm"
              >
                <Plus className="w-4 h-4" /> Добавить
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map(cat => (
                <div key={cat.id} className="card p-4 flex items-center justify-between hover:border-dark-600 transition-colors">
                  <div>
                    <p className="text-white font-medium">{cat.name}</p>
                    <p className="text-gray-500 text-xs font-mono">{cat.slug}</p>
                    {cat.description && <p className="text-gray-400 text-xs mt-1">{cat.description}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => { setEditCat(cat); setCatForm({ name: cat.name, slug: cat.slug, description: cat.description }); setCatModal('edit'); }}
                      className="p-1.5 text-gray-500 hover:text-accent-400 hover:bg-dark-700 rounded-lg transition-all"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== BRANDS ===== */}
        {tab === 'brands' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">Бренды</h2>
              <button
                onClick={() => { setBrandForm({ name: '', slug: '' }); setEditBrand(null); setBrandModal('add'); }}
                className="btn-primary flex items-center gap-2 py-2 text-sm"
              >
                <Plus className="w-4 h-4" /> Добавить
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {brands.map(brand => (
                <div key={brand.id} className="card p-4 flex items-center justify-between hover:border-dark-600 transition-colors">
                  <div>
                    <p className="text-white font-medium">{brand.name}</p>
                    <p className="text-gray-500 text-xs font-mono">{brand.slug}</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => { setEditBrand(brand); setBrandForm({ name: brand.name, slug: brand.slug }); setBrandModal('edit'); }}
                      className="p-1.5 text-gray-500 hover:text-accent-400 hover:bg-dark-700 rounded-lg transition-all"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBrand(brand.id)}
                      className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ===== PRODUCT MODAL ===== */}
      {productModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl bg-dark-800 border border-dark-600 rounded-2xl shadow-2xl my-6 animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-dark-700">
              <h2 className="text-base font-semibold text-white">
                {productModal === 'add' ? 'Добавить товар' : `Редактировать: ${editProduct?.name}`}
              </h2>
              <button onClick={() => setProductModal(null)} className="p-1.5 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 overflow-y-auto max-h-[75vh]">
              {formError && <Alert type="error" message={formError} onClose={() => setFormError('')} />}

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">Название *</label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={e => setProductForm(f => ({ ...f, name: e.target.value }))}
                    className="input-field py-2 text-sm"
                    placeholder="Razer DeathAdder V2"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs text-gray-400 mb-1">
                    Slug (URL, необязательно — заполнится автоматически)
                  </label>
                  <input
                    type="text"
                    value={productForm.slug}
                    onChange={e => setProductForm(f => ({ ...f, slug: e.target.value }))}
                    className="input-field py-2 text-sm font-mono"
                    placeholder="razer-deathadder-v2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Цена (сом) *</label>
                  <input
                    type="number"
                    value={productForm.price}
                    onChange={e => setProductForm(f => ({ ...f, price: e.target.value }))}
                    className="input-field py-2 text-sm"
                    placeholder="4200"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Старая цена (скидка)</label>
                  <input
                    type="number"
                    value={productForm.original_price}
                    onChange={e => setProductForm(f => ({ ...f, original_price: e.target.value }))}
                    className="input-field py-2 text-sm"
                    placeholder="5000"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Категория</label>
                  <select
                    value={productForm.category_id}
                    onChange={e => setProductForm(f => ({ ...f, category_id: e.target.value }))}
                    className="input-field py-2 text-sm"
                  >
                    <option value="">— Категория —</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Бренд</label>
                  <select
                    value={productForm.brand_id}
                    onChange={e => setProductForm(f => ({ ...f, brand_id: e.target.value }))}
                    className="input-field py-2 text-sm"
                  >
                    <option value="">— Бренд —</option>
                    {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Кол-во на складе</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={e => setProductForm(f => ({ ...f, stock: e.target.value }))}
                    className="input-field py-2 text-sm"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Рейтинг (0–5)</label>
                  <input
                    type="number"
                    value={productForm.rating}
                    onChange={e => setProductForm(f => ({ ...f, rating: e.target.value }))}
                    className="input-field py-2 text-sm"
                    min="0" max="5" step="0.1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">Описание</label>
                <textarea
                  value={productForm.description}
                  onChange={e => setProductForm(f => ({ ...f, description: e.target.value }))}
                  className="input-field py-2 text-sm h-20 resize-none"
                  placeholder="Описание товара..."
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1 flex items-center gap-1">
                  <Upload className="w-3 h-3" /> Ссылки на изображения (по одной на строку)
                </label>
                <textarea
                  value={productForm.images}
                  onChange={e => setProductForm(f => ({ ...f, images: e.target.value }))}
                  className="input-field py-2 text-xs h-16 resize-none font-mono"
                  placeholder="https://images.pexels.com/photos/..."
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Характеристики (Ключ: Значение, по одной на строку)
                </label>
                <textarea
                  value={productForm.specs}
                  onChange={e => setProductForm(f => ({ ...f, specs: e.target.value }))}
                  className="input-field py-2 text-xs h-24 resize-none font-mono"
                  placeholder={"Вес: 82г\nСенсор: Focus+ 20K\nDPI: 100-20000"}
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={e => setProductForm(f => ({ ...f, featured: e.target.checked }))}
                    className="w-4 h-4 accent-primary-600"
                  />
                  <span className="text-sm text-gray-300">Хит продаж</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.active}
                    onChange={e => setProductForm(f => ({ ...f, active: e.target.checked }))}
                    className="w-4 h-4 accent-primary-600"
                  />
                  <span className="text-sm text-gray-300">Активен (видим в каталоге)</span>
                </label>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 p-5 border-t border-dark-700">
              <button onClick={() => setProductModal(null)} className="btn-secondary py-2 px-4 text-sm">
                Отмена
              </button>
              <button
                onClick={handleSaveProduct}
                disabled={saving}
                className="btn-primary py-2 px-5 text-sm flex items-center gap-2"
              >
                {saving ? (
                  <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Сохранение...</>
                ) : (
                  <><Check className="w-3.5 h-3.5" /> {productModal === 'edit' ? 'Сохранить' : 'Добавить'}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== CATEGORY MODAL ===== */}
      {catModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-dark-800 border border-dark-600 rounded-2xl shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-dark-700">
              <h2 className="text-base font-semibold text-white">
                {catModal === 'add' ? 'Добавить категорию' : 'Редактировать категорию'}
              </h2>
              <button onClick={() => setCatModal(null)} className="p-1.5 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Название *</label>
                <input type="text" value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} className="input-field py-2 text-sm" placeholder="Клавиатуры" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Slug</label>
                <input type="text" value={catForm.slug} onChange={e => setCatForm(f => ({ ...f, slug: e.target.value }))} className="input-field py-2 text-sm font-mono" placeholder="keyboards" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Описание</label>
                <input type="text" value={catForm.description} onChange={e => setCatForm(f => ({ ...f, description: e.target.value }))} className="input-field py-2 text-sm" placeholder="Механические и мембранные клавиатуры" />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-dark-700">
              <button onClick={() => setCatModal(null)} className="btn-secondary flex-1 py-2 text-sm">Отмена</button>
              <button onClick={handleSaveCategory} className="btn-primary flex-1 py-2 text-sm">Сохранить</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== BRAND MODAL ===== */}
      {brandModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-dark-800 border border-dark-600 rounded-2xl shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-dark-700">
              <h2 className="text-base font-semibold text-white">
                {brandModal === 'add' ? 'Добавить бренд' : 'Редактировать бренд'}
              </h2>
              <button onClick={() => setBrandModal(null)} className="p-1.5 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg transition-all">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Название *</label>
                <input type="text" value={brandForm.name} onChange={e => setBrandForm(f => ({ ...f, name: e.target.value }))} className="input-field py-2 text-sm" placeholder="Logitech" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Slug</label>
                <input type="text" value={brandForm.slug} onChange={e => setBrandForm(f => ({ ...f, slug: e.target.value }))} className="input-field py-2 text-sm font-mono" placeholder="logitech" />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-dark-700">
              <button onClick={() => setBrandModal(null)} className="btn-secondary flex-1 py-2 text-sm">Отмена</button>
              <button onClick={handleSaveBrand} className="btn-primary flex-1 py-2 text-sm">Сохранить</button>
            </div>
          </div>
        </div>
      )}

      {/* ===== DELETE CONFIRM ===== */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-dark-800 border border-dark-600 rounded-2xl p-6 shadow-2xl animate-fade-in">
            <h3 className="text-lg font-semibold text-white mb-2">Деактивировать товар?</h3>
            <p className="text-gray-400 text-sm mb-1">
              Товар <span className="text-white font-medium">"{deleteConfirm.name}"</span> будет скрыт из каталога.
            </p>
            <p className="text-gray-500 text-xs mb-6">Данные сохранятся. Вы сможете активировать товар снова.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1 py-2.5 text-sm">
                Отмена
              </button>
              <button
                onClick={handleDeleteProduct}
                className="flex-1 py-2.5 bg-red-700 hover:bg-red-600 text-white font-semibold rounded-lg transition-all text-sm active:scale-95"
              >
                Деактивировать
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
