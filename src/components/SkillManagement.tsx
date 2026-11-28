'use client';

import { useState, useEffect, useMemo } from 'react';
import LoadError, { readList } from './LoadError';
import { ELEMENT_OPTIONS } from '@/lib/elements';

interface SkillEffect {
  type: string;
  value?: number;
  turns?: number;
}

export interface Skill {
  id: string;
  name: string;
  description?: string;
  classType: string;
  skillType: string;
  category?: string | null;
  mpCost: number;
  tpCost: number;
  tpGenerated: number;
  power: number;
  scalingStat: string;
  requiredBranchLevel: number;
  requiredClassId?: string | null;
  requiredSkillId?: string | null;
  requiredSkillLevel?: number | null;
  hits?: number | null;
  effects?: SkillEffect[] | null;
  element?: string | null;
  icon?: string;
}

// Qué significa el Poder según el tipo de habilidad
const CATEGORIES: Record<string, { label: string; power: string; help: string }> = {
  ofensiva: { label: 'Ofensiva', power: 'Daño base', help: 'Hace daño. Los efectos de la lista se aplican al pegar, cada uno con su propio valor.' },
  estado: { label: 'Efecto de estado', power: 'Fuerza del 1er efecto', help: 'No hace daño directo. El Poder es la fuerza del primer efecto (ej. daño del veneno por turno o % de probabilidad de aturdir).' },
  potenciacion: { label: 'Potenciación', power: '% del 1er efecto', help: 'Te mejora a vos. El Poder es el % del primer efecto (ej. +20% de daño físico).' },
  recuperacion: { label: 'Recuperación', power: '% que recupera', help: 'Te cura vida o maná. El Poder es el % del máximo que recupera el primer efecto.' },
};

// Efectos que entiende el juego. Valor: qué significa el número.
const EFFECTS: Record<string, { label: string; value: string; turns: boolean; group: string }> = {
  veneno: { label: 'Veneno', value: 'daño por turno', turns: true, group: 'Al enemigo' },
  quemadura: { label: 'Quemadura (además no puede regenerarse)', value: 'daño por turno', turns: true, group: 'Al enemigo' },
  sangrado: { label: 'Sangrado', value: '% de su vida máx. por turno', turns: true, group: 'Al enemigo' },
  vampirico: { label: 'Maldición vampírica (te pasa su vida)', value: 'daño por turno', turns: true, group: 'Al enemigo' },
  debilitado: { label: 'Debilitado (pega menos)', value: '% menos ataque', turns: true, group: 'Al enemigo' },
  quebrado: { label: 'Quebrado (menos defensa)', value: '% menos defensa', turns: true, group: 'Al enemigo' },
  ralentizado: { label: 'Ralentizado (esquiva menos)', value: 'puntos menos de evasión', turns: true, group: 'Al enemigo' },
  marcado: { label: 'Marcado (recibe más daño)', value: '% más de daño recibido', turns: true, group: 'Al enemigo' },
  cegado: { label: 'Cegado (falla más)', value: '% de fallar', turns: true, group: 'Al enemigo' },
  aturdir: { label: 'Aturdir (pierde el turno)', value: '% de probabilidad', turns: true, group: 'Al enemigo' },
  fuerza: { label: 'Fuerza (más daño físico)', value: '%', turns: true, group: 'A vos' },
  poder_arcano: { label: 'Poder arcano (más daño mágico)', value: '%', turns: true, group: 'A vos' },
  guardia: { label: 'Guardia (recibís menos daño)', value: '% menos daño', turns: true, group: 'A vos' },
  evasion: { label: 'Evasión', value: 'puntos de evasión', turns: true, group: 'A vos' },
  critico: { label: 'Crítico', value: 'puntos de crítico', turns: true, group: 'A vos' },
  furia: { label: 'Furia (más daño, pero recibís más)', value: '% más daño (recibís la mitad de eso extra)', turns: true, group: 'A vos' },
  regeneracion: { label: 'Regeneración', value: '% de vida máx. por turno', turns: true, group: 'A vos' },
  flujo_mana: { label: 'Flujo de maná', value: '% de maná máx. por turno', turns: true, group: 'A vos' },
  escudo: { label: 'Escudo (absorbe daño)', value: 'puntos (+ estadística x1.5)', turns: true, group: 'A vos' },
  espinas: { label: 'Espinas (devuelve daño)', value: '% del daño recibido', turns: true, group: 'A vos' },
  contraataque: { label: 'Contraataque al esquivar', value: '% de tu ataque básico', turns: true, group: 'A vos' },
  curar: { label: 'Curar vida', value: '% de vida máx.', turns: false, group: 'Al instante' },
  restaurar_mp: { label: 'Recuperar maná', value: '% de maná máx.', turns: false, group: 'Al instante' },
  purificar: { label: 'Purificar (quita veneno y males)', value: '-', turns: false, group: 'Al instante' },
  disipar: { label: 'Disipar (le saca sus mejoras al enemigo)', value: '-', turns: false, group: 'Al instante' },
  robo_vida: { label: 'Robo de vida', value: '% del daño', turns: false, group: 'Al pegar' },
  robo_mana: { label: 'Robo de maná', value: '% del daño', turns: false, group: 'Al pegar' },
  perforante: { label: 'Perforante (ignora defensa)', value: '% de defensa ignorada', turns: false, group: 'Al pegar' },
  ejecucion: { label: 'Ejecución (más daño si está malherido)', value: '% extra con menos de 35% de vida', turns: false, group: 'Al pegar' },
  critico_seguro: { label: 'Siempre crítico', value: '-', turns: false, group: 'Al pegar' },
  certero: { label: 'No puede fallar', value: '-', turns: false, group: 'Al pegar' },
  hibrido: { label: 'Híbrido (suma Mente al daño)', value: '% de la Mente', turns: false, group: 'Al pegar' },
  consumir_pt: { label: 'Gasta todos tus PT', value: '% de daño extra cada 100 PT', turns: false, group: 'Al pegar' },
  botin: { label: 'Botín (más oro si lo mata)', value: '% más de oro', turns: false, group: 'Al pegar' },
};

