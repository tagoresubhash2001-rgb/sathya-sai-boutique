import React, { useEffect, useMemo, useState } from 'react';
import { optimizedImageUrl } from '../shared/BoutiqueImage';
import {
  Link2,
  Copy,
  Users,
  Download,
  CheckCircle2,
  XCircle,
  UploadCloud,
  RefreshCw,
  Eye,
  EyeOff,
  Send,
} from 'lucide-react';
import { adminFetch } from '../../services/catalogApi';

type BulkLink = {
  token: string;
  label: string;
  maxUsers: number;
  active: boolean;
  createdAt: string;
  users: { sessionId: string; name: string; phone: string; joinedAt: string }[];
};
type BulkItem = {
  id: string;
  title: string;
  category: string;
  colour: string;
  mrp: number;
  price: number;
  sizes: string[];
  image: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected' | 'published';
};
type Submission = {
  id: string;
  linkToken: string;
  linkLabel: string;
  sessionId: string;
  submitter: { name: string; phone: string };
  items: BulkItem[];
  status: 'pending' | 'reviewed';
  createdAt: string;
};

interface Props {
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onCatalogChanged: () => Promise<void> | void;
}

const STATUS_STYLE: Record<BulkItem['status'], string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-sky-50 text-sky-800 border-sky-200',
  published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};
const STATUS_LABEL: Record<BulkItem['status'], string> = {
  pending: 'Waiting',
  approved: 'Approved (draft)',
  published: 'Published',
  rejected: 'Rejected',
};

const linkUrl = (token: string) => `${window.location.origin}/bulk-upload/${token}`;

