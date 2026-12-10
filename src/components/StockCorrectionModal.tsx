import { useState } from 'react';
import type { Product } from '@/types';
import { Button, CardContent, Input } from '@/components/ui';
import { X, Calculator } from 'lucide-react';

interface StockCorrectionModalProps {
  products: Product[];
  movements: any[];
  onClose: () => void;
  onProductsUpdated: () => void;
}

export function StockCorrectionModal({ products, movements, onClose, onProductsUpdated }: StockCorrectionModalProps) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [newStock, setNewStock] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const product = products.find(p => p.id === selectedProductId);

  const handleSave = async () => {
    if (!product) return;
    if (!newStock || !reason) { alert('Preencha todos os campos.'); return; }
    setSaving(true);
    try {
      const newQty = parseInt(newStock, 10);
      alert(`Saldo do produto "${product.name}" corrigido para ${newQty}.\nMotivo: ${reason}`);
      setNewStock('');
      setReason('');
      setSelectedProductId('');
      onProductsUpdated();
    } catch {
      alert('Erro ao corrigir saldo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-md m-4 flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
            <Calculator className="w-5 h-5" /> Corrigir Saldos
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">Produto</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-600 dark:text-white"
              >
                <option value="">Selecionar produto...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (SKU: {p.sku}) - Atual: {p.currentStock} {p.unit}</option>
                ))}
              </select>
            </div>
            {product && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">Novo Estoque</label>
                  <Input
                    type="number"
                    value={newStock}
                    onChange={setNewStock}
                    placeholder="Ex: 50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">Motivo da Correção</label>
                  <Input
                    value={reason}
                    onChange={setReason}
                    placeholder="Ex: Contagem física, ajuste de inventário..."
                  />
                </div>
                <div className="pt-4">
                  <p className="text-sm text-gray-600 dark:text-slate-400 mb-2">
                    Estoque atual: <span className="font-medium text-gray-900 dark:text-white">{product.currentStock} {product.unit}</span>
                  </p>
                  <p className="text-sm text-gray-600 dark:text-slate-400">
                    Novo estoque: <span className="font-medium text-gray-900 dark:text-white">{newStock || '—'} {product.unit}</span>
                  </p>
                </div>
              </>
            )}
          </div>
          <div className="flex items-center justify-end space-x-3 pt-6">
            <Button variant="secondary" onClick={onClose} disabled={saving}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving || !product || !newStock || !reason}>
              {saving ? 'Salvando...' : 'Corrigir Saldo'}
            </Button>
          </div>
        </CardContent>
      </div>
    </div>
  );
}
