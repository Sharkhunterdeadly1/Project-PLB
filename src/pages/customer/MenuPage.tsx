import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCafe } from '../../context/CafeContext';
import { MenuCategory, MenuItem } from '../../types';

export const MenuPage: React.FC = () => {
  const { menuItems, addToCart } = useCafe();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const activeCategory = (searchParams.get('cat') as MenuCategory) || 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'name'>('popular');

  const categories: { id: MenuCategory; label: string; count?: number; icon?: string }[] = [
    { id: 'all', label: 'Semua', icon: 'coffee' },
    { id: 'coffee', label: 'Coffee', count: menuItems.filter((i) => i.category === 'coffee').length },
    { id: 'non-coffee', label: 'Non-Coffee', count: menuItems.filter((i) => i.category === 'non-coffee').length },
    { id: 'artisan-tea', label: 'Artisan Tea', count: menuItems.filter((i) => i.category === 'artisan-tea').length },
    { id: 'food', label: 'Food', count: menuItems.filter((i) => i.category === 'food').length },
    { id: 'pastry', label: 'Pastry & Dessert', count: menuItems.filter((i) => i.category === 'pastry').length },
  ];

  const handleCategorySelect = (cat: MenuCategory) => {
    if (cat === 'all') {
      searchParams.delete('cat');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ cat });
    }
  };

  const filteredItems = useMemo(() => {
    return menuItems
      .filter((item) => {
        const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
        const matchesSearch =
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.tastingNotes && item.tastingNotes.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return (b.salesCount || 0) - (a.salesCount || 0);
      });
  }, [menuItems, activeCategory, searchQuery, sortBy]);

  const handleItemClick = (item: MenuItem) => {
    if (item.id === 'menu-1' || item.name.toLowerCase().includes('macchiato')) {
      navigate('/menu/iced-caramel-macchiato');
    } else {
      navigate(`/menu/${item.id}`);
    }
  };

  const handleQuickAdd = (e: React.MouseEvent, item: MenuItem) => {
    e.stopPropagation();
    addToCart({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      basePrice: item.price,
      quantity: 1,
      image: item.image,
    });
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12 flex flex-col gap-6">
      {/* Header Banner */}
      <section className="flex flex-col gap-1 pt-2">
        <div className="flex items-center gap-1.5 text-secondary">
          <span className="material-symbols-outlined text-[18px]">local_florist</span>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-bold">
            Katalog Cita Rasa
          </span>
        </div>
        <h1 className="font-headline-lg-mobile sm:font-headline-lg text-headline-lg text-primary tracking-tight">
          Temukan Menu Favoritmu
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-lg">
          Diramu dari biji kopi pilihan nusantara &amp; bahan segar alami untuk menemani setiap jeda bahagiamu.
        </p>

        {/* Search Field */}
        <div className="relative mt-3 max-w-xl">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-outline">
            <span className="material-symbols-outlined text-[20px]">search</span>
          </div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kopi, pastry, artisan tea, makanan hangat..."
            className="w-full pl-10 pr-10 py-3 bg-surface-container-lowest text-on-surface placeholder:text-outline text-body-md font-body-md rounded-xl shadow-sm border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-secondary/40 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>
      </section>

      {/* Sticky Categories Filter Bar */}
      <section className="sticky top-20 z-30 bg-surface/95 backdrop-blur-md pt-2 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategorySelect(cat.id)}
                className={`flex-shrink-0 px-4 h-9 rounded-full font-label-md text-label-md flex items-center gap-1.5 shadow-sm transition-all ${
                  isActive
                    ? 'bg-primary text-on-primary font-bold shadow-md'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-primary border border-outline-variant/30'
                }`}
              >
                {cat.icon && <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>}
                <span>{cat.label}</span>
                {cat.count !== undefined && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isActive ? 'bg-tertiary-fixed text-on-tertiary-fixed' : 'bg-surface-container text-outline'
                    }`}
                  >
                    {cat.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sort & Count Controls */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-secondary">tune</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-surface-container-low text-primary font-label-sm text-label-sm py-1 px-2.5 rounded-lg border border-outline-variant/30 focus:outline-none"
            >
              <option value="popular">Urutan: Paling Populer</option>
              <option value="price-asc">Harga: Terendah</option>
              <option value="price-desc">Harga: Tertinggi</option>
              <option value="name">Nama (A-Z)</option>
            </select>
          </div>
          <span className="font-label-sm text-[12px] text-on-surface-variant">
            Menampilkan <strong className="text-primary">{filteredItems.length}</strong> menu
          </span>
        </div>
      </section>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-16 text-center flex flex-col items-center justify-center gap-3">
          <span className="material-symbols-outlined text-[48px] text-outline">search_off</span>
          <h3 className="font-headline-sm text-primary font-semibold">Menu Tidak Ditemukan</h3>
          <p className="font-body-sm text-on-surface-variant max-w-sm">
            Tidak ada sajian yang sesuai dengan kata kunci "{searchQuery}". Coba kata kunci lain atau reset filter.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              handleCategorySelect('all');
            }}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label-sm text-label-sm mt-2"
          >
            Reset Semua Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              onClick={() => handleItemClick(item)}
              className="bg-surface-container-lowest p-3.5 rounded-2xl shadow-sm hover:shadow-md transition-all cursor-pointer border border-outline-variant/20 flex flex-col justify-between group"
            >
              <div>
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-surface-container-high mb-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  {item.badge && (
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 bg-surface-bright/95 backdrop-blur-sm rounded-full font-label-sm text-[10px] text-primary font-bold shadow-sm">
                      {item.badge}
                    </span>
                  )}
                  {!item.available && (
                    <div className="absolute inset-0 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center">
                      <span className="px-3 py-1 rounded-full bg-error text-white font-label-sm text-[11px] font-bold">
                        Stok Habis
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-secondary">
                  <span className="font-label-sm text-[11px] font-semibold uppercase tracking-wider">
                    {item.categoryLabel}
                  </span>
                  {item.rating && (
                    <span className="flex items-center gap-0.5 text-[11px] font-bold text-tertiary">
                      <span className="material-symbols-outlined text-[13px] fill-current">star</span>
                      {item.rating}
                    </span>
                  )}
                </div>

                <h3 className="font-headline-sm text-[16px] text-primary font-semibold line-clamp-1 mt-0.5 group-hover:text-primary-container transition-colors">
                  {item.name}
                </h3>
                <p className="font-body-sm text-[12px] text-on-surface-variant line-clamp-2 mt-1 leading-snug">
                  {item.description}
                </p>
                {item.tastingNotes && (
                  <p className="font-label-sm text-[11px] text-secondary mt-1.5 line-clamp-1 italic">
                    🌸 {item.tastingNotes}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-surface-container-high/60">
                <span className="font-currency-display text-primary font-bold text-[16px]">
                  Rp{item.price.toLocaleString('id-ID')}
                </span>
                <button
                  disabled={!item.available}
                  onClick={(e) => handleQuickAdd(e, item)}
                  className={`px-3.5 py-1.5 rounded-full font-label-sm text-[12px] font-bold transition-all flex items-center gap-1 active:scale-95 ${
                    item.available
                      ? 'bg-primary text-on-primary hover:bg-primary-container shadow-sm'
                      : 'bg-surface-container text-outline cursor-not-allowed'
                  }`}
                  title="Tambah ke keranjang"
                >
                  <span className="material-symbols-outlined text-[16px]">add</span>
                  <span>Tambah</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
