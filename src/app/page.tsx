'use client';

import React, { useState, useEffect, useMemo, FormEvent } from 'react';
import ItemDetail, { ItemType, FormDataState } from '@/components/ItemDetail';
import ItemFilter, { StatFilterType } from '@/components/ItemFilter';
import ItemGrid, { Item } from '@/components/ItemGrid';

export default function Backoffice() {
  const [items, setItems] = useState<Item[]>([]);
  const [types, setTypes] = useState<ItemType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('name-asc');

  const [statFilterType, setStatFilterType] = useState<StatFilterType>('ALL');
  const [statFilterValue, setStatFilterValue] = useState<string>('');

  const [priceCondition, setPriceCondition] = useState<'gte' | 'lte'>('gte');
  const [priceValue, setPriceValue] = useState<string>('');

  const initialFormState: FormDataState = {
    name: '',
    typeId: '',
    image: '',
    value: 0,
    atk: 0,
    def: 0,
    fuerza: 0,
    mente: 0,
    agilidad: 0,
    hp: 0,
    mp: 0,
    passiveEffect: '',
    description: '',
  };

  const [formData, setFormData] = useState<FormDataState>(initialFormState);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resItems, resTypes] = await Promise.all([
        fetch('/api/items'),
        fetch('/api/types'),
      ]);

      if (!resItems.ok || !resTypes.ok) {
        console.error('Error al consultar la API:', resItems.status, resTypes.status);
        return;
      }

      const dataItems: Item[] = await resItems.json();
      const dataTypes: ItemType[] = await resTypes.json();

      setItems(Array.isArray(dataItems) ? dataItems : []);
      const loadedTypes = Array.isArray(dataTypes) ? dataTypes : [];
      setTypes(loadedTypes);

      if (loadedTypes.length > 0 && !formData.typeId) {
        setFormData((prev) => ({ ...prev, typeId: loadedTypes[0].id }));
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!formData.image) {
      alert('Debes seleccionar una imagen para el ítem.');
      return;
    }

    if (!formData.typeId) {
      alert('Debes seleccionar un tipo de ítem.');
      return;
    }

    setIsSubmitting(true);

    const url = editingId ? `/api/items/${editingId}` : '/api/items';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          typeId: Number(formData.typeId),
          value: Math.max(0, Number(formData.value || 0)),
          atk: Math.max(0, Number(formData.atk || 0)),
          def: Math.max(0, Number(formData.def || 0)),
          fuerza: Math.max(0, Number(formData.fuerza || 0)),
          mente: Math.max(0, Number(formData.mente || 0)),
          agilidad: Math.max(0, Number(formData.agilidad || 0)),
          hp: Math.max(0, Number(formData.hp || 0)),
          mp: Math.max(0, Number(formData.mp || 0)),
        }),
      });

      if (res.ok) {
        resetForm();
        await fetchData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || 'Error al guardar el ítem');
      }
    } catch (error) {
      console.error('Error en el envío:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: Item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      typeId: item.typeId,
      image: item.image || '',
      value: item.value,
      atk: item.atk,
      def: item.def,
      fuerza: item.fuerza,
      mente: item.mente,
      agilidad: item.agilidad,
      hp: item.hp || 0,
      mp: item.mp || 0,
      passiveEffect: item.passiveEffect || '',
      description: item.description || '',
    });
  };

  const handleDelete = async (id: string) => {
    if (deletingId === id) return;
    if (!confirm('¿Seguro que deseas eliminar este ítem?')) return;

    setDeletingId(id);

    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchData();
      } else {
        alert('Error al eliminar el ítem');
      }
    } catch (error) {
      console.error('Error al eliminar:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({
      ...initialFormState,
      typeId: types[0]?.id || '',
    });
  };

  const filteredAndSortedItems = useMemo(() => {
    return items
      .filter((item) => {
        const query = searchQuery.toLowerCase().trim();
        const matchesQuery =
          !query ||
          item.name?.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query) ||
          item.passiveEffect?.toLowerCase().includes(query);

        const matchesType =
          selectedType === 'ALL' || String(item.typeId) === String(selectedType);

        let matchesStat = true;
        if (statFilterType !== 'ALL' && statFilterValue !== '') {
          const requiredStatVal = Number(statFilterValue);
          const itemStatVal = Number(item[statFilterType as keyof Item] || 0);
          matchesStat = itemStatVal >= requiredStatVal;
        }

        let matchesPrice = true;
        if (priceValue !== '') {
          const targetPrice = Number(priceValue);
          const itemPrice = Number(item.value || 0);
          if (priceCondition === 'gte') {
            matchesPrice = itemPrice >= targetPrice;
          } else if (priceCondition === 'lte') {
            matchesPrice = itemPrice <= targetPrice;
          }
        }

        return matchesQuery && matchesType && matchesStat && matchesPrice;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'name-asc':
            return a.name.localeCompare(b.name);
          case 'name-desc':
            return b.name.localeCompare(a.name);
          case 'price-asc':
            return (a.value || 0) - (b.value || 0);
          case 'price-desc':
            return (b.value || 0) - (a.value || 0);
          default:
            return 0;
        }
      });
  }, [
    items,
    searchQuery,
    selectedType,
    sortBy,
    statFilterType,
    statFilterValue,
    priceCondition,
    priceValue,
  ]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 font-sans">
      <header className="max-w-6xl mx-auto mb-8 border-b border-zinc-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Backoffice — Gestión de Ítems</h1>
          <p className="text-sm text-zinc-400">ABM e integración de imágenes en Base64 (UUIDv7)</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ItemDetail
          editingId={editingId}
          formData={formData}
          types={types}
          isSubmitting={isSubmitting}
          setFormData={setFormData}
          onSubmit={handleSubmit}
          onReset={resetForm}
        />

        <section className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-5 shadow-md flex flex-col">
          <ItemFilter
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            sortBy={sortBy}
            setSortBy={setSortBy}
            statFilterType={statFilterType}
            setStatFilterType={setStatFilterType}
            statFilterValue={statFilterValue}
            setStatFilterValue={setStatFilterValue}
            priceCondition={priceCondition}
            setPriceCondition={setPriceCondition}
            priceValue={priceValue}
            setPriceValue={setPriceValue}
            types={types}
          />

          <ItemGrid
            items={filteredAndSortedItems}
            totalItemsCount={items.length}
            loading={loading}
            isSubmitting={isSubmitting}
            deletingId={deletingId}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </div>
  );
}