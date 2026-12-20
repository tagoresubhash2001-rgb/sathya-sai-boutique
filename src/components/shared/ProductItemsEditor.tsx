import React, { useRef } from 'react';
import { ImagePlus, Plus, Copy, Trash2, Loader2, Wand2 } from 'lucide-react';
import { generateProductDescription } from '../../utils/describe';

export type EditorItem = {
  key: string;
  title: string;
  category: string;
  colour: string;
  mrp: string;
  price: string;
  sizes: string[];
  image: string;
  description: string;
  descEdited?: boolean;
  uploading?: boolean;
  error?: string;
};

export const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
export const newItemKey = () => Math.random().toString(36).slice(2, 10);
export const blankEditorItem = (category = ''): EditorItem => ({
  key: newItemKey(),
  title: '',
  category,
  colour: '',
  mrp: '',
  price: '',
  sizes: [],
  image: '',
  description: '',
});

export function itemProblems(i: EditorItem): string[] {
  const p: string[] = [];
  if (!i.image) p.push('photo');
  if (!i.title.trim()) p.push('title');
  if (!(Number(i.price) > 0)) p.push('selling price');
  if (Number(i.mrp) && Number(i.mrp) < Number(i.price)) p.push('MRP lower than price');
  return p;
}

interface Props {
  items: EditorItem[];
  setItems: React.Dispatch<React.SetStateAction<EditorItem[]>>;
  categories: { id: string; name: string }[];
  sizes?: string[];
  upload: (file: File) => Promise<string>;
  accent?: 'ink' | 'admin';
}

