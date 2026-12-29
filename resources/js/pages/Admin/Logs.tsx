import { Head } from '@inertiajs/react';

import AdminLayout from '../../components/AdminLayout';

interface DailyReminderLogRow {
    id: number;
    full_name: string;
    username: string | null;
    remind_date: string;
    status: string;
    attempts: number;
    sent_at: string | null;
}

interface TaskReminderLogRow {
    id: number;
    full_name: string;
    course_name: string;
    task_title: string;
    reminder_type: string;
    sent_at: string;
}

interface Props {
    dailyLogs: DailyReminderLogRow[];
    taskLogs: TaskReminderLogRow[];
}

export default function Logs({ dailyLogs, taskLogs }: Props) {
    return (
        <AdminLayout title="Log Pengingat">
            <Head title="Log Pengingat" />

            <div className="space-y-8">
                <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <div className="border-b border-slate-800 px-5 py-4">
                        <h2 className="text-sm font-semibold text-white">
                            Pengingat Harian (reminder_logs)
                        </h2>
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
                                {dailyLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                                            Belum ada log pengingat harian.
                                        </td>
                                    </tr>
                                ) : (
                                    dailyLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-800/40">
                                            <td className="px-5 py-3 font-medium text-white">
                                                {log.full_name}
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
                </section>

                <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                    <div className="border-b border-slate-800 px-5 py-4">
                        <h2 className="text-sm font-semibold text-white">
                            Pengingat Countdown & Overdue (task_reminder_logs)
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                                <tr>
                                    <th className="px-5 py-3">Pengguna</th>
                                    <th className="px-5 py-3">Matkul / Tugas</th>
                                    <th className="px-5 py-3">Tipe</th>
                                    <th className="px-5 py-3">Waktu Kirim</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {taskLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-5 py-6 text-center text-slate-500">
                                            Belum ada log countdown tugas.
                                        </td>
                                    </tr>
                                ) : (
                                    taskLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-800/40">
                                            <td className="px-5 py-3 font-medium text-white">
                                                {log.full_name}
                                            </td>
                                            <td className="px-5 py-3 text-slate-300">
                                                <span className="text-slate-400">[{log.course_name}]</span>{' '}
                                                {log.task_title}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span
                                                    className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                                        log.reminder_type === 'overdue'
                                                            ? 'bg-rose-500/15 text-rose-300'
                                                            : 'bg-indigo-500/15 text-indigo-300'
                                                    }`}
                                                >
                                                    {log.reminder_type}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-slate-400">{log.sent_at}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
