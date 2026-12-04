import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import {
  createAdminProductApi,
  deleteAdminProductApi,
  fetchAdminCategoriesApi,
  fetchAdminProductsApi,
  fetchUploadStatusApi,
  updateAdminProductApi,
  updateAdminProductStockApi,
  uploadAdminImageApi,
  type AdminCategoryDto,
  type AdminProductDto,
} from '../../services/adminApi';
import { formatInr } from '../product/ProductCard';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';

export function AdminProductsTab() {
  const [products, setProducts] = useState<AdminProductDto[]>([]);
  const [categories, setCategories] = useState<AdminCategoryDto[]>([]);
  const [cloudinaryReady, setCloudinaryReady] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState(1999);
  const [compareAtPrice, setCompareAtPrice] = useState<string>('');
  const [stock, setStock] = useState(10);
  const [badge, setBadge] = useState('');
  const [image, setImage] = useState('/images/hero-printer.jpg');
  const [highlightsText, setHighlightsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stockDrafts, setStockDrafts] = useState<Record<string, number>>({});

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [prodList, catList, uploadStatus] = await Promise.all([
        fetchAdminProductsApi(),
        fetchAdminCategoriesApi(),
        fetchUploadStatusApi(),
      ]);
      setProducts(prodList);
      setCategories(catList);
      setCloudinaryReady(uploadStatus.configured);
      setStockDrafts(
        prodList.reduce<Record<string, number>>((acc, p) => {
          acc[p._id] = p.stock;
          return acc;
        }, {})
      );
      if (catList.length > 0 && !categoryId) {
        setCategoryId(catList[0]._id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openNewForm() {
    setEditingId(null);
    setName('');
    setSlug('');
    setSubtitle('');
    setDescription('');
    setCategoryId(categories[0]?._id || '');
    setPrice(1999);
    setCompareAtPrice('');
    setStock(10);
    setBadge('');
    setImage('/images/hero-printer.jpg');
    setHighlightsText('');
    setIsFeatured(false);
    setIsActive(true);
    setFormOpen(true);
  }

  function startEdit(prod: AdminProductDto) {
    setEditingId(prod._id);
    setName(prod.name);
    setSlug(prod.slug);
    setSubtitle(prod.subtitle || '');
    setDescription(prod.description);
    setCategoryId(prod.category);
    setPrice(prod.price);
    setCompareAtPrice(prod.compareAtPrice !== null ? String(prod.compareAtPrice) : '');
    setStock(prod.stock);
    setBadge(prod.badge || '');
    setImage(prod.image);
    setHighlightsText((prod.highlights || []).join('\n'));
    setIsFeatured(prod.isFeatured);
    setIsActive(prod.isActive);
    setFormOpen(true);
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      setUploading(true);
      const uploaded = await uploadAdminImageApi(file);
      setImage(uploaded.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        slug: slug.trim().toLowerCase(),
        subtitle: subtitle.trim(),
        description: description.trim(),
        categoryId,
        price,
        compareAtPrice: compareAtPrice.trim() ? Number(compareAtPrice) : null,
        stock,
        badge: badge.trim(),
        image: image.trim(),
        gallery: [image.trim()],
        highlights: highlightsText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        isFeatured,
        isActive,
        isDemo: false,
      };
      if (editingId) {
        await updateAdminProductApi(editingId, payload);
      } else {
        await createAdminProductApi(payload);
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  }

  async function handleQuickStockSave(productId: string) {
    setError(null);
    try {
      const nextStock = stockDrafts[productId] ?? 0;
      const updated = await updateAdminProductStockApi(productId, nextStock);
      setProducts((prev) => prev.map((p) => (p._id === productId ? updated : p)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update stock.');
    }
  }

  async function handleDelete(productId: string) {
    setError(null);
    try {
      await deleteAdminProductApi(productId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete product.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-charcoal">
            Products &amp; Inventory ({products.length})
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted">
            Add, edit, upload imagery, or adjust live stock levels.
          </p>
        </div>

        <Button onClick={openNewForm} leftIcon={<Plus className="h-4 w-4" />}>
          Add Product
        </Button>
      </div>

      {error && <ErrorState message={error} />}

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-charcoal/20 bg-soft-beige/35 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-charcoal">
              {editingId ? 'Edit Product' : 'New Product'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-xs font-medium text-charcoal-muted hover:text-charcoal"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Product Name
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
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Slug
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3 text-sm focus:border-charcoal focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Price (₹)
              </label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Compare-at Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Stock Quantity
              </label>
              <input
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Badge (Optional)
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="Bestseller / New"
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Product Image URL or Cloudinary Upload
            </label>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="h-10 flex-1 min-w-[240px] rounded-2xl border border-border-subtle bg-warm-white px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-charcoal/25 bg-warm-white px-4 text-xs font-medium text-charcoal hover:bg-soft-beige">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload via Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
            {!cloudinaryReady && (
              <p className="text-[11px] text-charcoal-muted">
                Cloudinary credentials are not configured in <code className="font-mono">backend/.env</code> yet; you can still paste local/remote image URLs above.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Description
            </label>
            <textarea
              rows={3}
              required
              minLength={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-border-subtle bg-warm-white p-3.5 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Highlights (One per line)
            </label>
            <textarea
              rows={3}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-border-subtle bg-warm-white p-3.5 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-charcoal"
              />
              <span>Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-charcoal"
              />
              <span>Active in Storefront</span>
            </label>
          </div>

          <Button type="submit" isLoading={saving}>
            {editingId ? 'Save Product Changes' : 'Create Product'}
          </Button>
        </form>
      )}

      {loading ? (
        <div className="h-64 rounded-3xl bg-soft-beige animate-pulse" />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border-subtle bg-warm-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs text-charcoal-muted">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Inventory</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {products.map((prod) => (
                <tr key={prod._id}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="h-11 w-11 rounded-xl border border-border-subtle bg-soft-beige object-cover shrink-0"
                      />
                      <div>
                        <p className="font-medium text-charcoal">{prod.name}</p>
                        <p className="text-xs text-charcoal-muted">/{prod.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-charcoal-muted">{prod.categoryLabel}</td>
                  <td className="p-4 font-semibold text-charcoal">{formatInr(prod.price)}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        value={stockDrafts[prod._id] ?? prod.stock}
                        onChange={(e) =>
                          setStockDrafts((prev) => ({
                            ...prev,
                            [prod._id]: Number(e.target.value),
                          }))
                        }
                        aria-label={`Stock for ${prod.name}`}
                        className="h-8 w-20 rounded-xl border border-border-subtle bg-soft-beige/25 px-2.5 text-xs focus:border-charcoal focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleQuickStockSave(prod._id)}
                        className="rounded-full bg-soft-beige px-2.5 py-1 text-[11px] font-medium text-charcoal hover:bg-border-subtle"
                      >
                        Update
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant={prod.isActive ? 'sage' : 'outline'}>
                      {prod.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(prod)}
                        aria-label={`Edit ${prod.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle hover:bg-soft-beige"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(prod._id)}
                        aria-label={`Delete ${prod.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

