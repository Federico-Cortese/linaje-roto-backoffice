'use client';

import { useState, useEffect } from 'react';

// Interfaz TypeScript para las habilidades
export interface Skill {
  id: string;
  name: string;
  description?: string;
  classType: string;
  skillType: string;
  mpCost: number;
  tpCost: number;
  tpGenerated: number;
  power: number;
  scalingStat: string;
  requiredBranchLevel: number;
  requiredClassId?: string | null;
  icon?: string;
}

interface ClassOption {
  id: string;
  name: string;
  tier: number;
}

export default function SkillManagement() {
  // Tipamos el estado como Skill[] para corregir el error TS2345
  const [skills, setSkills] = useState<Skill[]>([]);
  const [classOptions, setClassOptions] = useState<ClassOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    description: '',
    classType: 'guerrero',
    skillType: 'basico',
    mpCost: 0,
    tpCost: 0,
    tpGenerated: 10,
    power: 10,
    scalingStat: 'fuerza',
    requiredBranchLevel: 1,
    requiredClassId: '',
  });

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/skills');
      const data = await res.json();
      if (Array.isArray(data)) setSkills(data);
    } catch (e) {
      console.error(e);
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

  const className = (id?: string | null) =>
    id ? classOptions.find((c) => c.id === id)?.name ?? id : 'General';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/skills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formData, requiredClassId: formData.requiredClassId || null }),
    });

    if (res.ok) {
      fetchSkills();
      setFormData({
        id: '',
        name: '',
        description: '',
        classType: 'guerrero',
        skillType: 'basico',
        mpCost: 0,
        tpCost: 0,
        tpGenerated: 10,
        power: 10,
        scalingStat: 'fuerza',
        requiredBranchLevel: 1,
        requiredClassId: '',
      });
    } else {
      alert('Error al guardar la habilidad');
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulario de Alta */}
      <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md space-y-4 text-zinc-100">
        <h2 className="text-lg font-bold border-b border-zinc-800 pb-2 text-indigo-400">Registrar Nueva Habilidad</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">ID Único</label>
            <input
              placeholder="ej: warrior_basic"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
            <input
              placeholder="ej: Mandoble Pesado"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Rama de Clase</label>
            <select
              value={formData.classType}
              onChange={(e) => setFormData({ ...formData, classType: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 capitalize"
            >
              <option value="guerrero">Guerrero</option>
              <option value="mago">Mago</option>
              <option value="asesino">Asesino</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Tipo de Movimiento</label>
            <select
              value={formData.skillType}
              onChange={(e) => setFormData({ ...formData, skillType: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 capitalize"
            >
              <option value="basico">Ataque Básico</option>
              <option value="tecnica">Técnica (Gasta PT)</option>
              <option value="magia">Magia (Gasta PM)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Escala con</label>
            <select
              value={formData.scalingStat}
              onChange={(e) => setFormData({ ...formData, scalingStat: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 capitalize"
            >
              <option value="fuerza">Fuerza</option>
              <option value="magia">Mente / Magia</option>
              <option value="agilidad">Agilidad</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Poder Base</label>
            <input
              type="number"
              value={formData.power}
              onChange={(e) => setFormData({ ...formData, power: Number(e.target.value) })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Costo PT</label>
            <input
              type="number"
              value={formData.tpCost}
              onChange={(e) => setFormData({ ...formData, tpCost: Number(e.target.value) })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Costo PM</label>
            <input
              type="number"
              value={formData.mpCost}
              onChange={(e) => setFormData({ ...formData, mpCost: Number(e.target.value) })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Nivel de rama requerido</label>
            <input
              type="number"
              min={1}
              value={formData.requiredBranchLevel}
              onChange={(e) => setFormData({ ...formData, requiredBranchLevel: Number(e.target.value) })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Clase exclusiva</label>
            <select
              value={formData.requiredClassId}
              onChange={(e) => setFormData({ ...formData, requiredClassId: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            >
              <option value="">General (cualquier clase)</option>
              {classOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (evolución {c.tier})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">PT Generados</label>
            <input
              type="number"
              value={formData.tpGenerated}
              onChange={(e) => setFormData({ ...formData, tpGenerated: Number(e.target.value) })}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Descripción</label>
          <textarea
            placeholder="Descripción del movimiento..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 h-20"
          />
        </div>

        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-5 py-2 rounded text-sm transition-colors"
        >
          Guardar Habilidad
        </button>
      </form>

      {/* Tabla de Habilidades Cargadas */}
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-bold text-zinc-100 mb-4">Habilidades Registradas ({skills.length})</h2>
        {loading ? (
          <p className="text-zinc-500 text-sm">Cargando habilidades...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-zinc-300 text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="p-2">ID</th>
                  <th className="p-2">Nombre</th>
                  <th className="p-2">Clase</th>
                  <th className="p-2">Tipo</th>
                  <th className="p-2">Escala</th>
                  <th className="p-2">Costo</th>
                  <th className="p-2">Gen. PT</th>
                  <th className="p-2">Rama Nv</th>
                  <th className="p-2">Clase</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s.id} className="border-b border-zinc-800/60 hover:bg-zinc-800/40">
                    <td className="p-2 font-mono text-indigo-400">{s.id}</td>
                    <td className="p-2 font-semibold text-white">{s.name}</td>
                    <td className="p-2 capitalize">{s.classType}</td>
                    <td className="p-2 capitalize">{s.skillType}</td>
                    <td className="p-2 capitalize">{s.scalingStat}</td>
                    <td className="p-2">
                      {s.tpCost > 0 ? `${s.tpCost} PT` : s.mpCost > 0 ? `${s.mpCost} PM` : 'Gratis'}
                    </td>
                    <td className="p-2 text-emerald-400">+{s.tpGenerated} PT</td>
                    <td className="p-2">{s.requiredBranchLevel ?? 1}</td>
                    <td className="p-2">{className(s.requiredClassId)}</td>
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