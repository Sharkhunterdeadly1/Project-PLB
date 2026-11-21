import React, { useState, useMemo } from 'react';
import { useCafe } from '../../context/CafeContext';
import { MenuCategory, MenuItem } from '../../types';
import { AddMenuModal } from '../../components/admin/AddMenuModal';

export const AdminMenuPage: React.FC = () => {
  const { menuItems, toggleMenuAvailability, deleteMenuItem } = useCafe();

  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'soldout'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  const categories: { id: MenuCategory; label: string }[] = [
    { id: 'all', label: 'Semua Kategori' },
    { id: 'coffee', label: 'Coffee' },
    { id: 'non-coffee', label: 'Non-Coffee' },
    { id: 'artisan-tea', label: 'Artisan Tea' },
    { id: 'pastry', label: 'Pastry & Dessert' },
    { id: 'food', label: 'Artisan Food' },
  ];

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat = activeCategory === 'all' || item.category === activeCategory;
      const matchStock =
        stockFilter === 'all' ||
        (stockFilter === 'available' && item.available) ||
        (stockFilter === 'soldout' && !item.available);
      const matchSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchStock && matchSearch;
    });
  }, [menuItems, activeCategory, stockFilter, searchQuery]);

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">restaurant_menu</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Katalog &amp; Resep Kedai
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            Manajemen Menu &amp; Katalog
          </h1>
          <p className="font-body-md text-on-surface-variant text-[13px]">
            Atur ketersediaan stok bahan, perbarui harga, dan tambahkan kreasi seasonal barista.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-md active:scale-95 self-start sm:self-auto shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          <span>+ Tambah Menu Baru</span>
        </button>
      </div>

      {/* Categories & Filter Bar */}
      <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/20 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveCategory(c.id)}
              className={`px-3.5 py-1.5 rounded-full font-label-sm text-[12px] transition-all shrink-0 ${
                activeCategory === c.id
                  ? 'bg-primary text-on-primary font-bold shadow-sm'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-primary'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Search & Stock Filter */}
        <div className="flex items-center gap-2.5 flex-1 lg:max-w-md justify-end">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-outline">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama menu atau SKU..."
              className="w-full pl-9 pr-3 py-1.5 bg-surface-container-low rounded-xl font-body-sm text-[12px] text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
            />
          </div>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value as any)}
            className="px-3 py-1.5 bg-surface-container-low rounded-xl text-primary font-label-sm text-[12px] border border-outline-variant/30 focus:outline-none shrink-0"
          >
            <option value="all">Semua Stok</option>
            <option value="available">Tersedia</option>
            <option value="soldout">Stok Habis</option>
          </select>
        </div>
      </div>

      {/* Catalog Table */}
      <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 overflow-x-auto no-scrollbar">
        <table className="w-full text-left text-body-sm min-w-[750px]">
          <thead>
            <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
              <th className="pb-3 pl-2">Menu &amp; Deskripsi</th>
              <th className="pb-3">SKU</th>
              <th className="pb-3">Kategori</th>
              <th className="pb-3">Harga Satuan</th>
              <th className="pb-3 text-center">Status Stok</th>
              <th className="pb-3 text-center">Terjual</th>
              <th className="pb-3 pr-2 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/60">
            {filteredItems.map((item) => (
              <tr key={item.id} className="hover:bg-surface-container-low transition-colors">
                <td className="py-3.5 pl-2">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover bg-surface-container-high shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-label-md font-bold text-primary">{item.name}</p>
                        {item.badge && (
                          <span className="px-2 py-0.2 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="font-body-sm text-[11px] text-outline line-clamp-1 max-w-xs">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 font-mono text-[12px] font-semibold text-primary">
                  {item.sku}
                </td>
                <td className="py-3.5">
                  <span className="font-label-sm text-[11px] text-secondary font-semibold uppercase">
                    {item.categoryLabel}
                  </span>
                </td>
                <td className="py-3.5 font-currency-display font-bold text-primary text-[14px]">
                  Rp{item.price.toLocaleString('id-ID')}
                </td>
                <td className="py-3.5 text-center">
                  <button
                    type="button"
                    onClick={() => toggleMenuAvailability(item.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                      item.available
                        ? 'bg-secondary-container text-on-secondary-container hover:bg-secondary hover:text-white'
                        : 'bg-error-container text-on-error-container hover:bg-error hover:text-white'
                    }`}
                    title="Klik untuk mengubah status stok"
                  >
                    {item.available ? '● Tersedia' : '○ Stok Habis'}
                  </button>
                </td>
                <td className="py-3.5 text-center font-semibold text-primary text-[12px]">
                  {item.salesCount || 0} cups
                </td>
                <td className="py-3.5 pr-2 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setIsAddModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-primary hover:bg-surface-container transition-colors"
                      title="Edit Menu"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      onClick={() => deleteMenuItem(item.id)}
                      className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-surface-container transition-colors"
                      title="Hapus Menu"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAddModalOpen && (
        <AddMenuModal
          editItem={editingItem}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
};
