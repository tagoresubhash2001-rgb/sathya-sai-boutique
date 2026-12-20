import React, { useEffect, useMemo, useState } from 'react';
import { optimizedImageUrl } from '../components/shared/BoutiqueImage';
import { useParams } from 'react-router-dom';
import { Eye, Send, Loader2, CheckCircle2, ArrowLeft, AlertTriangle } from 'lucide-react';
import { ProductItemsEditor, EditorItem, blankEditorItem, itemProblems } from '../components/shared/ProductItemsEditor';
import { uploadImage } from '../services/catalogApi';

type LinkInfo = {
  label: string;
  slotsLeft: number;
  maxUsers: number;
  sizes: string[];
  categories: { id: string; name: string }[];
};
const API = (import.meta.env.VITE_API_URL as string) || '';
export const BulkUploadPage: React.FC = () => {
  const { token = '' } = useParams();
  const storeKey = `sss_bulk_${token}`;
  const [info, setInfo] = useState<LinkInfo | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [session, setSession] = useState<{ sessionId: string; name: string } | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [items, setItems] = useState<EditorItem[]>([]);
  const [step, setStep] = useState<'edit' | 'preview' | 'done'>('edit');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedCount, setSubmittedCount] = useState(0);

  useEffect(() => {
    document.title = 'Upload Products | Sree Sathya Sai Silks';
    fetch(`${API}/api/bulk/${token}`)
      .then((r) => r.json())
      .then((d) => (d.success ? setInfo(d) : setLinkError(d.error || 'This link is not active.')))
      .catch(() => setLinkError('Could not open this link. Check your internet and try again.'));
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || 'null');
      if (saved?.session) setSession(saved.session);
      if (Array.isArray(saved?.items) && saved.items.length)
        setItems(saved.items.map((i: EditorItem) => ({ ...i, uploading: false, error: undefined })));
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (info && items.length === 0) setItems([blankEditorItem(info.categories[0]?.id || '')]);
  }, [info, items.length]);

  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify({ session, items }));
    } catch {
      /* ignore */
    }
  }, [session, items, storeKey]);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoining(true);
    setJoinError(null);
    try {
      const res = await fetch(`${API}/api/bulk/${token}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      });
      const d = await res.json();
      if (!d.success) throw new Error(d.error);
      setSession({ sessionId: d.sessionId, name: d.name });
    } catch (err: any) {
      setJoinError(err.message || 'Could not continue');
    } finally {
      setJoining(false);
    }
  };

  const invalid = useMemo(() => items.filter((i) => itemProblems(i).length > 0), [items]);
  const anyUploading = items.some((i) => i.uploading);
  const catName = (id: string) => info?.categories.find((c) => c.id === id)?.name || id;

  const submit = async () => {
    if (!session) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`${API}/api/bulk/${token}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session.sessionId,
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
      const d = await res.json();
      if (!d.success) {
        if (res.status === 401) setSession(null);
        throw new Error(d.error);
      }
      setSubmittedCount(d.count);
      setItems([blankEditorItem(items[items.length - 1]?.category || info?.categories[0]?.id || '')]);
      setStep('done');
    } catch (err: any) {
      setSubmitError(err.message || 'Submit failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-[#F3E9DC] pb-28">
      <header className="bg-[#FBF6EF] border-b border-[#9F263E]/40 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <img src="/assets/brand/logo.png" alt="Sree Sathya Sai Silks" className="w-10 h-10 rounded-full object-contain border border-[#9F263E]/40" />
          <div className="leading-tight">
            <div className="font-serif font-bold text-stone-900">Sree Sathya Sai Silks</div>
            <div className="text-[11px] text-stone-500">Product upload{info ? ` · ${info.label}` : ''}</div>
          </div>
          {session && <div className="ml-auto text-[11px] text-stone-600">Hi, {session.name}</div>}
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-4">{children}</main>
    </div>
  );

  if (linkError) return shell(<div className="bg-[#FBF6EF] border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">{linkError}</div>);
  if (!info) return shell(<div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-stone-400" /></div>);

  if (!session) {
    return shell(
      <form onSubmit={join} className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-2xl p-5 space-y-4">
        <h1 className="font-serif text-xl font-bold text-stone-900">Upload products</h1>
        <p className="text-sm text-stone-600">Enter your name and mobile number to start. The store team will check your products before they go live.</p>
        {info.slotsLeft === 0 && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
            This link is full. Only people who already used it can continue.
          </p>
        )}
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
          className="w-full border border-[#9F263E]/60 rounded-xl px-3 py-3 text-base" />
        <input required inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number"
          className="w-full border border-[#9F263E]/60 rounded-xl px-3 py-3 text-base" />
        {joinError && <p className="text-sm text-rose-700">{joinError}</p>}
        <button disabled={joining} className="w-full py-3 rounded-xl bg-[#171719] text-white font-bold uppercase tracking-wider text-sm disabled:opacity-50">
          {joining ? 'Please wait…' : 'Start uploading'}
        </button>
      </form>
    );
  }

  if (step === 'done') {
    return shell(
      <div className="bg-[#FBF6EF] border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h1 className="font-serif text-xl font-bold">Submitted {submittedCount} product(s)</h1>
        <p className="text-sm text-stone-600">Thank you! The store admin will review and publish them.</p>
        <button onClick={() => setStep('edit')} className="px-5 py-3 rounded-xl bg-[#171719] text-white font-bold text-sm uppercase tracking-wider">
          Upload more products
        </button>
      </div>
    );
  }

  if (step === 'preview') {
    return shell(
      <>
        <button onClick={() => setStep('edit')} className="text-sm flex items-center gap-1 text-stone-600">
          <ArrowLeft className="w-4 h-4" /> Back to edit
        </button>
        <h1 className="font-serif text-xl font-bold">Preview ({items.length} items)</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((i) => (
            <div key={i.key} className="bg-[#FBF6EF] border border-[#9F263E]/40 rounded-xl p-2 text-xs space-y-1">
              <img src={optimizedImageUrl(i.image || '', 320)} alt={i.title} className="w-full aspect-[3/4] object-cover rounded-lg" />
              <div className="font-semibold text-stone-900 line-clamp-2">{i.title}</div>
              <div className="text-stone-500">{catName(i.category)}{i.colour ? ` · ${i.colour}` : ''}</div>
              <div><b>₹{Number(i.price).toLocaleString('en-IN')}</b>{Number(i.mrp) > Number(i.price) && <span className="line-through text-stone-400 ml-1">₹{Number(i.mrp).toLocaleString('en-IN')}</span>}</div>
              <div className="flex flex-wrap gap-1">{(i.sizes.length ? i.sizes : ['Free Size']).map((s) => <span key={s} className="px-1.5 py-0.5 bg-[#F3E9DC] rounded text-[10px] font-semibold">{s}</span>)}</div>
            </div>
          ))}
        </div>
        {submitError && <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{submitError}</p>}
        <div className="fixed bottom-0 inset-x-0 bg-[#FBF6EF] border-t border-[#9F263E]/40 p-3">
          <div className="max-w-3xl mx-auto">
            <button disabled={submitting} onClick={submit}
              className="w-full py-3.5 rounded-xl bg-[#171719] text-white font-bold uppercase tracking-wider text-sm flex items-center justify-center gap-2 disabled:opacity-50">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Submit to store
            </button>
          </div>
        </div>
      </>
    );
  }

  return shell(
    <>
      <p className="text-xs text-stone-500">
        Add each product with a photo. Use <b>+ Add variant</b> to repeat the same product in another colour or photo — everything is copied, just change what is different.
      </p>
      <ProductItemsEditor
        items={items}
        setItems={setItems}
        categories={info.categories}
        sizes={info.sizes}
        upload={(file) => uploadImage(file, { 'x-bulk-token': token, 'x-bulk-session': session.sessionId })}
      />
      <div className="fixed bottom-0 inset-x-0 bg-[#FBF6EF] border-t border-[#9F263E]/40 p-3">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <span className="text-xs text-stone-600 flex-1">
            {items.length} item(s)
            {invalid.length > 0 && <span className="text-amber-700 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{invalid.length} need details</span>}
          </span>
          <button disabled={invalid.length > 0 || anyUploading} onClick={() => setStep('preview')}
            className="px-5 py-3 rounded-xl bg-[#171719] text-white font-bold uppercase tracking-wider text-xs flex items-center gap-2 disabled:opacity-40">
            <Eye className="w-4 h-4" /> Preview &amp; submit
          </button>
        </div>
      </div>
    </>
  );
};
