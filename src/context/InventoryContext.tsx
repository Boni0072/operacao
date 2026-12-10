import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product, Category, Supplier, StockMovement } from '@/types';

interface InventoryContextType {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
  movements: StockMovement[];
  isOnline: boolean;
  loading: boolean;
  saveAllToFirebase: () => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<Category>;
  addSupplier: (supplier: Omit<Supplier, 'id'>) => Promise<Supplier>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addMovement: (movement: Omit<StockMovement, 'id' | 'createdAt'>) => Promise<void>;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    setIsOnline(navigator.onLine);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes, sRes, mRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name'),
        supabase.from('suppliers').select('*').order('name'),
        supabase.from('stock_movements').select('*').order('created_at', { ascending: false }),
      ]);

      if (pRes.data) setProducts(pRes.data as Product[]);
      if (cRes.data) setCategories(cRes.data as Category[]);
      if (sRes.data) setSuppliers(sRes.data as Supplier[]);
      if (mRes.data) setMovements(mRes.data as StockMovement[]);
    } catch (error) {
      console.error('Erro ao carregar dados do estoque:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const saveAllToFirebase = useCallback(async () => {
    // Sincroniza com Supabase (funciona como "Firebase" no contexto deste projeto)
    await loadData();
  }, [loadData]);

  const addProduct = useCallback(async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('products')
      .insert({ ...product, created_at: now, updated_at: now })
      .select()
      .single();
    if (error) throw error;
    setProducts(prev => [data as Product, ...prev]);
  }, []);

  const addCategory = useCallback(async (category: Omit<Category, 'id'>) => {
    const { data, error } = await supabase
      .from('categories')
      .insert(category)
      .select()
      .single();
    if (error) throw error;
    const createdCategory = data as Category;
    setCategories(prev => [...prev, createdCategory].sort((a, b) => a.name.localeCompare(b.name)));
    return createdCategory;
  }, []);

  const addSupplier = useCallback(async (supplier: Omit<Supplier, 'id'>) => {
    const { data, error } = await supabase
      .from('suppliers')
      .insert(supplier)
      .select()
      .single();
    if (error) throw error;
    const createdSupplier = data as Supplier;
    setSuppliers(prev => [...prev, createdSupplier].sort((a, b) => a.name.localeCompare(b.name)));
    return createdSupplier;
  }, []);

  const updateProduct = useCallback(async (id: string, product: Partial<Product>) => {
    const { data, error } = await supabase
      .from('products')
      .update({ ...product, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    setProducts(prev => prev.map(p => p.id === id ? (data as Product) : p));
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const addMovement = useCallback(async (movement: Omit<StockMovement, 'id' | 'createdAt'>) => {
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('stock_movements')
      .insert({ ...movement, created_at: now })
      .select()
      .single();
    if (error) throw error;
    setMovements(prev => [data as StockMovement, ...prev]);
  }, []);

  return (
    <InventoryContext.Provider value={{
      products,
      categories,
      suppliers,
      movements,
      isOnline,
      loading,
      saveAllToFirebase,
      addProduct,
      addCategory,
      addSupplier,
      updateProduct,
      deleteProduct,
      addMovement,
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory deve ser usado dentro de InventoryProvider');
  return ctx;
}