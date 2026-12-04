import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  createAdminCategoryApi,
  deleteAdminCategoryApi,
  fetchAdminCategoriesApi,
  updateAdminCategoryApi,
  type AdminCategoryDto,
} from '../../services/adminApi';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';

export function AdminCategoriesTab() {
  const [categories, setCategories] = useState<AdminCategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [eyebrow, setEyebrow] = useState('Collection');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('/images/hero-printer.jpg');
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await fetchAdminCategoriesApi();
      setCategories(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  function resetForm() {
    setEditingId(null);
    setName('');
    setSlug('');
    setEyebrow('Collection');
    setDescription('');
    setImage('/images/hero-printer.jpg');
    setDisplayOrder(categories.length + 1);
    setIsActive(true);
  }

  function startEdit(cat: AdminCategoryDto) {
    setEditingId(cat._id);
    setName(cat.name);
    setSlug(cat.slug);
    setEyebrow(cat.eyebrow);
    setDescription(cat.description);
    setImage(cat.image);
    setDisplayOrder(cat.displayOrder);
    setIsActive(cat.isActive);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        eyebrow: eyebrow.trim(),
        description: description.trim(),
        image: image.trim(),
        displayOrder,
        isActive,
      };
      if (editingId) {
        await updateAdminCategoryApi(editingId, payload);
      } else {
        await createAdminCategoryApi(payload);
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteAdminCategoryApi(id);
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete category.');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-border-subtle bg-warm-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-charcoal-muted hover:text-charcoal"
              >
                Cancel edit
              </button>
            )}
          </div>

          {error && <ErrorState message={error} />}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) {
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '')
                  );
                }
              }}
              className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Order
              </label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Eyebrow Label
            </label>
            <input
              type="text"
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Image Path / URL
            </label>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 p-3 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-charcoal"
            />
            <span>Active on storefront</span>
          </label>

          <Button type="submit" isLoading={saving} leftIcon={<Plus className="h-4 w-4" />} className="w-full">
            {editingId ? 'Update Category' : 'Create Category'}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-4">
        {loading ? (
          <div className="h-48 rounded-3xl bg-soft-beige animate-pulse" />
        ) : (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-5"
            >
              <div className="flex items-center gap-4">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-14 w-14 rounded-2xl border border-border-subtle bg-soft-beige object-cover"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-charcoal">
                      {cat.name}
                    </h3>
                    <Badge variant={cat.isActive ? 'sage' : 'outline'}>
                      {cat.isActive ? 'Active' : 'Hidden'}
                    </Badge>
                  </div>
                  <p className="text-xs text-charcoal-muted">
                    /{cat.slug} • {cat.productCount} product(s)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle hover:bg-soft-beige"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat._id)}
                  aria-label={`Delete ${cat.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

