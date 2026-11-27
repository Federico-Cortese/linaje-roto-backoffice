'use client';

import React, { ChangeEvent, FormEvent } from 'react';
import { SLOT_LABELS } from './ItemGrid';

export interface ItemType {
  id: number;
  name: string;
}

export interface FormDataState {
  name: string;
  typeId: number | string;
  image: string;
  value: number | string;
  atk: number | string;
  def: number | string;
  fuerza: number | string;
  mente: number | string;
  agilidad: number | string;
  hp: number | string;
  mp: number | string;
  passiveEffect: string;
  description: string;
  equipSlot: string;
  scalingStat: string;
  requiredLevel: number | string;
}

interface ItemDetailProps {
  editingId: string | null;
  formData: FormDataState;
  types: ItemType[];
  isSubmitting: boolean;
  setFormData: React.Dispatch<React.SetStateAction<FormDataState>>;
  onSubmit: (e: FormEvent) => void;
  onReset: () => void;
}

export default function ItemDetail({
  editingId,
  formData,
  types,
  isSubmitting,
  setFormData,
  onSubmit,
  onReset,
}: ItemDetailProps) {
  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  // Función para garantizar que los números no sean menores a 0
  const handleNumberChange = (field: keyof FormDataState, val: string) => {
    if (val === '') {
      setFormData((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    const num = Math.max(0, Number(val));
    setFormData((prev) => ({ ...prev, [field]: num }));
  };

  return (
    <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 h-fit shadow-md">
      <h2 className="text-lg font-semibold mb-4 text-indigo-400">
        {editingId ? 'Editar Ítem' : 'Crear Nuevo Ítem'}
      </h2>

      <form onSubmit={onSubmit} className="space-y-4">
        {editingId && (
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">UUID Identificador</label>
            <input
              type="text"
              disabled
              value={editingId}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-500 rounded px-3 py-1.5 text-xs font-mono select-all cursor-not-allowed"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre</label>
          <input
            type="text"
            required
            disabled={isSubmitting}
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Tipo</label>
            <select
              disabled={isSubmitting}
              value={formData.typeId}
              onChange={(e) => setFormData({ ...formData, typeId: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            >
              <option value="" disabled>Seleccionar tipo</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Valor (Oro)</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.value}
              onChange={(e) => handleNumberChange('value', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="col-span-1">
            <label className="block text-xs font-medium text-zinc-400 mb-1">Se equipa en</label>
            <select
              disabled={isSubmitting}
              value={formData.equipSlot}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  equipSlot: e.target.value,
                  scalingStat: e.target.value === 'weapon' ? formData.scalingStat || 'fuerza' : '',
                })
              }
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-50"
            >
              {Object.entries(SLOT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Escala con</label>
            <select
              disabled={isSubmitting || formData.equipSlot !== 'weapon'}
              value={formData.scalingStat}
              onChange={(e) => setFormData({ ...formData, scalingStat: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-40"
            >
              <option value="">—</option>
              <option value="fuerza">Fuerza</option>
              <option value="magia">Mente (magia)</option>
              <option value="agilidad">Agilidad</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Nivel mínimo</label>
            <input
              type="number"
              min="1"
              disabled={isSubmitting}
              value={formData.requiredLevel}
              onChange={(e) => handleNumberChange('requiredLevel', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1.5 text-sm text-center disabled:opacity-50"
            />
          </div>
        </div>
        <p className="text-[11px] text-zinc-500 -mt-2">
          {formData.equipSlot === 'material'
            ? 'Material: no se usa ni se equipa. Lo sueltan los enemigos y sirve para misiones o para vender.'
            : formData.equipSlot === 'none'
            ? 'Poción / consumible: Vida y Maná son lo que recupera al usarse.'
            : formData.equipSlot === 'weapon'
              ? 'Arma: su Ataque suma completo a las habilidades que escalan con esa estadística y la mitad al resto.'
              : 'Equipable: Vida y Maná suben el máximo mientras está puesto.'}
        </p>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Sprite / Imagen</label>
          <input
            type="file"
            accept="image/*"
            disabled={isSubmitting}
            onChange={handleImageUpload}
            className="w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer disabled:opacity-50"
          />
          {formData.image && (
            <div className="mt-2 flex items-center gap-3 bg-zinc-950 p-2 rounded border border-zinc-800">
              <img
                src={formData.image}
                alt="Vista previa"
                className="w-10 h-10 object-contain [image-rendering:pixelated]"
              />
              <span className="text-xs text-emerald-400">Imagen cargada</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Ataque</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.atk}
              onChange={(e) => handleNumberChange('atk', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Defensa</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.def}
              onChange={(e) => handleNumberChange('def', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Fuerza</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.fuerza}
              onChange={(e) => handleNumberChange('fuerza', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Mente</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.mente}
              onChange={(e) => handleNumberChange('mente', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Agilidad</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.agilidad}
              onChange={(e) => handleNumberChange('agilidad', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Vida (HP)</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.hp}
              onChange={(e) => handleNumberChange('hp', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Maná (MP)</label>
            <input
              type="number"
              min="0"
              disabled={isSubmitting}
              value={formData.mp}
              onChange={(e) => handleNumberChange('mp', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Efecto</label>
          <p className="text-[11px] text-zinc-500 mb-1">Separado por punto y coma: <code>cura=30</code> (% de vida máx.; Vida queda como mínimo) · <code>mana=30</code> (% de maná máx.) · <code>purifica</code> (te limpia los males) · <code>disipa</code> (le saca las mejoras al enemigo). Ej.: <code>cura=50; purifica</code>. En equipo son pasivas mientras lo tenés puesto: <code>robo_vida</code>, <code>guardia</code>, <code>fuerza</code>, <code>poder_arcano</code>, <code>flujo_mana</code>, <code>regeneracion</code>, <code>critico</code>, <code>dano_critico</code>, <code>evasion</code> (ej.: <code>critico=15; dano_critico=50</code>).</p>
          <input
            type="text"
            disabled={isSubmitting}
            value={formData.passiveEffect}
            onChange={(e) => setFormData({ ...formData, passiveEffect: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-sm disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Descripción</label>
          <textarea
            rows={2}
            disabled={isSubmitting}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-sm resize-none disabled:opacity-50"
          ></textarea>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-950 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-medium py-1.5 rounded text-sm transition flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                Guardando...
              </>
            ) : editingId ? (
              'Guardar Cambios'
            ) : (
              'Crear Ítem'
            )}
          </button>
          {editingId && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onReset}
              className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-300 font-medium px-3 py-1.5 rounded text-sm transition"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </section>
  );
}