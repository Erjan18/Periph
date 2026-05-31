export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  city: string;
  avatar_url: string;
  role: 'user' | 'admin';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  created_at: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  original_price: number | null;
  category_id: string | null;
  brand_id: string | null;
  stock: number;
  images: string[];
  specs: Record<string, string>;
  featured: boolean;
  active: boolean;
  rating: number;
  reviews_count: number;
  created_at: string;
  updated_at: string;
  categories?: Category;
  brands?: Brand;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
  products?: Product;
}

export interface Favorite {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  products?: Product;
}

export interface Order {
  id: string;
  user_id: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  total: number;
  delivery_address: {
    full_name: string;
    phone: string;
    city: string;
    address: string;
  };
  payment_method: string;
  notes: string;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  quantity: number;
  price_at_purchase: number;
  product_name: string;
  product_image: string;
  created_at: string;
}

export interface FilterState {
  category: string;
  brand: string;
  minPrice: number;
  maxPrice: number;
  search: string;
  sortBy: 'price_asc' | 'price_desc' | 'rating' | 'newest' | 'name';
}
