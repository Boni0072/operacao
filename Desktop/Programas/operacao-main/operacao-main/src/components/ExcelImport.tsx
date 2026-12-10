import { useState } from 'react';
import type { Category, Supplier, Product } from '@/types';
import { Button, CardContent } from '@/components/ui';
import { X, FileText } from 'lucide-react';

interface ExcelImportProps {
  categories: Category[];
  suppliers: Supplier[];
  onImport: (products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[]) => Promise<void>;
  onClose: () => void;
}

export function ExcelImport({ categories, suppliers, onImport, onClose }: ExcelImportProps) {
  const [file, setFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  const handleImport = async () => {
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(l => l.trim());
      if (lines.length < 2) throw new Error('Arquivo vazio');
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const products: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = lines.slice(1).map((line: string) => {
        const vals = line.split(',').map(v => v.trim().replace(/"/g, ''));
        const obj: any = {};
        headers.forEach((h, i) => { obj[h] = vals[i] || ''; });
        return {
          name: obj.Nome || '',
          sku: obj.SKU || '',
          description: obj.Descricao || '',
          category: { id: '', name: obj.Categoria || '', color: '#6366f1' },
          supplier: { id: '', name: obj.Fornecedor || '' },
          purchasePrice: parseFloat(obj['Preco Compra'] || '0'),
          salePrice: parseFloat(obj['Preco Venda'] || '0'),
          unit: obj.Unidade || 'pc',
          currentStock: parseInt(obj['Estoque Atual'] || '0', 10),
          minStock: parseInt(obj['Estoque Minimo'] || '0', 10),
          maxStock: obj['Estoque Maximo'] ? parseInt(obj['Estoque Maximo'], 10) : undefined,
          location: { warehouse: 'Principal', aisle: 'A', shelf: '1', position: '' },
          isActive: true,
          operatorStatus: 'Disponível',
          images: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });
      await onImport(products);
      setFile(null);
      onClose();
    } catch {
      alert('Erro ao importar. Verifique o formato do CSV.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-md m-4 flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Importar CSV</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <CardContent className="p-6">
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-6">Faça upload de um arquivo CSV com as colunas: Nome, SKU, Descrição, Categoria, Fornecedor, Preço de Compra, Preço de Venda, Unidade, Estoque Atual, Estoque Mínimo.</p>
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="mb-6 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
          <div className="flex items-center justify-end space-x-3">
            <Button variant="secondary" onClick={onClose} disabled={importing}>Cancelar</Button>
            <Button onClick={handleImport} disabled={importing || !file}>
              {importing ? <span className="flex items-center space-x-2"><FileText className="w-4 h-4 animate-spin" /><span>Importando...</span></span> : <span><FileText className="w-4 h-4 mr-2" />Importar</span>}
            </Button>
          </div>
        </CardContent>
      </div>
    </div>
  );
}
