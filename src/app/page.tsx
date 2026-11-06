'use client';

import React, { useState, useEffect, useMemo, FormEvent } from 'react';
import ItemDetail, { ItemType, FormDataState } from '@/components/ItemDetail';
import ItemFilter, { StatFilterType } from '@/components/ItemFilter';
import ItemGrid, { Item } from '@/components/ItemGrid';
import UserManagement from '@/components/UserManagement';
import SkillManagement from '@/components/SkillManagement';
import ClassManagement from '@/components/ClassManagement';
import EnemyManagement from '@/components/EnemyManagement';
import ShopManagement from '@/components/ShopManagement';
import QuestManagement from '@/components/QuestManagement';
import LoadError, { readList } from '@/components/LoadError';


const ADMIN_EMAILS = ['federicocortese54@gmail.com', 'admin@tuservidor.com'];

export default function Backoffice() {
  // Estado de Autenticación / Login
  const [userEmail, setUserEmail] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loginInput, setLoginInput] = useState<string>('');

  // Estado de Pestaña SPA (Añadido 'skills')
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'items' | 'users' | 'skills' | 'classes' | 'enemies' | 'shops' | 'quests'>('items');

  // Estados de Gestión de Ítems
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
    equipSlot: 'none',
    scalingStat: '',
    requiredLevel: 1,
  };

  const [formData, setFormData] = useState<FormDataState>(initialFormState);

  useEffect(() => {
    const savedEmail = localStorage.getItem('bo_admin_email');
    if (savedEmail && ADMIN_EMAILS.includes(savedEmail)) {
      setUserEmail(savedEmail);
      setIsAuthenticated(true);
      fetchData();
    }
  }, []);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginInput.trim().toLowerCase();
    if (ADMIN_EMAILS.includes(cleanEmail)) {
      localStorage.setItem('bo_admin_email', cleanEmail);
      setUserEmail(cleanEmail);
      setIsAuthenticated(true);
      fetchData();
    } else {
      alert('Acceso denegado: Este correo no tiene permisos de administrador.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('bo_admin_email');
    setIsAuthenticated(false);
    setUserEmail('');
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      setItemsError(null);
      const [resItems, resTypes] = await Promise.all([
        fetch('/api/items'),
        fetch('/api/types'),
      ]);
      const dataItems = await readList<Item>(resItems);
      const dataTypes = await readList<ItemType>(resTypes);

      setItems(Array.isArray(dataItems) ? dataItems : []);
      const loadedTypes = Array.isArray(dataTypes) ? dataTypes : [];
      setTypes(loadedTypes);

      if (loadedTypes.length > 0 && !formData.typeId) {
        setFormData((prev) => ({ ...prev, typeId: loadedTypes[0].id }));
      }
    } catch (error) {
      setItemsError(error instanceof Error ? error.message : String(error));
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
      equipSlot: item.equipSlot || 'none',
      scalingStat: item.scalingStat || '',
      requiredLevel: item.requiredLevel || 1,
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-6">
        <form onSubmit={handleLogin} className="bg-zinc-900 border border-zinc-800 p-8 rounded-lg max-w-md w-full shadow-xl">
          <h2 className="text-xl font-bold mb-2 text-indigo-400">Acceso al Backoffice</h2>
          <p className="text-sm text-zinc-400 mb-6">Ingresa un correo autorizado para continuar.</p>
          
          <div className="mb-4">
            <label className="block text-xs text-zinc-400 mb-1">Correo Electrónico</label>
            <input
              type="email"
              required
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              placeholder="admin@ejemplo.com"
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded transition-colors text-sm"
          >
            Ingresar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 font-sans">
      <header className="max-w-6xl mx-auto mb-8 border-b border-zinc-800 pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Backoffice — {activeTab === 'items' ? 'Gestión de Ítems' : activeTab === 'users' ? 'Gestión de Usuarios' : activeTab === 'skills' ? 'Gestión de Habilidades' : activeTab === 'classes' ? 'Gestión de Clases' : activeTab === 'shops' ? 'Gestión de Tiendas' : activeTab === 'quests' ? 'Gestión de Misiones' : 'Gestión de Enemigos'}
          </h1>
          <p className="text-sm text-zinc-400">
            {activeTab === 'items'
              ? 'ABM e integración de imágenes en Base64'
              : activeTab === 'users'
              ? 'Administración de partidas, estadísticas y bloqueos'
              : activeTab === 'skills'
              ? 'Gestión del catálogo de técnicas, magias y básicos'
              : activeTab === 'classes'
              ? 'Árbol de evoluciones, pasivas y requisitos'
              : activeTab === 'shops'
              ? 'Mercaderes de Raíz Baja y lo que vende cada uno'
              : activeTab === 'quests'
              ? 'Misiones, quién las da, objetivos y recompensas'
              : 'Bestiario, zonas, jefes y experiencia'}
          </p>
          <form action="/api/auth/logout" method="post" className="mt-2">
            <button type="submit" className="text-xs text-zinc-400 hover:text-zinc-100 underline">
              Cerrar sesión
            </button>
          </form>
        </div>

        {/* NAVEGACIÓN Y ACCIONES */}
        <div className="flex items-center gap-3">
          <div className="bg-zinc-900 p-1 border border-zinc-800 rounded-lg flex gap-1">
            <button
              onClick={() => setActiveTab('items')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'items'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Ítems
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'users'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Usuarios
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'skills'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Habilidades
            </button>
            <button
              onClick={() => setActiveTab('classes')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'classes'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Clases
            </button>
            <button
              onClick={() => setActiveTab('enemies')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'enemies'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Enemigos
            </button>
            <button
              onClick={() => setActiveTab('shops')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'shops'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Tiendas
            </button>
            <button
              onClick={() => setActiveTab('quests')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'quests'
                  ? 'bg-indigo-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Misiones
            </button>
          </div>

          <button
            onClick={handleLogout}
            className="text-xs bg-zinc-900 border border-zinc-800 hover:border-red-500 text-zinc-400 hover:text-red-400 px-3 py-2 rounded-lg transition-colors"
          >
            Salir ({userEmail.split('@')[0]})
          </button>
        </div>
      </header>

      {/* RENDERIZADO SEGÚN PESTAÑA SELECCIONADA */}
      {activeTab === 'items' && <div className="max-w-6xl mx-auto mb-4"><LoadError message={itemsError} onRetry={fetchData} /></div>}
      {activeTab === 'items' ? (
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
      ) : activeTab === 'users' ? (
        <main className="max-w-6xl mx-auto">
          <UserManagement />
        </main>
      ) : activeTab === 'skills' ? (
        <main className="max-w-6xl mx-auto">
          <SkillManagement />
        </main>
      ) : activeTab === 'classes' ? (
        <main className="max-w-6xl mx-auto">
          <ClassManagement />
        </main>
      ) : activeTab === 'quests' ? (
        <main className="max-w-6xl mx-auto">
          <QuestManagement />
        </main>
      ) : activeTab === 'shops' ? (
        <main className="max-w-6xl mx-auto">
          <ShopManagement />
        </main>
      ) : (
        <main className="max-w-6xl mx-auto">
          <EnemyManagement />
        </main>
      )}
    </div>
  );
}