/** One card per product photo: title, category, colour, MRP, price, size switches, auto description. */
export const ProductItemsEditor: React.FC<Props> = ({ items, setItems, categories, sizes = SIZE_OPTIONS, upload, accent = 'ink' }) => {
  const fileInputs = useRef<Record<string, HTMLInputElement | null>>({});
  const btn = accent === 'admin' ? 'bg-[#5A6B44] hover:bg-[#48573A]' : 'bg-[#171719] hover:bg-[#6E1724]';
  const on = accent === 'admin' ? 'bg-[#5A6B44] border-[#5A6B44]' : 'bg-[#171719] border-[#171719]';

  const catName = (id: string) => categories.find((c) => c.id === id)?.name || '';

  const withAutoDescription = (i: EditorItem): EditorItem => {
    if (i.descEdited || !i.title.trim()) return i;
    const { description } = generateProductDescription({
      title: i.title,
      colour: i.colour,
      categoryName: catName(i.category),
      sizes: i.sizes,
    });
    return { ...i, description };
  };

  const update = (key: string, patch: Partial<EditorItem>) =>
    setItems((prev) => prev.map((i) => (i.key === key ? withAutoDescription({ ...i, ...patch }) : i)));

  const pickImage = async (key: string, file?: File) => {
    if (!file) return;
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, uploading: true, error: undefined } : i)));
    try {
      const url = await upload(file);
      setItems((prev) => prev.map((i) => (i.key === key ? { ...i, image: url, uploading: false } : i)));
    } catch (err: any) {
      setItems((prev) =>
        prev.map((i) => (i.key === key ? { ...i, uploading: false, error: err.message || 'Upload failed' } : i))
      );
    }
  };

  const addVariant = (key: string) =>
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      const copy: EditorItem = { ...prev[idx], key: newItemKey(), uploading: false, error: undefined };
      return [...prev.slice(0, idx + 1), copy, ...prev.slice(idx + 1)];
    });

  const toggleSize = (key: string, size: string) =>
    setItems((prev) =>
      prev.map((i) =>
        i.key === key
          ? withAutoDescription({ ...i, sizes: i.sizes.includes(size) ? i.sizes.filter((s) => s !== size) : [...i.sizes, size] })
          : i
      )
    );

  return (
    <div className="space-y-4">
      {items.map((i, idx) => {
        const errs = itemProblems(i);
        return (
          <div key={i.key} className="bg-[#FBF6EF] border border-[#9F263E]/30 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span className="font-bold text-stone-800">Item {idx + 1}</span>
              <button
                type="button"
                onClick={() => setItems((prev) => (prev.length > 1 ? prev.filter((x) => x.key !== i.key) : [blankEditorItem(i.category)]))}
                className="flex items-center gap-1 text-rose-700"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => fileInputs.current[i.key]?.click()}
                className="w-28 h-36 shrink-0 rounded-xl border-2 border-dashed border-stone-300 bg-[#F3E9DC] flex items-center justify-center overflow-hidden relative"
              >
                {i.image ? (
                  <img src={i.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[11px] text-stone-500 flex flex-col items-center gap-1">
                    <ImagePlus className="w-6 h-6" />
                    Add photo
                  </span>
                )}
                {i.uploading && (
                  <span className="absolute inset-0 bg-white/70 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </span>
                )}
              </button>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={(el) => {
                  fileInputs.current[i.key] = el;
                }}
                onChange={(e) => {
                  pickImage(i.key, e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
              <div className="flex-1 space-y-2 min-w-0">
                <input
                  value={i.title}
                  onChange={(e) => update(i.key, { title: e.target.value })}
                  placeholder="Title (e.g. Kanchi Pattu Saree with Zari Border)"
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white"
                />
                <select
                  value={i.category}
                  onChange={(e) => update(i.key, { category: e.target.value })}
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={i.colour}
                  onChange={(e) => update(i.key, { colour: e.target.value })}
                  placeholder="Colour (e.g. Maroon)"
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm bg-white"
                />
              </div>
            </div>
            {i.error && <p className="text-xs text-rose-700">{i.error}</p>}
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] text-stone-500">
                MRP (₹)
                <input
                  inputMode="numeric"
                  value={i.mrp}
                  onChange={(e) => update(i.key, { mrp: e.target.value.replace(/[^0-9]/g, '') })}
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-900 bg-white"
                />
              </label>
              <label className="text-[11px] text-stone-500">
                Selling price (₹)
                <input
                  inputMode="numeric"
                  value={i.price}
                  onChange={(e) => update(i.key, { price: e.target.value.replace(/[^0-9]/g, '') })}
                  className="w-full border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-900 font-semibold bg-white"
                />
              </label>
            </div>
            <div>
              <div className="text-[11px] text-stone-500 mb-1.5">Sizes available (leave all off for Free Size / sarees)</div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const active = i.sizes.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSize(i.key, s)}
                      aria-pressed={active}
                      className={`flex items-center gap-1.5 pl-1 pr-2.5 py-1 rounded-full border text-xs font-bold ${
                        active ? `${on} text-white` : 'bg-white border-stone-300 text-stone-600'
                      }`}
                    >
                      <span className={`w-6 h-3.5 rounded-full relative transition-colors ${active ? 'bg-emerald-400' : 'bg-stone-300'}`}>
                        <span className={`absolute top-0.5 w-2.5 h-2.5 rounded-full bg-white transition-all ${active ? 'left-3' : 'left-0.5'}`} />
                      </span>
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] text-stone-500">Description (written automatically from the title — you can edit it)</span>
                <button
                  type="button"
                  onClick={() =>
                    setItems((prev) =>
                      prev.map((x) => (x.key === i.key ? withAutoDescription({ ...x, descEdited: false }) : x))
                    )
                  }
                  className="text-[11px] font-semibold flex items-center gap-1 text-stone-700 hover:text-black"
                >
                  <Wand2 className="w-3 h-3" /> Rewrite
                </button>
              </div>
              <textarea
                rows={3}
                value={i.description}
                onChange={(e) =>
                  setItems((prev) => prev.map((x) => (x.key === i.key ? { ...x, description: e.target.value, descEdited: true } : x)))
                }
                placeholder="Type a title above and the description appears here"
                className="w-full border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-800 bg-white"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-amber-700">{errs.length ? `Missing: ${errs.join(', ')}` : ''}</span>
              <button
                type="button"
                onClick={() => addVariant(i.key)}
                className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-bold flex items-center gap-1 hover:bg-[#F3E9DC]"
              >
                <Copy className="w-3.5 h-3.5" /> + Add variant
              </button>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => setItems((prev) => [...prev, blankEditorItem(prev[prev.length - 1]?.category || categories[0]?.id || '')])}
        className={`w-full py-3 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2 ${btn}`}
      >
        <Plus className="w-4 h-4" /> Add new product
      </button>
    </div>
  );
};