function csvEscape(v: unknown) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function downloadCsv(subs: Submission[], filename: string) {
  const header = ['Submission', 'Uploaded By', 'Mobile', 'Date', 'Title', 'Category', 'Colour', 'MRP', 'Selling Price', 'Sizes', 'Image URL', 'Status'];
  const lines = [header.join(',')];
  for (const s of subs) {
    for (const i of s.items) {
      lines.push(
        [
          s.id,
          s.submitter.name,
          s.submitter.phone,
          new Date(s.createdAt).toLocaleString('en-IN'),
          i.title,
          i.category,
          i.colour,
          i.mrp,
          i.price,
          i.sizes.join(' ') || 'Free Size',
          `${window.location.origin}${i.image}`,
          STATUS_LABEL[i.status],
        ]
          .map(csvEscape)
          .join(',')
      );
    }
  }
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const BulkUploadsCentre: React.FC<Props> = ({ showToast, onCatalogChanged }) => {
  const [links, setLinks] = useState<BulkLink[]>([]);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [newLabel, setNewLabel] = useState('');
  const [newMax, setNewMax] = useState(10);
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [personFilter, setPersonFilter] = useState('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [l, s] = await Promise.all([adminFetch('/api/admin/bulk-links'), adminFetch('/api/admin/bulk-submissions')]);
      setLinks(l.links);
      setSubs(s.submissions);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const people = useMemo(() => {
    const map = new Map<string, string>();
    subs.forEach((s) => map.set(s.submitter.phone, s.submitter.name));
    return Array.from(map.entries());
  }, [subs]);

  const visibleSubs = subs.filter(
    (s) => (filter === 'all' || s.status === 'pending') && (personFilter === 'all' || s.submitter.phone === personFilter)
  );

  const createLink = async () => {
    try {
      const data = await adminFetch('/api/admin/bulk-links', {
        method: 'POST',
        body: JSON.stringify({ label: newLabel, maxUsers: newMax }),
      });
      setLinks((prev) => [data.link, ...prev]);
      setNewLabel('');
      await navigator.clipboard?.writeText(linkUrl(data.link.token)).catch(() => {});
      showToast('Upload link created and copied. Share it on WhatsApp.', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const toggleLink = async (link: BulkLink) => {
    try {
      const data = await adminFetch(`/api/admin/bulk-links/${link.token}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !link.active }),
      });
      setLinks((prev) => prev.map((l) => (l.token === link.token ? data.link : l)));
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const decide = async (sub: Submission, action: 'approve' | 'publish' | 'reject') => {
    const itemIds = selected[sub.id] || [];
    const scope = itemIds.length ? `${itemIds.length} selected item(s)` : 'all items';
    const verb = action === 'publish' ? 'Approve & publish' : action === 'approve' ? 'Approve (as draft)' : 'Reject';
    if (!window.confirm(`${verb} ${scope} from ${sub.submitter.name}?`)) return;
    setBusy(sub.id);
    try {
      const data = await adminFetch(`/api/admin/bulk-submissions/${sub.id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ action, itemIds }),
      });
      setSubs((prev) => prev.map((s) => (s.id === sub.id ? data.submission : s)));
      setSelected((prev) => ({ ...prev, [sub.id]: [] }));
      if (action !== 'reject') await onCatalogChanged();
      showToast(
        action === 'publish'
          ? `Published — ${data.productsCreated} product(s) are live on the website.`
          : action === 'approve'
          ? `Approved — ${data.productsCreated} draft product(s) added. Publish them from Products.`
          : 'Rejected.',
        'success'
      );
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const toggleItem = (subId: string, itemId: string) =>
    setSelected((prev) => {
      const cur = prev[subId] || [];
      return { ...prev, [subId]: cur.includes(itemId) ? cur.filter((x) => x !== itemId) : [...cur, itemId] };
    });

  const pendingCount = subs.reduce((n, s) => n + s.items.filter((i) => i.status === 'pending').length, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-serif font-bold text-stone-900 flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-[#5A6B44]" /> Bulk Product Uploads
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Share an upload link with your team or suppliers. Up to the set number of people can use one link. Their products
              come here for you to check, download, approve and publish.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="px-3 py-2 rounded-xl border border-[#C85A3E]/40 text-xs font-semibold flex items-center gap-1.5 hover:bg-[#E6D7C3] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Create link */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-2">
          <input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Link name (e.g. December sarees – shop staff)"
            className="bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 py-2.5 text-sm"
          />
          <label className="flex items-center gap-2 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3 text-xs text-stone-600">
            <Users className="w-3.5 h-3.5" /> Max people
            <input
              type="number"
              min={1}
              max={50}
              value={newMax}
              onChange={(e) => setNewMax(Number(e.target.value) || 10)}
              className="w-12 bg-transparent font-bold text-stone-900 text-sm outline-none"
            />
          </label>
          <button
            type="button"
            onClick={createLink}
            className="px-4 py-2.5 rounded-xl bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#48573A]"
          >
            <Link2 className="w-4 h-4" /> Create Upload Link
          </button>
        </div>

        {/* Links */}
        {links.length > 0 && (
          <div className="mt-5 space-y-2">
            {links.map((l) => (
              <div key={l.token} className="border border-[#C85A3E]/40 rounded-xl p-3 flex flex-col md:flex-row md:items-center gap-3 text-xs">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-stone-900 text-sm">{l.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        l.active ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-[#E6D7C3] text-stone-500 border-[#C85A3E]/40'
                      }`}
                    >
                      {l.active ? 'Active' : 'Closed'}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-stone-500 truncate">{linkUrl(l.token)}</div>
                  <div className="text-stone-600 mt-1">
                    <Users className="inline w-3 h-3 mr-1" />
                    {l.users.length}/{l.maxUsers} people
                    {l.users.length > 0 && <span className="text-stone-400"> · {l.users.map((u) => u.name).join(', ')}</span>}
                  </div>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(linkUrl(l.token));
                      showToast('Link copied', 'success');
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-[#C85A3E]/40 hover:bg-[#E6D7C3] flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Please upload products for Sree Sathya Sai Silks here: ${linkUrl(l.token)}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 rounded-lg border border-emerald-200 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 flex items-center gap-1"
                  >
                    <Send className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleLink(l)}
                    className="px-2.5 py-1.5 rounded-lg border border-[#C85A3E]/40 hover:bg-[#E6D7C3] flex items-center gap-1 cursor-pointer"
                  >
                    {l.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {l.active ? 'Close link' : 'Re-open'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submissions */}
      <div className="bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h3 className="font-serif font-bold text-stone-900">
            Uploaded Products <span className="text-xs font-sans text-amber-700">({pendingCount} waiting for review)</span>
          </h3>
          <div className="flex flex-wrap gap-2 text-xs">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="border border-[#C85A3E]/60 rounded-xl px-2.5 py-1.5 bg-[#E6D7C3]"
            >
              <option value="pending">Waiting for review</option>
              <option value="all">All uploads</option>
            </select>
            <select
              value={personFilter}
              onChange={(e) => setPersonFilter(e.target.value)}
              className="border border-[#C85A3E]/60 rounded-xl px-2.5 py-1.5 bg-[#E6D7C3]"
            >
              <option value="all">All people</option>
              {people.map(([phone, name]) => (
                <option key={phone} value={phone}>
                  {name} ({phone})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!visibleSubs.length}
              onClick={() => downloadCsv(visibleSubs, `bulk-uploads-${new Date().toISOString().slice(0, 10)}.csv`)}
              className="px-3 py-1.5 rounded-xl border border-[#C85A3E]/60 flex items-center gap-1 hover:bg-[#E6D7C3] disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download (Excel/CSV)
            </button>
          </div>
        </div>

        {!loading && visibleSubs.length === 0 && (
          <p className="text-sm text-stone-500 py-8 text-center">No uploads here yet.</p>
        )}

        {visibleSubs.map((s) => {
          const isOpen = openId === s.id;
          const sel = selected[s.id] || [];
          const waiting = s.items.filter((i) => i.status === 'pending').length;
          return (
            <div key={s.id} className="border border-[#C85A3E]/40 rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : s.id)}
                className="w-full p-4 flex flex-col sm:flex-row sm:items-center gap-3 text-left hover:bg-[#E6D7C3] cursor-pointer"
              >
                <div className="flex -space-x-2">
                  {s.items.slice(0, 4).map((i) => (
                    <img key={i.id} src={optimizedImageUrl(i.image || '', 320)} alt="" className="w-10 h-12 object-cover rounded-lg border-2 border-white" />
                  ))}
                </div>
                <div className="flex-1 text-xs">
                  <div className="font-semibold text-sm text-stone-900">
                    {s.submitter.name} <span className="font-normal text-stone-500">· {s.submitter.phone}</span>
                  </div>
                  <div className="text-stone-500">
                    {s.items.length} item(s) · {new Date(s.createdAt).toLocaleString('en-IN')} · {s.linkLabel} · {s.id}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    waiting ? STATUS_STYLE.pending : 'bg-[#E6D7C3] text-stone-600 border-[#C85A3E]/40'
                  }`}
                >
                  {waiting ? `${waiting} waiting` : 'Reviewed'}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-[#C85A3E]/40 p-4 space-y-4 bg-[#E6D7C3]">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {s.items.map((i) => (
                      <label
                        key={i.id}
                        className={`bg-[#F2E9DC] rounded-xl border p-2 text-xs space-y-1.5 cursor-pointer ${
                          sel.includes(i.id) ? 'border-[#5A6B44] ring-2 ring-[#5A6B44]/10' : 'border-[#C85A3E]/40'
                        }`}
                      >
                        <div className="relative">
                          <img src={optimizedImageUrl(i.image || '', 320)} alt={i.title} className="w-full aspect-[3/4] object-cover rounded-lg" />
                          {i.status !== 'published' && (
                            <input
                              type="checkbox"
                              checked={sel.includes(i.id)}
                              onChange={() => toggleItem(s.id, i.id)}
                              className="absolute top-2 left-2 w-4 h-4"
                            />
                          )}
                          <span className={`absolute top-2 right-2 px-1.5 py-0.5 rounded-full text-[9px] font-bold border ${STATUS_STYLE[i.status]}`}>
                            {STATUS_LABEL[i.status]}
                          </span>
                        </div>
                        <div className="font-semibold text-stone-900 line-clamp-2">{i.title}</div>
                        <div className="text-stone-500">
                          {i.category}
                          {i.colour ? ` · ${i.colour}` : ''}
                        </div>
                        <div>
                          <span className="font-bold text-stone-900">₹{i.price.toLocaleString('en-IN')}</span>{' '}
                          {i.mrp > i.price && <span className="line-through text-stone-400">₹{i.mrp.toLocaleString('en-IN')}</span>}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(i.sizes.length ? i.sizes : ['Free Size']).map((sz) => (
                            <span key={sz} className="px-1.5 py-0.5 rounded bg-[#E6D7C3] text-[10px] font-semibold">
                              {sz}
                            </span>
                          ))}
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-stone-500 mr-auto">
                      {sel.length ? `${sel.length} selected` : 'Nothing selected — actions apply to all items'}
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadCsv([s], `${s.id}-${s.submitter.name}.csv`)}
                      className="px-3 py-2 rounded-xl border border-[#C85A3E]/60 bg-[#F2E9DC] flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                    <button
                      type="button"
                      disabled={busy === s.id}
                      onClick={() => decide(s, 'reject')}
                      className="px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={busy === s.id}
                      onClick={() => decide(s, 'approve')}
                      className="px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-800 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve (draft)
                    </button>
                    <button
                      type="button"
                      disabled={busy === s.id}
                      onClick={() => decide(s, 'publish')}
                      className="px-4 py-2 rounded-xl bg-[#5A6B44] text-white font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <UploadCloud className="w-3.5 h-3.5" /> Approve &amp; Publish
                    </button>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    Items with the same title become one product with colour and size options.
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