const EMPTY_FORM = {
  id: '',
  name: '',
  description: '',
  classType: 'guerrero',
  skillType: 'tecnica',
  category: 'ofensiva',
  mpCost: 0,
  tpCost: 0,
  tpGenerated: 10,
  power: 10,
  scalingStat: 'fuerza',
  requiredBranchLevel: 1,
  requiredClassId: '',
  requiredSkillId: '',
  requiredSkillLevel: 2,
  hits: 1,
  effects: [] as SkillEffect[],
  element: '',
};

interface ClassOption {
  id: string;
  name: string;
  tier: number;
}

const input = 'w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500';

function describeEffects(s: Skill): string {
  const parts = (s.effects ?? []).map((e, i) => {
    const info = EFFECTS[e.type];
    const value = s.category !== 'ofensiva' && i === 0 ? s.power : e.value;
    return `${info?.label.split(' (')[0] ?? e.type}${info && info.value !== '-' ? ` ${value}` : ''}${e.turns ? ` (${e.turns}t)` : ''}`;
  });
  if ((s.hits ?? 1) > 1) parts.unshift(`${s.hits} golpes`);
  return parts.join(' · ') || '—';
}

export default function SkillManagement() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [classOptions, setClassOptions] = useState<ClassOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [branchFilter, setBranchFilter] = useState('todas');

  const editSkill = (s: Skill) => {
    setFormData({
      ...EMPTY_FORM,
      ...s,
      description: s.description ?? '',
      category: s.category ?? 'ofensiva',
      requiredClassId: s.requiredClassId ?? '',
      requiredSkillId: s.requiredSkillId ?? '',
      requiredSkillLevel: s.requiredSkillLevel ?? 2,
      hits: s.hits ?? 1,
      element: s.element ?? '',
      effects: (s.effects ?? []).map((e) => ({ type: e.type, value: e.value ?? 0, turns: e.turns ?? 0 })),
    });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fetchSkills = async () => {
    setLoading(true);
    try {
      setLoadError(null);
      setSkills(await readList(await fetch('/api/skills')));
    } catch (e) {
      console.error(e);
      setLoadError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
    fetch('/api/classes')
      .then((res) => res.json())
      .then((data) => Array.isArray(data) && setClassOptions(data))
      .catch(console.error);
  }, []);

  const className = (id?: string | null) => (id ? classOptions.find((c) => c.id === id)?.name ?? id : 'General');

  const setEffect = (index: number, patch: Partial<SkillEffect>) =>
    setFormData((f) => ({ ...f, effects: f.effects.map((e, i) => (i === index ? { ...e, ...patch } : e)) }));
  const addEffect = () => setFormData((f) => ({ ...f, effects: [...f.effects, { type: 'veneno', value: 5, turns: 3 }] }));
  const removeEffect = (index: number) => setFormData((f) => ({ ...f, effects: f.effects.filter((_, i) => i !== index) }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/skills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, requiredClassId: formData.requiredClassId || null, requiredSkillId: formData.requiredSkillId || null }),
    });
    if (res.ok) {
      fetchSkills();
      setFormData(EMPTY_FORM);
      setEditing(false);
    } else {
      const err = await res.json().catch(() => ({}));
      alert(err.details ?? err.error ?? 'Error al guardar la habilidad');
    }
  };

  const visible = useMemo(
    () =>
      skills
        .filter((s) => branchFilter === 'todas' || s.classType === branchFilter)
        .sort((a, b) => a.classType.localeCompare(b.classType) || (a.requiredBranchLevel ?? 1) - (b.requiredBranchLevel ?? 1) || a.skillType.localeCompare(b.skillType)),
    [skills, branchFilter]
  );

  const cat = CATEGORIES[formData.category] ?? CATEGORIES.ofensiva;
  const groups = Array.from(new Set(Object.values(EFFECTS).map((e) => e.group)));

  return (
    <div className="space-y-6">
      <LoadError message={loadError} onRetry={fetchSkills} />
      <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md space-y-4 text-zinc-100">
        <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-indigo-400">{editing ? `Editar habilidad: ${formData.name}` : 'Registrar Nueva Habilidad'}</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">ID Único</label>
            <input placeholder="ej: warrior_basic" value={formData.id} disabled={editing} onChange={(e) => setFormData({ ...formData, id: e.target.value })} className={`${input} font-mono`} required />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
            <input placeholder="ej: Mandoble Pesado" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={input} required />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Rama</label>
            <select value={formData.classType} onChange={(e) => setFormData({ ...formData, classType: e.target.value })} className={input}>
              <option value="guerrero">Guerrero</option>
              <option value="mago">Mago</option>
              <option value="asesino">Asesino</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Movimiento</label>
            <select value={formData.skillType} onChange={(e) => setFormData({ ...formData, skillType: e.target.value })} className={input}>
              <option value="basico">Ataque básico</option>
              <option value="tecnica">Técnica (gasta PT)</option>
              <option value="magia">Magia (gasta PM)</option>
              <option value="ulti">Ulti (viene con la clase; 100+ PT, gasta todos)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Tipo de habilidad</label>
            <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className={input}>
              {Object.entries(CATEGORIES).map(([id, c]) => <option key={id} value={id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Tipo de daño (debilidades: +50%)</label>
            <select value={formData.element ?? ''} onChange={(e) => setFormData({ ...formData, element: e.target.value })} className={input}>
              <option value="">Neutro</option>
              {Object.entries(ELEMENT_OPTIONS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Escala con</label>
            <select value={formData.scalingStat} onChange={(e) => setFormData({ ...formData, scalingStat: e.target.value })} className={input}>
              <option value="fuerza">Fuerza</option>
              <option value="magia">Mente / Magia</option>
              <option value="agilidad">Agilidad</option>
              <option value="todas">Todas (Héroe)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Poder ({cat.power})</label>
            <input type="number" value={formData.power} onChange={(e) => setFormData({ ...formData, power: Number(e.target.value) })} className={input} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Golpes</label>
            <input type="number" min={1} value={formData.hits} onChange={(e) => setFormData({ ...formData, hits: Number(e.target.value) })} className={input} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Costo PT</label>
              <input type="number" value={formData.tpCost} onChange={(e) => setFormData({ ...formData, tpCost: Number(e.target.value) })} className={input} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Costo PM</label>
              <input type="number" value={formData.mpCost} onChange={(e) => setFormData({ ...formData, mpCost: Number(e.target.value) })} className={input} />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Genera PT</label>
              <input type="number" value={formData.tpGenerated} onChange={(e) => setFormData({ ...formData, tpGenerated: Number(e.target.value) })} className={input} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nivel de rama requerido (1 a 4)</label>
            <input type="number" min={1} max={4} value={formData.requiredBranchLevel} onChange={(e) => setFormData({ ...formData, requiredBranchLevel: Number(e.target.value) })} className={input} />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Clase exclusiva</label>
            <select value={formData.requiredClassId} onChange={(e) => setFormData({ ...formData, requiredClassId: e.target.value })} className={input}>
              <option value="">General (cualquier clase)</option>
              {classOptions.map((c) => <option key={c.id} value={c.id}>{c.name} (evolución {c.tier})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Requiere antes (árbol)</label>
            <div className="flex gap-2">
              <select value={formData.requiredSkillId ?? ''} onChange={(e) => setFormData({ ...formData, requiredSkillId: e.target.value })} className={input}>
                <option value="">Nada (solo el nivel de rama)</option>
                {skills.filter((o) => o.classType === formData.classType && o.id !== formData.id && o.skillType !== 'ulti').map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
              <select value={formData.requiredSkillLevel ?? 2} onChange={(e) => setFormData({ ...formData, requiredSkillLevel: Number(e.target.value) })} className={input + ' w-28'} disabled={!formData.requiredSkillId}>
                {[1, 2, 3].map((n) => <option key={n} value={n}>Nv {n}</option>)}
              </select>
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-400 bg-zinc-950 border border-zinc-800 rounded p-3">{cat.help}</p>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-zinc-400">Efectos ({formData.effects.length}) · el nivel de la habilidad mejora todos los valores un 25% por nivel</label>
            <button type="button" onClick={addEffect} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded">+ Agregar efecto</button>
          </div>
          {formData.effects.map((ef, i) => {
            const info = EFFECTS[ef.type];
            const fromPower = formData.category !== 'ofensiva' && i === 0;
            return (
              <div key={i} className="grid grid-cols-12 gap-2 items-end bg-zinc-950 border border-zinc-800 rounded p-2">
                <div className="col-span-6">
                  <label className="block text-[11px] text-zinc-500 mb-1">Efecto {i + 1}{fromPower ? ' (su valor es el Poder)' : ''}</label>
                  <select value={ef.type} onChange={(e) => setEffect(i, { type: e.target.value })} className={input}>
                    {groups.map((g) => (
                      <optgroup key={g} label={g}>
                        {Object.entries(EFFECTS).filter(([, v]) => v.group === g).map(([id, v]) => <option key={id} value={id}>{v.label}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div className="col-span-3">
                  <label className="block text-[11px] text-zinc-500 mb-1">Valor: {info?.value ?? ''}</label>
                  <input type="number" disabled={fromPower || info?.value === '-'} value={fromPower ? formData.power : ef.value ?? 0} onChange={(e) => setEffect(i, { value: Number(e.target.value) })} className={`${input} disabled:opacity-40`} />
                </div>
                <div className="col-span-2">
                  <label className="block text-[11px] text-zinc-500 mb-1">Turnos</label>
                  <input type="number" disabled={!info?.turns} value={ef.turns ?? 0} onChange={(e) => setEffect(i, { turns: Number(e.target.value) })} className={`${input} disabled:opacity-40`} />
                </div>
                <button type="button" onClick={() => removeEffect(i)} className="col-span-1 text-xs bg-zinc-800 hover:bg-red-900 text-red-300 py-2 rounded">✕</button>
              </div>
            );
          })}
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Descripción</label>
          <textarea placeholder="Qué la hace única..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className={`${input} h-20`} />
        </div>

        <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2 rounded text-sm transition-colors">
          {editing ? 'Guardar cambios' : 'Guardar Habilidad'}
        </button>
        {editing && (
          <button type="button" onClick={() => { setFormData(EMPTY_FORM); setEditing(false); }} className="ml-3 text-sm text-zinc-400 hover:text-zinc-200">
            Cancelar
          </button>
        )}
      </form>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-zinc-100">Habilidades Registradas ({visible.length})</h2>
          <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-sm">
            <option value="todas">Todas las ramas</option>
            <option value="guerrero">Guerrero</option>
            <option value="mago">Mago</option>
            <option value="asesino">Asesino</option>
          </select>
        </div>
        {loading ? (
          <p className="text-zinc-500 text-sm">Cargando habilidades...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-zinc-300 text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="p-2">Nombre</th>
                  <th className="p-2">Rama</th>
                  <th className="p-2">Nv</th>
                  <th className="p-2">Movimiento</th>
                  <th className="p-2">Tipo</th>
                  <th className="p-2">Poder</th>
                  <th className="p-2">Costo</th>
                  <th className="p-2">Clase</th>
                  <th className="p-2">Efectos</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={s.id} className="border-b border-zinc-800/60 hover:bg-zinc-800/40">
                    <td className="p-2"><div className="font-semibold text-white">{s.name}</div><div className="font-mono text-[11px] text-indigo-400">{s.id}</div></td>
                    <td className="p-2 capitalize">{s.classType}</td>
                    <td className="p-2">{s.requiredBranchLevel ?? 1}</td>
                    <td className="p-2 capitalize">{s.skillType}</td>
                    <td className="p-2 text-xs">{CATEGORIES[s.category ?? 'ofensiva']?.label}{s.element ? <div className="text-emerald-400/80">{ELEMENT_OPTIONS[s.element] ?? s.element}</div> : null}</td>
                    <td className="p-2">{s.power}</td>
                    <td className="p-2 whitespace-nowrap">{s.tpCost > 0 ? `${s.tpCost} PT` : s.mpCost > 0 ? `${s.mpCost} PM` : 'Gratis'}</td>
                    <td className="p-2 text-xs">{className(s.requiredClassId)}{s.requiredSkillId ? <div className="text-zinc-500">Requiere {skills.find((o) => o.id === s.requiredSkillId)?.name ?? s.requiredSkillId} Nv {s.requiredSkillLevel ?? 2}</div> : null}</td>
                    <td className="p-2 text-xs">{describeEffects(s)}</td>
                    <td className="p-2 text-right">
                      <button onClick={() => editSkill(s)} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded">Editar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
