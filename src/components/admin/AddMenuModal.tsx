import React, { useState } from 'react';
import { useCafe } from '../../context/CafeContext';
import { MenuCategory, MenuItem } from '../../types';

interface AddMenuModalProps {
  onClose: () => void;
  editItem?: MenuItem | null;
}

export const AddMenuModal: React.FC<AddMenuModalProps> = ({ onClose, editItem }) => {
  const { addMenuItem, updateMenuItem } = useCafe();

  const [name, setName] = useState(editItem?.name || '');
  const [sku, setSku] = useState(editItem?.sku || 'BB-NEW-01');
  const [category, setCategory] = useState<MenuCategory>(editItem?.category || 'coffee');
  const [price, setPrice] = useState(editItem?.price ? String(editItem.price) : '28000');
  const [description, setDescription] = useState(editItem?.description || '');
  const [tastingNotes, setTastingNotes] = useState(editItem?.tastingNotes || '');
  const [image, setImage] = useState(
    editItem?.image || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&auto=format&fit=crop&q=80'
  );
  const [badge, setBadge] = useState<any>(editItem?.badge || '');

  const categoryLabels: Record<MenuCategory, string> = {
    all: 'Semua Menu',
    coffee: 'Specialty Coffee',
    'non-coffee': 'Botanical Drinks',
    'artisan-tea': 'Artisan Tea Blend',
    food: 'Artisan Kitchen',
    pastry: 'French Bakery',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editItem) {
      updateMenuItem(editItem.id, {
        name,
        sku,
        category,
        categoryLabel: categoryLabels[category],
        price: Number(price),
        description,
        tastingNotes: tastingNotes.trim() || undefined,
        image,
        badge: badge || undefined,
      });
    } else {
      addMenuItem({
        sku,
        name,
        category,
        categoryLabel: categoryLabels[category],
        description,
        tastingNotes: tastingNotes.trim() || undefined,
        price: Number(price),
        image,
        badge: badge || undefined,
        available: true,
        salesCount: 0,
        rating: 5.0,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
          <div>
            <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
              Katalog Produk
            </span>
            <h3 className="font-headline-sm text-primary font-bold mt-0.5">
              {editItem ? 'Edit Informasi Menu' : 'Tambah Menu Baru ke Katalog'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto no-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Nama Menu *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Iced Hazelnut Latte"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Kode SKU *</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="BB-LAT-09"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MenuCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              >
                <option value="coffee">Coffee</option>
                <option value="non-coffee">Non-Coffee</option>
                <option value="artisan-tea">Artisan Tea</option>
                <option value="pastry">Pastry &amp; Bakery</option>
                <option value="food">Artisan Food</option>
              </select>
            </div>
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Harga (Rp) *</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="28000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white font-mono font-bold"
              />
            </div>
          </div>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">Deskripsi Singkat</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan bahan utama dan keunikan seduhan ini..."
              className="w-full p-3 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white resize-none"
            />
          </div>

          <div>
            <label className="font-label-sm font-bold text-primary mb-1 block">Catatan Rasa (Tasting Notes)</label>
            <input
              type="text"
              value={tastingNotes}
              onChange={(e) => setTastingNotes(e.target.value)}
              placeholder="Contoh: Roasted Almond, Vanilla, Dark Cocoa..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">Badge Spesial</label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none"
              >
                <option value="">Tidak Ada Badge</option>
                <option value="Signature">Signature</option>
                <option value="Favorit">Favorit</option>
                <option value="Baru">Baru</option>
                <option value="Best Seller">Best Seller</option>
              </select>
            </div>
            <div>
              <label className="font-label-sm font-bold text-primary mb-1 block">URL Foto Produk</label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low font-body-sm text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white text-[12px]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-surface-container-high mt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md"
            >
              {editItem ? 'Simpan Perubahan' : 'Tambahkan ke Katalog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
