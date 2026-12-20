import React, { useMemo, useState } from 'react';
import { X, Eye, UploadCloud, Save, Loader2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { ProductItemsEditor, EditorItem, blankEditorItem, itemProblems, SIZE_OPTIONS } from '../shared/ProductItemsEditor';
import { uploadImage, adminFetch } from '../../services/catalogApi';

interface Props {
  categories: { id: string; name: string }[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

/** Admin "Add products": the same photo / colour / size-switch form as the bulk upload link. */
export const AddProductsPanel: React.FC<Props> = ({ categories, onClose, onSaved, showToast }) => {
  const [items, setItems] = useState<EditorItem[]>([blankEditorItem(categories[0]?.id || '')]);
  const [step, setStep] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);

  const invalid = useMemo(() => items.filter((i) => itemProblems(i).length > 0), [items]);
  const uploading = items.some((i) => i.uploading);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name || id;

  const save = async (publish: boolean) => {
    setSaving(true);
    try {
      const data = await adminFetch('/api/admin/products/from-items', {
        method: 'POST',
        body: JSON.stringify({
          publish,
          items: items.map((i) => ({
            title: i.title,
            category: i.category,
            colour: i.colour,
            mrp: Number(i.mrp) || Number(i.price),
            price: Number(i.price),
            sizes: i.sizes,
            image: i.image,
            description: i.description,
          })),
        }),
      });
      await onSaved();
      showToast(
        publish
          ? `${data.productsCreated} product(s) are now live on the website.`
          : `${data.productsCreated} product(s) saved as draft. Publish them from the list.`,
        'success'
      );
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Could not save products', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/50 flex items-stretch sm:items-center justify-center sm:p-4">
      <div className="bg-[#E6D7C3] w-full sm:max-w-3xl sm:rounded-3xl flex flex-col max-h-full sm:max-h-[92vh] overflow-hidden shadow-2xl">
        <div className="bg-[#0D3B4E] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold">Add Products</h2>
            <p className="text-[11px] text-[#E6D7C3]">
              Same as the bulk upload form. Items with the same title become one product with colour and size options.
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-white/10 cursor-pointer" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {step === 'edit' ? (
            <ProductItemsEditor
              items={items}
              setItems={setItems}
              categories={categories}
              sizes={SIZE_OPTIONS}
              upload={(file) => uploadImage(file)}
              accent="admin"
            />
          ) : (
            <div className="space-y-3">
              <button type="button" onClick={() => setStep('edit')} className="text-sm flex items-center gap-1 text-stone-700">
                <ArrowLeft className="w-4 h-4" /> Back to edit
              </button>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {items.map((i) => (
                  <div key={i.key} className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-xl p-2 text-xs space-y-1">
                    <img src={i.image} alt={i.title} className="w-full aspect-[3/4] object-cover rounded-lg" />
                    <div className="font-semibold text-stone-900 line-clamp-2">{i.title}</div>
                    <div className="text-stone-500">
                      {catName(i.category)}
                      {i.colour ? ` · ${i.colour}` : ''}
                    </div>
                    <div>
                      <b>₹{Number(i.price).toLocaleString('en-IN')}</b>
                      {Number(i.mrp) > Number(i.price) && (
                        <span className="line-through text-stone-400 ml-1">₹{Number(i.mrp).toLocaleString('en-IN')}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(i.sizes.length ? i.sizes : ['Free Size']).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 bg-[#E6D7C3] rounded text-[10px] font-semibold">
                          {s}
                        </span>
                      ))}
                    </div>
                    <p className="text-[10px] text-stone-600 line-clamp-4">{i.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[#C85A3E]/40 bg-[#F2E9DC] p-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-stone-600 flex-1">
            {items.length} item(s)
            {invalid.length > 0 && (
              <span className="text-amber-700 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {invalid.length} need details
              </span>
            )}
          </span>
          {step === 'edit' ? (
            <button
              type="button"
              disabled={invalid.length > 0 || uploading}
              onClick={() => setStep('preview')}
              className="px-4 py-2.5 rounded-xl bg-[#5A6B44] hover:bg-[#48573A] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Eye className="w-4 h-4" /> Preview
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => save(false)}
                className="px-4 py-2.5 rounded-xl border border-[#5A6B44] text-[#48573A] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                <Save className="w-4 h-4" /> Save as draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => save(true)}
                className="px-4 py-2.5 rounded-xl bg-[#5A6B44] hover:bg-[#48573A] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />} Save &amp; publish
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
