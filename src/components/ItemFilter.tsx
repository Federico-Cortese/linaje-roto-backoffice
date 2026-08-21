'use client';

import React from 'react';
import { ItemType } from './ItemDetail';

export type StatFilterType = 'ALL' | 'atk' | 'def' | 'fuerza' | 'mente' | 'agilidad' | 'hp' | 'mp';

interface ItemFilterProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedType: string;
  setSelectedType: (val: string) => void;
  sortBy: string;
  setSortBy: (val: string) => void;
  statFilterType: StatFilterType;
  setStatFilterType: (val: StatFilterType) => void;
  statFilterValue: string;
  setStatFilterValue: (val: string) => void;
  priceCondition: 'gte' | 'lte';
  setPriceCondition: (val: 'gte' | 'lte') => void;
  priceValue: string;
  setPriceValue: (val: string) => void;
  types: ItemType[];
}

export default function ItemFilter({
  searchQuery,
  setSearchQuery,
  selectedType,
  setSelectedType,
  sortBy,
  setSortBy,
  statFilterType,
  setStatFilterType,
  statFilterValue,
  setStatFilterValue,
  priceCondition,
  setPriceCondition,
  priceValue,
  setPriceValue,
  types,
}: ItemFilterProps) {
  return (
    <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 mb-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Buscar</label>
          <input
            type="text"
            placeholder="Buscar por nombre..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Tipo</label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">Todos los tipos</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Ordenar por</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="name-asc">Nombre (A - Z)</option>
            <option value="name-desc">Nombre (Z - A)</option>
            <option value="price-asc">Precio (Menor a Mayor)</option>
            <option value="price-desc">Precio (Mayor a Menor)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-zinc-800/80">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Filtrar por Stat (Mínimo)</label>
          <div className="flex gap-2">
            <select
              value={statFilterType}
              onChange={(e) => setStatFilterType(e.target.value as StatFilterType)}
              className="w-1/2 bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">Cualquiera</option>
              <option value="atk">Ataque</option>
              <option value="def">Defensa</option>
              <option value="fuerza">Fuerza</option>
              <option value="mente">Mente</option>
              <option value="agilidad">Agilidad</option>
              <option value="hp">Vida (HP)</option>
              <option value="mp">Maná (MP)</option>
            </select>
            <input
              type="number"
              disabled={statFilterType === 'ALL'}
              placeholder="Mínimo ex: 10"
              value={statFilterValue}
              onChange={(e) => setStatFilterValue(e.target.value)}
              className="w-1/2 bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500 disabled:opacity-40 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Filtrar por Oro</label>
          <div className="flex gap-2">
            <select
              value={priceCondition}
              onChange={(e) => setPriceCondition(e.target.value as 'gte' | 'lte')}
              className="w-1/2 bg-zinc-900 border border-zinc-700 rounded px-2 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="gte">Mayor o igual (≥)</option>
              <option value="lte">Menor o igual (≤)</option>
            </select>
            <input
              type="number"
              placeholder="Precio ex: 100"
              value={priceValue}
              onChange={(e) => setPriceValue(e.target.value)}
              className="w-1/2 bg-zinc-900 border border-zinc-700 rounded px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}