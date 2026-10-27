'use client';

import React, { Fragment, useState } from 'react';

export interface Item {
  id: string;
  name: string;
  typeId: number;
  typeName?: string;
  image?: string | null;
  value: number;
  atk: number;
  def: number;
  fuerza: number;
  mente: number;
  agilidad: number;
  hp: number;
  mp: number;
  passiveEffect?: string | null;
  description?: string | null;
  equipSlot?: string | null;
  scalingStat?: string | null;
  requiredLevel?: number | null;
}

export const SLOT_LABELS: Record<string, string> = {
  none: 'No equipable',
  weapon: 'Arma (mano)',
  shield: 'Escudo (mano izq.)',
  head: 'Casco',
  chest: 'Pechera',
  legs: 'Pantalones',
  feet: 'Botas',
  accessory: 'Accesorio / anillo',
  material: 'Material (misiones y venta)',
};

const SCALING_SHORT: Record<string, string> = { fuerza: 'STR', magia: 'INT', agilidad: 'AGI' };

interface ItemGridProps {
  items: Item[];
  totalItemsCount: number;
  loading: boolean;
  isSubmitting: boolean;
  deletingId: string | null;
  onEdit: (item: Item) => void;
  onDelete: (id: string) => void;
}

export default function ItemGrid({
  items,
  totalItemsCount,
  loading,
  isSubmitting,
  deletingId,
  onEdit,
  onDelete,
}: ItemGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = items.slice(startIndex, startIndex + itemsPerPage);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('UUID copiado al portapapeles');
  };

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-zinc-200">
            Listado de Ítems ({items.length})
          </h2>
        </div>

        {loading ? (
          <p className="text-sm text-zinc-500">Cargando ítems...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-zinc-500 py-4 text-center">
            {totalItemsCount === 0
              ? 'No hay ítems cargados en la base de datos.'
              : 'No se encontraron ítems que coincidan con los filtros aplicados.'}
          </p>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm text-zinc-300">
              <thead className="bg-zinc-950 text-xs text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="p-2.5 w-24">UUID</th>
                  <th className="p-2.5 w-16">Sprite</th>
                  <th className="p-2.5">Nombre</th>
                  <th className="p-2.5">Tipo</th>
                  <th className="p-2.5">Stats</th>
                  <th className="p-2.5">Valor</th>
                  <th className="p-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {currentItems.map((item) => {
                  const hasExtraInfo = Boolean(item.passiveEffect || item.description);

                  return (
                    <Fragment key={item.id}>
                      <tr className="hover:bg-zinc-800/40 transition">
                        <td className="p-2.5 font-mono text-xs text-zinc-400">
                          <button
                            onClick={() => copyToClipboard(item.id)}
                            title={`Copiar UUID completo:\n${item.id}`}
                            className="hover:text-indigo-400 hover:underline transition"
                          >
                            {item.id ? item.id.substring(0, 8) : ''}...
                          </button>
                        </td>
                        <td className="p-2.5">
                          <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded flex items-center justify-center">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-8 h-8 object-contain [image-rendering:pixelated]"
                              />
                            ) : (
                              <span className="text-xs text-zinc-600">N/A</span>
                            )}
                          </div>
                        </td>
                        <td className="p-2.5 font-medium text-zinc-100">{item.name}</td>
                        <td className="p-2.5">
                          <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                            {item.typeName || 'Sin tipo'}
                          </span>
                          {item.equipSlot && item.equipSlot !== 'none' && (
                            <div className="mt-1 text-[10px] text-zinc-400">
                              {SLOT_LABELS[item.equipSlot] ?? item.equipSlot}
                              {item.scalingStat && <span className="ml-1 text-indigo-300">· escala {SCALING_SHORT[item.scalingStat] ?? item.scalingStat}</span>}
                              {(item.requiredLevel ?? 1) > 1 && <span className="ml-1 text-amber-300">· Nv {item.requiredLevel}</span>}
                            </div>
                          )}
                        </td>
                        <td className="p-2.5 text-xs text-zinc-400">
                          <div className="flex flex-wrap gap-x-2 gap-y-1">
                            {item.atk > 0 && <span className="text-red-400">ATK +{item.atk}</span>}
                            {item.def > 0 && <span className="text-blue-400">DEF +{item.def}</span>}
                            {item.fuerza > 0 && <span className="text-orange-400">STR +{item.fuerza}</span>}
                            {item.mente > 0 && <span className="text-purple-400">INT +{item.mente}</span>}
                            {item.agilidad > 0 && <span className="text-amber-400">AGI +{item.agilidad}</span>}
                            {item.hp > 0 && <span className="text-emerald-400">HP +{item.hp}</span>}
                            {item.mp > 0 && <span className="text-cyan-400">MP +{item.mp}</span>}
                            {!item.atk && !item.def && !item.fuerza && !item.mente && !item.agilidad && !item.hp && !item.mp && (
                              <span className="text-zinc-600">-</span>
                            )}
                          </div>
                        </td>
                        <td className="p-2.5 text-xs text-amber-400 font-medium">
                          {item.value}g
                        </td>
                        <td className="p-2.5 text-right space-x-2 whitespace-nowrap">
                          <button
                            disabled={isSubmitting || deletingId === item.id}
                            onClick={() => onEdit(item)}
                            className="text-xs bg-indigo-950 text-indigo-300 hover:bg-indigo-900 disabled:opacity-50 px-2.5 py-1 rounded border border-indigo-800 transition"
                          >
                            Editar
                          </button>
                          <button
                            disabled={isSubmitting || deletingId === item.id}
                            onClick={() => onDelete(item.id)}
                            className="text-xs bg-red-950 text-red-300 hover:bg-red-900 disabled:opacity-50 px-2.5 py-1 rounded border border-red-800 transition"
                          >
                            {deletingId === item.id ? 'Eliminando...' : 'Eliminar'}
                          </button>
                        </td>
                      </tr>

                      {hasExtraInfo && (
                        <tr className="bg-zinc-950/40 border-b border-zinc-800/60">
                          <td colSpan={7} className="px-2.5 pb-2.5 pt-0">
                            <div className="bg-zinc-950/80 p-2 rounded border border-zinc-800/80 text-xs space-y-1 ml-12">
                              {item.passiveEffect && (
                                <p className="text-indigo-300 font-medium">
                                  ✨ <span className="underline decoration-indigo-500/40">Pasiva:</span> {item.passiveEffect}
                                </p>
                              )}
                              {item.description && (
                                <p className="text-zinc-400 italic">
                                  💬 {item.description}
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Controles de paginación */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-between items-center pt-4 border-t border-zinc-800 mt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 rounded disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Anterior
          </button>
          
          <span className="text-xs text-zinc-400">
            Página <strong className="text-zinc-200">{currentPage}</strong> de {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 rounded disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}