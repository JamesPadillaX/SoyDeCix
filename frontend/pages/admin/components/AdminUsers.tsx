import React from 'react';
import { Trash2 } from 'lucide-react';
import { Usuario } from '../../../types';
import CustomSelect from '../../../components/CustomSelect';

interface AdminUsersProps {
  users: Usuario[];
  currentUser: any;
  promoteEmail: string;
  setPromoteEmail: (email: string) => void;
  promoteRole: 'ADMIN' | 'MODERADOR';
  setPromoteRole: (role: 'ADMIN' | 'MODERADOR') => void;
  promoting: boolean;
  promoteSuccess: string | null;
  promoteError: string | null;
  handlePromoteUser: (e: any) => void;
  handleUpdateRole: (id: string, role: 'ADMIN' | 'MODERADOR' | 'USUARIO') => void;
  handleDeleteUser: (id: string) => void;
}

export default function AdminUsers({
  users,
  currentUser,
  promoteEmail,
  setPromoteEmail,
  promoteRole,
  setPromoteRole,
  promoting,
  promoteSuccess,
  promoteError,
  handlePromoteUser,
  handleUpdateRole,
  handleDeleteUser
}: AdminUsersProps) {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Form to promote users */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="border-b border-slate-150 pb-2">
          <h3 className="font-display text-sm font-extrabold text-slate-800">
            Otorgar Permisos de Moderador / Administrador
          </h3>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">Busque y promueva a cualquier usuario de la comunidad ingresando su correo electrónico. Esto evita listar usuarios comerciales comunes.</p>
        </div>

        <form onSubmit={handlePromoteUser} className="flex flex-wrap items-end gap-3 max-w-2xl">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Correo electrónico del usuario</label>
            <input 
              type="email"
              required
              placeholder="Ej. usuario@correo.com"
              value={promoteEmail}
              onChange={(e) => setPromoteEmail(e.target.value)}
              className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-semibold focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="min-w-[160px]">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Rol a Asignar</label>
            <CustomSelect
              value={promoteRole}
              onChange={(val) => setPromoteRole(val as any)}
              options={[
                { value: 'MODERADOR', label: 'MODERADOR (Revisar avisos)' },
                { value: 'ADMIN', label: 'ADMINISTRADOR (Acceso total)' },
              ]}
              placeholder="Seleccionar rol..."
              label="Rol a Asignar"
            />
          </div>
          <button
            type="submit"
            disabled={promoting}
            className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition active:scale-95 cursor-pointer disabled:opacity-50"
          >
            {promoting ? 'Promoviendo...' : 'Dar Permisos'}
          </button>
        </form>

        {promoteSuccess && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 p-2.5 rounded-lg text-xs font-semibold leading-relaxed">
            {promoteSuccess}
          </div>
        )}
        {promoteError && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-2.5 rounded-lg text-xs font-semibold leading-relaxed">
            {promoteError}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4.5 border-b border-slate-100 bg-slate-50/80">
          <h2 className="font-display text-sm font-extrabold text-slate-800">
            Listado del Personal Administrativo y Moderadores ({users.length})
          </h2>
        </div>

        <div className="overflow-x-auto text-xs scrollbar-none">
          <table className="w-full min-w-[700px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 font-extrabold uppercase border-b border-slate-200">
                <th className="p-3">Miembro</th>
                <th className="p-3">Celular WA</th>
                <th className="p-3">Anuncios subidos</th>
                <th className="p-3">Perfil de Acceso</th>
                <th className="p-3 text-right">Gestión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {users.map(u => {
                const isMe = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50 transition">
                    <td className="p-3">
                      <div className="font-bold text-slate-800">{u.nombre} {u.apellidos} {isMe && '(Tú)'}</div>
                      <div className="text-[10px] text-slate-400 font-semibold">{u.email}</div>
                    </td>
                    <td className="p-3 font-semibold">{u.whatsapp || 'No registrado'}</td>
                    <td className="p-3 font-bold text-blue-600">{(u as any)._count?.publicaciones || 0}</td>
                    <td className="p-3">
                      <CustomSelect
                        value={u.role}
                        onChange={(val) => { if (!isMe) handleUpdateRole(u.id, val as any); }}
                        options={[
                          { value: 'USUARIO', label: 'USUARIO' },
                          { value: 'MODERADOR', label: 'MODERADOR' },
                          { value: 'ADMIN', label: 'ADMINISTRADOR' },
                        ]}
                        placeholder="Rol..."
                        label="Perfil de Acceso"
                        className={isMe ? 'opacity-50 pointer-events-none' : ''}
                      />
                    </td>
                    <td className="p-3 text-right">
                      <button
                        disabled={isMe}
                        onClick={() => handleDeleteUser(u.id)}
                        className="text-slate-400 hover:text-red-600 p-2 rounded hover:bg-red-50 transition disabled:opacity-50 cursor-pointer"
                        title="Suspender usuario definitivamente"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
