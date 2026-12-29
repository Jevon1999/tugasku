import { Link, router, usePage } from '@inertiajs/react';
import { PropsWithChildren } from 'react';

interface SharedProps {
    [key: string]: unknown;
    name?: string;
    status?: string | null;
    auth?: {
        user?: {
            name: string;
            email: string;
        } | null;
    };
}

interface AdminLayoutProps extends PropsWithChildren {
    title: string;
}

const navItems = [
    { href: '/admin', label: 'Dashboard' },
    { href: '/admin/users', label: 'Pengguna Bot' },
    { href: '/admin/logs', label: 'Log Pengingat' },
    { href: '/admin/broadcast', label: 'Broadcast' },
];

export default function AdminLayout({ title, children }: AdminLayoutProps) {
    const { props, url } = usePage<SharedProps>();

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link href="/admin" className="text-base font-semibold tracking-tight text-white">
                            Tugasku <span className="text-indigo-400">Admin</span>
                        </Link>
                        <nav className="hidden items-center gap-1 sm:flex">
                            {navItems.map((item) => {
                                const active =
                                    item.href === '/admin'
                                        ? url === '/admin'
                                        : url.startsWith(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-indigo-600 text-white'
                                                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-3">
                        {props.auth?.user && (
                            <span className="hidden text-xs text-slate-400 md:inline">
                                {props.auth.user.email}
                            </span>
                        )}
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <nav className="flex gap-1 overflow-x-auto border-t border-slate-800 px-4 py-2 sm:hidden">
                    {navItems.map((item) => {
                        const active =
                            item.href === '/admin' ? url === '/admin' : url.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`shrink-0 rounded-md px-3 py-1 text-xs font-medium ${
                                    active ? 'bg-indigo-600 text-white' : 'text-slate-300'
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-white">{title}</h1>
                </div>

                {props.status && (
                    <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                        {props.status}
                    </div>
                )}

                {children}
            </main>
        </div>
    );
}
