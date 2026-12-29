import { Head, Link } from '@inertiajs/react';

import AdminLayout from '../../components/AdminLayout';

interface BotStats {
    total_users: number;
    active_users: number;
    inactive_users: number;
    pending_tasks: number;
    overdue_tasks: number;
    done_tasks: number;
    reminders_sent_today: number;
    reminders_failed_today: number;
}

interface DailyReminderLogRow {
    id: number;
    full_name: string;
    username: string | null;
    remind_date: string;
    status: string;
    attempts: number;
    sent_at: string | null;
}

interface Props {
    stats: BotStats;
    recentLogs: DailyReminderLogRow[];
}

export default function Dashboard({ stats, recentLogs }: Props) {
    const cards = [
        {
            label: 'Total Pengguna',
            value: stats.total_users,
            sub: `${stats.active_users} aktif · ${stats.inactive_users} nonaktif`,
            accent: 'text-white',
        },
        {
            label: 'Tugas Pending',
            value: stats.pending_tasks,
            sub: `${stats.done_tasks} selesai`,
            accent: 'text-indigo-400',
        },
        {
            label: 'Tugas Overdue',
            value: stats.overdue_tasks,
            sub: 'Melewati deadline',
            accent: stats.overdue_tasks > 0 ? 'text-rose-400' : 'text-emerald-400',
        },
        {
            label: 'Pengingat Hari Ini',
            value: stats.reminders_sent_today,
            sub: `${stats.reminders_failed_today} gagal`,
            accent: 'text-emerald-400',
        },
    ];

    return (
        <AdminLayout title="Dashboard Monitoring">
            <Head title="Dashboard Admin" />

            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                    >
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            {card.label}
                        </p>
                        <p className={`mt-2 text-3xl font-bold ${card.accent}`}>{card.value}</p>
                        <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                    </div>
                ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900">
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                    <h2 className="text-sm font-semibold text-white">
                        Log Pengingat Harian Terbaru
                    </h2>
                    <Link
                        href="/admin/logs"
                        className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                    >
                        Lihat semua log &rarr;
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                            <tr>
                                <th className="px-5 py-3">Pengguna</th>
                                <th className="px-5 py-3">Tanggal</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3">Percobaan</th>
                                <th className="px-5 py-3">Waktu Kirim</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70">
                            {recentLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                                        Belum ada log pengingat harian.
                                    </td>
                                </tr>
                            ) : (
                                recentLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-800/40">
                                        <td className="px-5 py-3 font-medium text-white">
                                            {log.full_name}
                                            {log.username && (
                                                <span className="ml-1.5 text-xs text-slate-400">
                                                    @{log.username}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 text-slate-300">{log.remind_date}</td>
                                        <td className="px-5 py-3">
                                            <span
                                                className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    log.status === 'sent'
                                                        ? 'bg-emerald-500/15 text-emerald-300'
                                                        : 'bg-rose-500/15 text-rose-300'
                                                }`}
                                            >
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-slate-300">{log.attempts}</td>
                                        <td className="px-5 py-3 text-slate-400">
                                            {log.sent_at ?? '-'}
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
