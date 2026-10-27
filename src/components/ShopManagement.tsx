'use client';

import React, { useEffect, useMemo, useState } from 'react';
import LoadError, { readList } from './LoadError';
import { SLOT_LABELS } from './ItemGrid';

interface ShopItem { itemId: string; price: number | null }
interface Shop {
  id: string;
  name: string;
  keeper?: string | null;
  greeting?: string | null;
  classFocus?: string | null;
  sortOrder?: number | null;
  items: ShopItem[];
}
interface CatalogItem { id: string; name: string; value: number; equipSlot?: string | null; scalingStat?: string | null; requiredLevel?: number | null }

const FOCUS: Record<string, string> = { '': 'General', guerrero: 'Guerrero', mago: 'Mago', asesino: 'Asesino' };
const EMPTY: Shop = { id: '', name: '', keeper: '', greeting: '', classFocus: '', sortOrder: 0, items: [] };
const input = 'w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500';

export default function ShopManagement() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [form, setForm] = useState<Shop>(EMPTY);
  const [isNew, setIsNew] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const load = async () => {
    try {
      setLoadError(null);
      const [s, c] = await Promise.all([readList<Shop>(await fetch('/api/shops')), readList<CatalogItem>(await fetch('/api/items'))]);
      setShops(s);
      setCatalog(c.sort((a, b) => (a.value ?? 0) - (b.value ?? 0)));
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selected = useMemo(() => new Map(form.items.map((i) => [i.itemId, i])), [form.items]);

  const toggleItem = (id: string) => {
    setForm((f) => ({
      ...f,
      items: selected.has(id) ? f.items.filter((i) => i.itemId !== id) : [...f.items, { itemId: id, price: null }],
    }));
  };

  const setPrice = (id: string, price: string) => {
    setForm((f) => ({
      ...f,
      items: f.items.map((i) => (i.itemId === id ? { ...i, price: price === '' ? null : Math.max(0, Number(price)) } : i)),
    }));
  };

  const edit = (s: Shop) => {
    setForm({ ...s, keeper: s.keeper ?? '', greeting: s.greeting ?? '', classFocus: s.classFocus ?? '' });
    setIsNew(false);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch('/api/shops', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setSaving(false);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.details ?? err.error ?? 'Error al guardar');
      return;
    }
    setIsNew(false);
    await load();
  };

  const remove = async (id: string) => {
    if (!confirm('¿Borrar esta tienda?')) return;
    await fetch(`/api/shops?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    setForm(EMPTY);
    setIsNew(true);
    await load();
  };

  const visibleCatalog = catalog.filter((c) => c.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-6">
      <LoadError message={loadError} onRetry={load} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 space-y-2 h-fit">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-indigo-400">Tiendas ({shops.length})</h2>
            <button onClick={() => { setForm(EMPTY); setIsNew(true); }} className="text-xs bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded">Nueva</button>
          </div>
          {shops.map((s) => (
            <button
              key={s.id}
              onClick={() => edit(s)}
              className={`w-full text-left p-3 rounded border transition ${form.id === s.id && !isNew ? 'border-indigo-500 bg-indigo-500/10' : 'border-zinc-800 hover:border-zinc-600'}`}
            >
              <div className="font-medium text-white">{s.name}</div>
              <div className="text-xs text-zinc-400">{s.keeper} · {FOCUS[s.classFocus ?? ''] ?? 'General'} · {s.items.length} ítems</div>
            </button>
          ))}
        </section>

        <form onSubmit={save} className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-5 space-y-4">
          <h2 className="text-lg font-bold text-indigo-400">{isNew ? 'Nueva tienda' : `Editar: ${form.name}`}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">ID</label>
              <input className={input} required disabled={!isNew} value={form.id} placeholder="ej: forja_orvan" onChange={(e) => setForm({ ...form, id: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
              <input className={input} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Quién atiende</label>
              <input className={input} value={form.keeper ?? ''} onChange={(e) => setForm({ ...form, keeper: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Para qué rama</label>
              <select className={input} value={form.classFocus ?? ''} onChange={(e) => setForm({ ...form, classFocus: e.target.value })}>
                {Object.entries(FOCUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-zinc-400 mb-1">Saludo (lo que dice al hablarle)</label>
              <textarea className={input} rows={2} value={form.greeting ?? ''} onChange={(e) => setForm({ ...form, greeting: e.target.value })} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-zinc-400">Qué vende ({form.items.length}) · precio vacío = valor del ítem · se vende al jugador a la mitad</label>
              <input className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs" placeholder="Buscar ítem..." value={filter} onChange={(e) => setFilter(e.target.value)} />
            </div>
            <div className="max-h-96 overflow-y-auto border border-zinc-800 rounded divide-y divide-zinc-800">
              {visibleCatalog.map((c) => {
                const sel = selected.get(c.id);
                return (
                  <div key={c.id} className={`flex items-center gap-3 px-3 py-2 text-sm ${sel ? 'bg-indigo-500/10' : ''}`}>
                    <input type="checkbox" checked={!!sel} onChange={() => toggleItem(c.id)} />
                    <span className="flex-1 text-zinc-100">{c.name}</span>
                    <span className="text-xs text-zinc-500 w-36">{SLOT_LABELS[c.equipSlot ?? 'none'] ?? ''}{(c.requiredLevel ?? 1) > 1 ? ` · Nv ${c.requiredLevel}` : ''}</span>
                    <span className="text-xs text-amber-300 w-16 text-right">{c.value} oro</span>
                    <input
                      type="number"
                      min={0}
                      disabled={!sel}
                      value={sel?.price ?? ''}
                      placeholder="precio"
                      onChange={(e) => setPrice(c.id, e.target.value)}
                      className="w-20 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs disabled:opacity-30"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 rounded text-sm font-medium">
              {saving ? 'Guardando...' : 'Guardar tienda'}
            </button>
            {!isNew && (
              <button type="button" onClick={() => remove(form.id)} className="bg-zinc-800 hover:bg-red-900 text-red-300 px-4 py-2 rounded text-sm">Borrar</button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
