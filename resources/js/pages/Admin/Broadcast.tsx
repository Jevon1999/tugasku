import { Head, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

import AdminLayout from '../../components/AdminLayout';

interface Props {
    activeCount: number;
}

export default function Broadcast({ activeCount }: Props) {
    const { data, setData, post, processing, errors, reset } = useForm({
        message: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/broadcast', {
            onSuccess: () => reset('message'),
        });
    };

    return (
        <AdminLayout title="Broadcast Pengumuman">
            <Head title="Broadcast Admin" />

            <div className="max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-6">
                <p className="mb-4 text-sm text-slate-300">
                    Pesan akan dikirim ke{' '}
                    <span className="font-semibold text-white">{activeCount} pengguna aktif</span>{' '}
                    melalui bot Telegram.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-slate-300">
                            Isi Pengumuman
                        </label>
                        <textarea
                            id="message"
                            rows={5}
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                            placeholder="Tulis pengumuman untuk semua pengguna bot..."
                            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                            required
                        />
                        {errors.message && (
                            <p className="mt-1 text-xs text-rose-400">{errors.message}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={processing || activeCount === 0}
                        className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {processing ? 'Mengirim...' : 'Kirim Broadcast'}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
