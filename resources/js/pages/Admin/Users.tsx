import { Head, router } from '@inertiajs/react';

import AdminLayout from '../../components/AdminLayout';

interface BotUserRow {
    id: number;
    chat_id: number;
    username: string | null;
    full_name: string;
    role: string;
    remind_time: string;
    is_active: boolean;
    pending_count: number;
    overdue_count: number;
    done_count: number;
}

interface Props {
    users: BotUserRow[];
}

export default function Users({ users }: Props) {
    const toggleActive = (id: number) => {
        router.post(`/admin/users/${id}/toggle`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Pengguna Bot Telegram">
            <Head title="Pengguna Bot" />

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="px-5 py-3">Nama</th>
                                <th className="px-5 py-3">Chat ID</th>
                                <th className="px-5 py-3">Role</th>
                                <th className="px-5 py-3">Jam</th>
                                <th className="px-5 py-3">Tugas (P / O / D)</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-5 py-6 text-center text-slate-500">
                                        Belum ada pengguna terdaftar di bot.
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-800/40">
                                        <td className="px-5 py-3">
                                            <div className="font-medium text-white">{u.full_name}</div>
                                            {u.username && (
                                                <div className="text-xs text-slate-400">@{u.username}</div>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 font-mono text-xs text-slate-300">
                                            {u.chat_id}
                                        </td>
                                        <td className="px-5 py-3">
                                            <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                                                {u.role}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-slate-300">{u.remind_time}</td>
                                        <td className="px-5 py-3 text-xs">
                                            <span className="text-indigo-300">{u.pending_count}</span>
                                            {' / '}
                                            <span className="text-rose-400">{u.overdue_count}</span>
                                            {' / '}
                                            <span className="text-emerald-400">{u.done_count}</span>
                                        </td>
                                        <td className="px-5 py-3">
                                            <span
                                                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    u.is_active
                                                        ? 'bg-emerald-500/15 text-emerald-300'
                                                        : 'bg-slate-700 text-slate-300'
                                                }`}
                                            >
                                                {u.is_active ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => toggleActive(u.id)}
                                                className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                                            >
                                                {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
