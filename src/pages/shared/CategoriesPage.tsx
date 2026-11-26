import React, { useState } from 'react';
import { FolderTree, Plus, Trash2, Edit2 } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';
import { CategoryItem } from '../../types';

export const CategoriesPage: React.FC = () => {
  const { categories, menuItems, addCategory, updateCategory, deleteCategory } = useCafe();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState<CategoryItem | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const computedSlug = (slug.trim() || name.trim().toLowerCase().replace(/\s+/g, '-'));
    if (editing) {
      updateCategory(editing.id, { name: name.trim(), slug: computedSlug, description: description.trim() });
      setEditing(null);
    } else {
      addCategory({
        name: name.trim(),
        slug: computedSlug,
        description: description.trim() || 'Kategori menu Brew & Bloom Café',
        icon: 'category',
        active: true,
        sortOrder: categories.length + 1,
      });
    }
    setName('');
    setSlug('');
    setDescription('');
  };

  return (
    <DashboardLayout role="owner">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
        <div>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <FolderTree className="w-6 h-6 text-rose-700" />
            Manajemen Kategori Menu
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Atur struktur kategori menu kafe untuk tampilan katalog pelanggan dan POS kasir.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3 text-xs">
            <h2 className="text-sm font-bold text-primary">
              {editing ? `Edit: ${editing.name}` : 'Tambah Kategori Baru'}
            </h2>
            <div>
              <label className="font-bold text-primary block mb-1">Nama Kategori *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Misal: Seasonal Signature"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40"
              />
            </div>
            <div>
              <label className="font-bold text-primary block mb-1">Slug URL</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="seasonal-signature"
                className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/40 font-mono"
              />
            </div>
            <div>
              <label className="font-bold text-primary block mb-1">Deskripsi</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant/40 resize-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-bold flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                {editing ? 'Simpan' : 'Tambah Kategori'}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setName('');
                    setSlug('');
                    setDescription('');
                  }}
                  className="px-3 py-2.5 rounded-xl bg-surface-container text-primary font-semibold"
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-primary">Daftar Kategori ({categories.length})</h2>
            <div className="divide-y divide-outline-variant/20">
              {categories.map((cat) => {
                const count = menuItems.filter((m) => m.category === cat.slug).length;
                return (
                  <div key={cat.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-primary">{cat.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container text-[10px] font-mono text-outline">
                          {cat.slug}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold">
                          {count} Menu
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-0.5">{cat.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => {
                          setEditing(cat);
                          setName(cat.name);
                          setSlug(cat.slug);
                          setDescription(cat.description);
                        }}
                        className="p-2 rounded-lg hover:bg-surface-container text-primary"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-error"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CategoriesPage;
