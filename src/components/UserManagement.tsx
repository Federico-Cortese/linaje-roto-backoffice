'use client';

import { useEffect, useState } from 'react';

interface UserData {
  user: {
    id: number;
    email: string;
    name: string | null;
    isBlocked: boolean;
  };
  save: {
    level: number;
    experience: number;
    fuerza: number;
    magia: number;
    agilidad: number;
    statPoints: number;
  } | null;
}

export default function UserManagement() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (err) {
      console.error('Error al cargar usuarios:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleBlock = async (userId: number, currentBlocked: boolean) => {
    await fetch('/api/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, isBlocked: !currentBlocked }),
    });
    fetchUsers();
  };

  const deleteUser = async (userId: number) => {
    if (!confirm('¿Seguro que deseas eliminar este usuario y su partida?')) return;
    await fetch(`/api/users?id=${userId}`, { method: 'DELETE' });
    fetchUsers();
  };

  const handleSaveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    await fetch('/api/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: editingUser.user.id,
        level: Number(editingUser.save?.level || 1),
        experience: Number(editingUser.save?.experience || 0),
        fuerza: Number(editingUser.save?.fuerza || 10),
        magia: Number(editingUser.save?.magia || 10),
        agilidad: Number(editingUser.save?.agilidad || 10),
        statPoints: Number(editingUser.save?.statPoints || 0),
      }),
    });

    setEditingUser(null);
    fetchUsers();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* TABLA DE USUARIOS */}
      <section className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-lg p-5 shadow-md flex flex-col">
        <h2 className="text-xl font-bold mb-4 text-zinc-100">Jugadores Registrados</h2>

        {loading ? (
          <p className="text-sm text-zinc-500 py-4">Cargando datos...</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-zinc-500 py-4">No hay jugadores registrados todavía.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="py-2 px-3">ID</th>
                  <th className="py-2 px-3">Usuario / Email</th>
                  <th className="py-2 px-3">Nivel</th>
                  <th className="py-2 px-3">Stats (F/M/A)</th>
                  <th className="py-2 px-3">Puntos</th>
                  <th className="py-2 px-3">Estado</th>
                  <th className="py-2 px-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map(({ user, save }) => (
                  <tr key={user.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    <td className="py-2.5 px-3 text-zinc-400">{user.id}</td>
                    <td className="py-2.5 px-3 font-medium">{user.name || user.email}</td>
                    <td className="py-2.5 px-3">{save?.level ?? 1}</td>
                    <td className="py-2.5 px-3 text-zinc-400">
                      {save?.fuerza ?? 10} / {save?.magia ?? 10} / {save?.agilidad ?? 10}
                    </td>
                    <td className="py-2.5 px-3 text-indigo-400 font-bold">{save?.statPoints ?? 0}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-xs ${user.isBlocked ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                        {user.isBlocked ? 'Bloqueado' : 'Activo'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-2">
                      <button
                        onClick={() => setEditingUser({ user, save: save || { level: 1, experience: 0, fuerza: 10, magia: 10, agilidad: 10, statPoints: 0 } })}
                        className="text-xs bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 px-2.5 py-1 rounded transition-colors"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => toggleBlock(user.id, user.isBlocked)}
                        className={`text-xs px-2.5 py-1 rounded transition-colors ${
                          user.isBlocked
                            ? 'bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300'
                            : 'bg-amber-600/20 hover:bg-amber-600/40 text-amber-300'
                        }`}
                      >
                        {user.isBlocked ? 'Desbloquear' : 'Bloquear'}
                      </button>
                      <button
                        onClick={() => deleteUser(user.id)}
                        className="text-xs bg-red-600/20 hover:bg-red-600/40 text-red-300 px-2.5 py-1 rounded transition-colors"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* PANEL LATERAL DE EDICIÓN DE ESTADÍSTICAS */}
      <section className="bg-zinc-900 border border-zinc-800 rounded-lg p-5 shadow-md h-fit">
        <h3 className="text-lg font-bold mb-4 text-zinc-100">
          {editingUser ? `Editar ID #${editingUser.user.id}` : 'Selecciona un usuario'}
        </h3>

        {editingUser ? (
          <form onSubmit={handleSaveStats} className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nivel</label>
              <input
                type="number"
                value={editingUser.save?.level ?? 1}
                onChange={(e) => setEditingUser({ ...editingUser, save: { ...editingUser.save!, level: Number(e.target.value) } })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Experiencia</label>
              <input
                type="number"
                value={editingUser.save?.experience ?? 0}
                onChange={(e) => setEditingUser({ ...editingUser, save: { ...editingUser.save!, experience: Number(e.target.value) } })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Fuerza</label>
                <input
                  type="number"
                  value={editingUser.save?.fuerza ?? 10}
                  onChange={(e) => setEditingUser({ ...editingUser, save: { ...editingUser.save!, fuerza: Number(e.target.value) } })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Magia</label>
                <input
                  type="number"
                  value={editingUser.save?.magia ?? 10}
                  onChange={(e) => setEditingUser({ ...editingUser, save: { ...editingUser.save!, magia: Number(e.target.value) } })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Agilidad</label>
                <input
                  type="number"
                  value={editingUser.save?.agilidad ?? 10}
                  onChange={(e) => setEditingUser({ ...editingUser, save: { ...editingUser.save!, agilidad: Number(e.target.value) } })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Puntos Disponibles</label>
              <input
                type="number"
                value={editingUser.save?.statPoints ?? 0}
                onChange={(e) => setEditingUser({ ...editingUser, save: { ...editingUser.save!, statPoints: Number(e.target.value) } })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-sm"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-1.5 rounded transition-colors text-sm"
              >
                Guardar
              </button>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium px-4 py-1.5 rounded transition-colors text-sm"
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <p className="text-xs text-zinc-500">Haz clic en el botón "Editar" de un usuario para modificar sus atributos de guardado.</p>
        )}
      </section>
    </div>
  );
}