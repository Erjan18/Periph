import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Favorite } from '../lib/types';
import { useAuth } from './AuthContext';

interface FavoritesContextType {
  favorites: Favorite[];
  loading: boolean;
  toggle: (productId: string) => Promise<void>;
  isFavorite: (productId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user) { setFavorites([]); return; }
    setLoading(true);
    try {
      const { data } = await supabase
        .from('favorites')
        .select('*, products(*, categories(*), brands(*))')
        .eq('user_id', user.id);
      setFavorites(data ?? []);
    } catch {
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) fetchFavorites();
  }, [fetchFavorites, authLoading]);

  const toggle = async (productId: string) => {
    if (!user) return;
    const existing = favorites.find(f => f.product_id === productId);
    if (existing) {
      await supabase.from('favorites').delete().eq('id', existing.id);
      setFavorites(prev => prev.filter(f => f.id !== existing.id));
    } else {
      const { data } = await supabase
        .from('favorites')
        .insert({ user_id: user.id, product_id: productId })
        .select('*, products(*, categories(*), brands(*))')
        .single();
      if (data) setFavorites(prev => [...prev, data]);
    }
  };

  const isFavorite = (productId: string) => favorites.some(f => f.product_id === productId);

  return (
    <FavoritesContext.Provider value={{ favorites, loading, toggle, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
