'use client';

import React, { useState, useEffect, Fragment } from 'react';

export default function Backoffice() {
  const [items, setItems] = useState([]);
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  // Estados de bloqueo para evitar peticiones duplicadas por doble clic
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Estado del formulario (sin la propiedad 'id' requerida al crear)
  const [formData, setFormData] = useState({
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
  });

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

      const dataItems = await resItems.json();
      const dataTypes = await resTypes.json();

      setItems(Array.isArray(dataItems) ? dataItems : []);
      setTypes(Array.isArray(dataTypes) ? dataTypes : []);

      if (Array.isArray(dataTypes) && dataTypes.length > 0 && !formData.typeId) {
        setFormData((prev) => ({ ...prev, typeId: dataTypes[0].id }));
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!formData.image) {
      alert('Debes seleccionar una imagen para el ítem.');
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
          value: Number(formData.value),
          atk: Number(formData.atk),
          def: Number(formData.def),
          fuerza: Number(formData.fuerza),
          mente: Number(formData.mente),
          agilidad: Number(formData.agilidad),
          hp: Number(formData.hp),
          mp: Number(formData.mp),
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

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      name: item.name,
      typeId: item.typeId,
      image: item.image,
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

  const handleDelete = async (id) => {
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
      name: '',
      typeId: types[0]?.id || '',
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
    });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('UUID copiado al portapapeles');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 font-sans">
      <header className="max-w-6xl mx-auto mb-8 border-b border-zinc-800 pb-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Backoffice — Gestión de Ítems</h1>
          <p className="text-sm text-zinc-400">ABM e integración de imágenes en Base64 (UUIDv7)</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulario de Creación / Edición */}
        <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 h-fit shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-indigo-400">
            {editingId ? 'Editar Ítem' : 'Crear Nuevo Ítem'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  {types.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Valor (Oro)</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Selector de Imagen */}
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

            {/* Atributos: Ataque, Defensa, Fuerza */}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Ataque</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.atk}
                  onChange={(e) => setFormData({ ...formData, atk: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Defensa</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.def}
                  onChange={(e) => setFormData({ ...formData, def: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Fuerza</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.fuerza}
                  onChange={(e) => setFormData({ ...formData, fuerza: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
            </div>

            {/* Atributos: Mente, Agilidad */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Mente</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.mente}
                  onChange={(e) => setFormData({ ...formData, mente: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Agilidad</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.agilidad}
                  onChange={(e) => setFormData({ ...formData, agilidad: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
            </div>

            {/* Atributos: Puntos de Vida (HP) y Puntos de Maná (MP) */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Vida (HP)</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.hp}
                  onChange={(e) => setFormData({ ...formData, hp: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">Maná (MP)</label>
                <input
                  type="number"
                  disabled={isSubmitting}
                  value={formData.mp}
                  onChange={(e) => setFormData({ ...formData, mp: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-sm text-center disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1">Efecto Pasivo</label>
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
                rows="2"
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
                  onClick={resetForm}
                  className="bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-300 font-medium px-3 py-1.5 rounded text-sm transition"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Tabla de Objetos */}
        <section className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-5 shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-zinc-200">Listado de Ítems</h2>

          {loading ? (
            <p className="text-sm text-zinc-500">Cargando ítems...</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-zinc-500">No hay ítems cargados en la base de datos.</p>
          ) : (
            <div className="overflow-x-auto">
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
                  {items.map((item) => {
                    const hasExtraInfo = item.passiveEffect || item.description;

                    return (
                      <Fragment key={item.id}>
                        {/* Fila Principal */}
                        <tr className="hover:bg-zinc-800/40 transition">
                          <td className="p-2.5 font-mono text-xs text-zinc-400">
                            <button
                              onClick={() => copyToClipboard(item.id)}
                              title={`Copiar UUID completo:\n${item.id}`}
                              className="hover:text-indigo-400 hover:underline transition"
                            >
                              {item.id.substring(0, 8)}...
                            </button>
                          </td>
                          <td className="p-2.5">
                            <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded flex items-center justify-center">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-8 h-8 object-contain [image-rendering:pixelated]"
                              />
                            </div>
                          </td>
                          <td className="p-2.5 font-medium text-zinc-100">{item.name}</td>
                          <td className="p-2.5">
                            <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                              {item.typeName}
                            </span>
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
                              {item.atk === 0 &&
                                item.def === 0 &&
                                item.fuerza === 0 &&
                                item.mente === 0 &&
                                item.agilidad === 0 &&
                                item.hp === 0 &&
                                item.mp === 0 && <span className="text-zinc-600">-</span>}
                            </div>
                          </td>
                          <td className="p-2.5 text-xs text-amber-400 font-medium">
                            {item.value}g
                          </td>
                          <td className="p-2.5 text-right space-x-2 whitespace-nowrap">
                            <button
                              disabled={isSubmitting || deletingId === item.id}
                              onClick={() => handleEdit(item)}
                              className="text-xs bg-indigo-950 text-indigo-300 hover:bg-indigo-900 disabled:opacity-50 px-2.5 py-1 rounded border border-indigo-800 transition"
                            >
                              Editar
                            </button>
                            <button
                              disabled={isSubmitting || deletingId === item.id}
                              onClick={() => handleDelete(item.id)}
                              className="text-xs bg-red-950 text-red-300 hover:bg-red-900 disabled:opacity-50 px-2.5 py-1 rounded border border-red-800 transition"
                            >
                              {deletingId === item.id ? 'Eliminando...' : 'Eliminar'}
                            </button>
                          </td>
                        </tr>

                        {/* Fila Secundaria (Pasiva / Descripción) */}
                        {hasExtraInfo && (
                          <tr className="bg-zinc-950/40 border-b border-zinc-800/60">
                            <td colSpan="7" className="px-2.5 pb-2.5 pt-0">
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
        </section>
      </main>
    </div>
  );
}