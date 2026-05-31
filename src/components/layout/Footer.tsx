import { Link } from 'react-router-dom';
import { Cpu, Mail, Phone, MapPin, Github, Twitter } from 'lucide-react';

const categories = [
  { name: 'Клавиатуры', slug: 'keyboards' },
  { name: 'Мыши', slug: 'mice' },
  { name: 'Мониторы', slug: 'monitors' },
  { name: 'Наушники', slug: 'headphones' },
  { name: 'Веб-камеры', slug: 'webcams' },
  { name: 'Колонки', slug: 'speakers' },
];

export default function Footer() {
  return (
    <footer className="bg-dark-900 border-t border-dark-700 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-accent-500 rounded-lg flex items-center justify-center">
                <Cpu className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg">
                <span className="text-gradient">Periph</span>
                <span className="text-white">Zone</span>
              </span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed mb-4">
              Лучший магазин периферийных устройств в Кыргызстане. Только оригинальные товары.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 text-gray-400 hover:text-white transition-all">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-dark-700 hover:bg-dark-600 text-gray-400 hover:text-white transition-all">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">Категории</h3>
            <ul className="space-y-2">
              {categories.map(cat => (
                <li key={cat.slug}>
                  <Link
                    to={`/catalog?category=${cat.slug}`}
                    className="text-gray-500 hover:text-primary-400 text-sm transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Pages */}
          <div>
            <h3 className="text-white font-semibold mb-4">Магазин</h3>
            <ul className="space-y-2">
              {[
                { to: '/catalog', label: 'Каталог товаров' },
                { to: '/cart', label: 'Корзина' },
                { to: '/favorites', label: 'Избранное' },
                { to: '/profile', label: 'Личный кабинет' },
                { to: '/profile/orders', label: 'Мои заказы' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-primary-400 text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div>
            <h3 className="text-white font-semibold mb-4">Контакты</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-gray-500 text-sm">
                <MapPin className="w-4 h-4 text-primary-500 flex-shrink-0" />
                г. Бишкек, ул. Чуй 123
              </li>
              <li className="flex items-center gap-2 text-gray-500 text-sm">
                <Phone className="w-4 h-4 text-primary-500 flex-shrink-0" />
                +996 (700) 000-000
              </li>
              <li className="flex items-center gap-2 text-gray-500 text-sm">
                <Mail className="w-4 h-4 text-primary-500 flex-shrink-0" />
                info@periphzone.kg
              </li>
            </ul>
            <div className="mt-4 p-3 bg-dark-800 rounded-lg border border-dark-700">
              <p className="text-xs text-gray-500">Режим работы:</p>
              <p className="text-sm text-gray-300 font-medium">Пн-Вс: 9:00 — 20:00</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-dark-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-sm">© 2024 PeriphZone. Все права защищены.</p>
          <p className="text-gray-600 text-sm">Все цены указаны в сомах (KGS)</p>
        </div>
      </div>
    </footer>
  );
}
