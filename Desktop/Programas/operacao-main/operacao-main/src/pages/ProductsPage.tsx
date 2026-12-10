import { useState } from 'react';
import type { Product } from '@/types';
import { Badge, Button, Card, CardContent, Input } from '@/components/ui';
import { ExcelImport } from '@/components/ExcelImport';
import { StockCorrectionModal } from '@/components/StockCorrectionModal';
import { useInventory } from '@/context/InventoryContext';
import { Search, Edit, Trash2, Eye, Package, MapPin, Plus, FileSpreadsheet, Grid, List, SortAsc, SortDesc, Cloud } from 'lucide-react';

interface NewProductForm {
  name: string;
  sku: string;
  description: string;
  categoryId: string;
  supplierId: string;
  purchasePrice: string;
  salePrice: string;
  unit: string;
  currentStock: string;
  minStock: string;
  warehouse: string;
  aisle: string;
  shelf: string;
}

const initialNewProduct: NewProductForm = {
  name: '',
  sku: '',
  description: '',
  categoryId: '',
  supplierId: '',
  purchasePrice: '0',
  salePrice: '0',
  unit: 'un',
  currentStock: '0',
  minStock: '0',
  warehouse: 'Principal',
  aisle: 'A',
  shelf: '1',
};

export function ProductsPage() {
  const { products, categories, suppliers, movements, saveAllToFirebase, isOnline, addProduct, addCategory, addSupplier } = useInventory();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [sortBy, setSortBy] = useState<'name' | 'sku' | 'stock' | 'value'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showExcelImport, setShowExcelImport] = useState(false);
  const [showStockCorrection, setShowStockCorrection] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState<NewProductForm>(initialNewProduct);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierContact, setNewSupplierContact] = useState('');
  const [newSupplierPhone, setNewSupplierPhone] = useState('');
  const [newSupplierEmail, setNewSupplierEmail] = useState('');
  const [isCreatingSupplier, setIsCreatingSupplier] = useState(false);
  const [isSavingToFirebase, setIsSavingToFirebase] = useState(false);
  const [saveFirebaseMessage, setSaveFirebaseMessage] = useState('Gravar no Firebase');

  const handleSaveToFirebase = async () => {
    if (!isOnline) { alert('Sem conexão com a internet.'); return; }
    setIsSavingToFirebase(true);
    try {
      await saveAllToFirebase();
      setSaveFirebaseMessage('Salvo!');
      setTimeout(() => setSaveFirebaseMessage('Gravar no Firebase'), 3000);
    } catch {
      alert('Erro ao salvar.');
      setSaveFirebaseMessage('Erro!');
      setTimeout(() => setSaveFirebaseMessage('Gravar no Firebase'), 3000);
    } finally {
      setIsSavingToFirebase(false);
    }
  };

  const onAdd = () => setShowAddProduct(true);
  const onEdit = (p: Product) => alert(`Editar: ${p.name}`);
  const onView = (p: Product) => alert(`Ver: ${p.name}`);
  const onDelete = (id: string) => { if (window.confirm('Excluir?')) alert(`Exclusão em breve: ${id}`); };
  const onImport = async (ps: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    alert(`${ps.length} importados.`);
  };
  const errorMessage = (error: unknown) =>
    typeof error === 'object' && error !== null && 'message' in error
      ? String(error.message)
      : 'Erro inesperado.';
  const updateNewProduct = (field: keyof NewProductForm, value: string) => {
    setNewProduct((current) => ({ ...current, [field]: value }));
  };
  const closeAddProduct = () => {
    if (isAddingProduct || isCreatingCategory || isCreatingSupplier) return;
    setShowAddProduct(false);
    setNewProduct(initialNewProduct);
    setShowNewCategory(false);
    setNewCategoryName('');
    setShowNewSupplier(false);
    setNewSupplierName('');
    setNewSupplierContact('');
    setNewSupplierPhone('');
    setNewSupplierEmail('');
  };
  const handleCreateCategory = async () => {
    const name = newCategoryName.trim();
    if (!name) {
      alert('Informe o nome da categoria.');
      return;
    }

    setIsCreatingCategory(true);
    try {
      const category = await addCategory({ name, color: '#6366f1' });
      updateNewProduct('categoryId', category.id);
      setNewCategoryName('');
      setShowNewCategory(false);
    } catch (error) {
      alert(`Não foi possível cadastrar a categoria: ${errorMessage(error)}`);
    } finally {
      setIsCreatingCategory(false);
    }
  };
  const handleCreateSupplier = async () => {
    const name = newSupplierName.trim();
    if (!name) {
      alert('Informe o nome do fornecedor.');
      return;
    }

    setIsCreatingSupplier(true);
    try {
      const supplier = await addSupplier({
        name,
        contact: newSupplierContact.trim() || null,
        phone: newSupplierPhone.trim() || null,
        email: newSupplierEmail.trim() || null,
      });
      updateNewProduct('supplierId', supplier.id);
      setNewSupplierName('');
      setNewSupplierContact('');
      setNewSupplierPhone('');
      setNewSupplierEmail('');
      setShowNewSupplier(false);
    } catch (error) {
      alert(`Não foi possível cadastrar o fornecedor: ${errorMessage(error)}`);
    } finally {
      setIsCreatingSupplier(false);
    }
  };
  const handleCreateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newProduct.name.trim() || !newProduct.sku.trim()) {
      alert('Informe o nome e o SKU do produto.');
      return;
    }

    const purchasePrice = Number(newProduct.purchasePrice);
    const salePrice = Number(newProduct.salePrice);
    const currentStock = Number(newProduct.currentStock);
    const minStock = Number(newProduct.minStock);
    const numericValues = [purchasePrice, salePrice, currentStock, minStock];

    if (numericValues.some((value) => !Number.isFinite(value) || value < 0) ||
      !Number.isInteger(currentStock) || !Number.isInteger(minStock)) {
      alert('Informe preços e estoques válidos. O estoque deve ser um número inteiro não negativo.');
      return;
    }

    const category = categories.find((item) => item.id === newProduct.categoryId) ??
      { id: '', name: 'Sem categoria', color: '#6366f1' };
    const supplier = suppliers.find((item) => item.id === newProduct.supplierId) ??
      { id: '', name: 'Sem fornecedor' };

    setIsAddingProduct(true);
    try {
      await addProduct({
        name: newProduct.name.trim(),
        sku: newProduct.sku.trim(),
        description: newProduct.description.trim(),
        category,
        supplier,
        purchasePrice,
        salePrice,
        unit: newProduct.unit.trim(),
        currentStock,
        minStock,
        location: {
          warehouse: newProduct.warehouse.trim(),
          aisle: newProduct.aisle.trim(),
          shelf: newProduct.shelf.trim(),
        },
        isActive: true,
        operatorStatus: 'Disponível',
        images: [],
      });
      setShowAddProduct(false);
      setNewProduct(initialNewProduct);
      setShowNewCategory(false);
      setNewCategoryName('');
      setShowNewSupplier(false);
      setNewSupplierName('');
      setNewSupplierContact('');
      setNewSupplierPhone('');
      setNewSupplierEmail('');
    } catch (error) {
      alert(`Não foi possível cadastrar o produto: ${errorMessage(error)}`);
    } finally {
      setIsAddingProduct(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const mS = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const mC = !selectedCategory || p.category.id === selectedCategory;
    const mS2 = !selectedSupplier || p.supplier.id === selectedSupplier;
    const mSt = stockFilter === 'all' ||
      (stockFilter === 'low' && p.currentStock <= p.minStock) ||
      (stockFilter === 'out' && p.currentStock === 0) ||
      (stockFilter === 'normal' && p.currentStock > p.minStock);
    const mSt2 = statusFilter === 'all' ||
      (statusFilter === 'active' && p.isActive) ||
      (statusFilter === 'inactive' && !p.isActive);
    return mS && mC && mS2 && mSt && mSt2;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    let av: string | number;
    let bv: string | number;
    switch (sortBy) {
      case 'name': av = a.name.toLowerCase(); bv = b.name.toLowerCase(); break;
      case 'sku': av = a.sku.toLowerCase(); bv = b.sku.toLowerCase(); break;
      case 'stock': av = a.currentStock; bv = b.currentStock; break;
      case 'value': av = a.currentStock * a.purchasePrice; bv = b.currentStock * b.purchasePrice; break;
      default: return 0;
    }
    if (av < bv) return sortOrder === 'asc' ? -1 : 1;
    if (av > bv) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Produtos</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Gerencie produtos e estoque.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setShowStockCorrection(true)}><Package size={16} /> Corrigir estoque</Button>
          <Button variant="secondary" onClick={() => setShowExcelImport(true)}><FileSpreadsheet size={16} /> Importar CSV</Button>
          <Button variant="secondary" onClick={handleSaveToFirebase} disabled={isSavingToFirebase}><Cloud size={16} /> {isSavingToFirebase ? 'Salvando...' : saveFirebaseMessage}</Button>
          <Button onClick={onAdd}><Plus size={16} /> Adicionar produto</Button>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input value={searchTerm} onChange={setSearchTerm} placeholder="Buscar produto..." className="pl-9" />
            </div>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="">Todas as categorias</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <select value={selectedSupplier} onChange={(e) => setSelectedSupplier(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="">Todos os fornecedores</option>
              {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
            </select>
            <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="all">Todo o estoque</option>
              <option value="low">Estoque baixo</option>
              <option value="out">Sem estoque</option>
              <option value="normal">Estoque normal</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">
              <option value="all">Todos os status</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500 dark:text-slate-400">{sortedProducts.length} produto(s)</span>
            <div className="flex gap-1">
              <Button variant={viewMode === 'list' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewMode('list')} aria-label="Visualizacao em lista"><List size={16} /></Button>
              <Button variant={viewMode === 'grid' ? 'secondary' : 'ghost'} size="sm" onClick={() => setViewMode('grid')} aria-label="Visualizacao em grade"><Grid size={16} /></Button>
            </div>
          </div>

          {viewMode === 'list' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-3"><button onClick={() => handleSort('name')} className="inline-flex items-center gap-1">Produto {sortBy === 'name' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}</button></th>
                    <th className="px-3 py-3"><button onClick={() => handleSort('sku')} className="inline-flex items-center gap-1">SKU {sortBy === 'sku' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}</button></th>
                    <th className="px-3 py-3">Categoria</th>
                    <th className="px-3 py-3"><button onClick={() => handleSort('stock')} className="inline-flex items-center gap-1">Estoque {sortBy === 'stock' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}</button></th>
                    <th className="px-3 py-3"><button onClick={() => handleSort('value')} className="inline-flex items-center gap-1">Valor {sortBy === 'value' && (sortOrder === 'asc' ? <SortAsc size={14} /> : <SortDesc size={14} />)}</button></th>
                    <th className="px-3 py-3">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sortedProducts.map((product) => (
                    <tr key={product.id}>
                      <td className="px-3 py-3 font-medium text-slate-900 dark:text-white">{product.name}</td>
                      <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{product.sku}</td>
                      <td className="px-3 py-3 text-slate-500 dark:text-slate-400">{product.category.name}</td>
                      <td className="px-3 py-3"><Badge variant={product.currentStock <= product.minStock ? 'warning' : 'success'}>{product.currentStock} {product.unit}</Badge></td>
                      <td className="px-3 py-3 text-slate-700 dark:text-slate-300">{currency.format(product.currentStock * product.purchasePrice)}</td>
                      <td className="px-3 py-3">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => onView(product)} aria-label={`Ver ${product.name}`}><Eye size={15} /></Button>
                          <Button variant="ghost" size="sm" onClick={() => onEdit(product)} aria-label={`Editar ${product.name}`}><Edit size={15} /></Button>
                          <Button variant="ghost" size="sm" onClick={() => onDelete(product.id)} aria-label={`Excluir ${product.name}`}><Trash2 size={15} /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sortedProducts.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nenhum produto encontrado.</p>}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sortedProducts.map((product) => (
                <Card key={product.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-slate-900 dark:text-white">{product.name}</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{product.sku} · {product.category.name}</p>
                    </div>
                    <Badge variant={product.currentStock <= product.minStock ? 'warning' : 'success'}>{product.currentStock} {product.unit}</Badge>
                  </div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{currency.format(product.currentStock * product.purchasePrice)}</p>
                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><MapPin size={13} /> {product.location.warehouse}</p>
                  <div className="mt-3 flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => onView(product)}><Eye size={15} /> Ver</Button>
                    <Button variant="ghost" size="sm" onClick={() => onEdit(product)}><Edit size={15} /> Editar</Button>
                    <Button variant="ghost" size="sm" onClick={() => onDelete(product.id)}><Trash2 size={15} /></Button>
                  </div>
                </Card>
              ))}
              {sortedProducts.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Nenhum produto encontrado.</p>}
            </div>
          )}
        </CardContent>
      </Card>

      {showAddProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onClick={closeAddProduct}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-title"
            className="my-auto w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-slate-900"
            onClick={(event) => event.stopPropagation()}
          >
            <form onSubmit={handleCreateProduct}>
              <div className="border-b border-slate-200 p-6 dark:border-slate-800">
                <h2 id="add-product-title" className="text-lg font-semibold text-slate-900 dark:text-white">Adicionar produto</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Preencha os dados do novo produto.</p>
              </div>
              <div className="grid gap-4 p-6 sm:grid-cols-2">
                <Input label="Nome" value={newProduct.name} onChange={(value) => updateNewProduct('name', value)} required />
                <Input label="SKU" value={newProduct.sku} onChange={(value) => updateNewProduct('sku', value)} required />
                <Input label="Descrição" value={newProduct.description} onChange={(value) => updateNewProduct('description', value)} className="sm:col-span-2" />
                <div className="space-y-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Categoria</span>
                    <select value={newProduct.categoryId} onChange={(event) => updateNewProduct('categoryId', event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      <option value="">Sem categoria</option>
                      {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                    </select>
                  </label>
                  <Button variant="ghost" size="sm" onClick={() => setShowNewCategory((show) => !show)}><Plus size={14} /> Nova categoria</Button>
                  {showNewCategory && (
                    <div className="flex gap-2">
                      <Input value={newCategoryName} onChange={setNewCategoryName} placeholder="Nome da categoria" />
                      <Button size="sm" onClick={handleCreateCategory} disabled={isCreatingCategory} loading={isCreatingCategory}>Adicionar</Button>
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Fornecedor</span>
                    <select value={newProduct.supplierId} onChange={(event) => updateNewProduct('supplierId', event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      <option value="">Sem fornecedor</option>
                      {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                    </select>
                  </label>
                  <Button variant="ghost" size="sm" onClick={() => setShowNewSupplier((show) => !show)}><Plus size={14} /> Novo fornecedor</Button>
                  {showNewSupplier && (
                    <div className="space-y-2 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                      <Input value={newSupplierName} onChange={setNewSupplierName} placeholder="Nome do fornecedor" />
                      <Input value={newSupplierContact} onChange={setNewSupplierContact} placeholder="Pessoa de contato (opcional)" />
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input value={newSupplierPhone} onChange={setNewSupplierPhone} placeholder="Telefone (opcional)" />
                        <Input type="email" value={newSupplierEmail} onChange={setNewSupplierEmail} placeholder="E-mail (opcional)" />
                      </div>
                      <Button size="sm" onClick={handleCreateSupplier} disabled={isCreatingSupplier} loading={isCreatingSupplier}>Adicionar fornecedor</Button>
                    </div>
                  )}
                </div>
                <Input label="Preço de compra" type="number" min={0} step={0.01} value={newProduct.purchasePrice} onChange={(value) => updateNewProduct('purchasePrice', value)} required />
                <Input label="Preço de venda" type="number" min={0} step={0.01} value={newProduct.salePrice} onChange={(value) => updateNewProduct('salePrice', value)} required />
                <Input label="Unidade" value={newProduct.unit} onChange={(value) => updateNewProduct('unit', value)} required />
                <Input label="Estoque atual" type="number" min={0} step={1} value={newProduct.currentStock} onChange={(value) => updateNewProduct('currentStock', value)} required />
                <Input label="Estoque mínimo" type="number" min={0} step={1} value={newProduct.minStock} onChange={(value) => updateNewProduct('minStock', value)} required />
                <Input label="Depósito" value={newProduct.warehouse} onChange={(value) => updateNewProduct('warehouse', value)} />
                <Input label="Corredor" value={newProduct.aisle} onChange={(value) => updateNewProduct('aisle', value)} />
                <Input label="Prateleira" value={newProduct.shelf} onChange={(value) => updateNewProduct('shelf', value)} />
              </div>
              <div className="flex justify-end gap-3 border-t border-slate-200 p-6 dark:border-slate-800">
                <Button variant="secondary" onClick={closeAddProduct} disabled={isAddingProduct || isCreatingCategory || isCreatingSupplier}>Cancelar</Button>
                <Button type="submit" disabled={isAddingProduct || isCreatingCategory || isCreatingSupplier} loading={isAddingProduct}>Salvar produto</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showExcelImport && <ExcelImport categories={categories} suppliers={suppliers} onImport={onImport} onClose={() => setShowExcelImport(false)} />}
      {showStockCorrection && <StockCorrectionModal products={products} movements={movements} onClose={() => setShowStockCorrection(false)} onProductsUpdated={saveAllToFirebase} />}
    </div>
  );
}