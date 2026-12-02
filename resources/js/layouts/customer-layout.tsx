import { Button } from '@/components/ui/button';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Film, Ticket } from 'lucide-react';

const navigation = [
    { href: '/', label: 'Home' },
    { href: '/movies', label: 'Movies' },
    { href: '/showtimes/browse', label: 'Showtimes' },
];

export default function CustomerLayout({ children, title }: { children: React.ReactNode; title: string }) {
    const { auth } = usePage<SharedData>().props;

    return (
        <div className="dark bg-background text-foreground min-h-svh">
            <Head title={title} />
            <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080b12]/90 backdrop-blur-xl">
                <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
                    <Link href="/" className="flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-white">
                        <span className="bg-primary text-primary-foreground shadow-primary/20 flex size-9 items-center justify-center rounded-xl shadow-lg">
                            <Film className="size-5" />
                        </span>
                        <span className="hidden sm:inline">Cinema Multiplex</span>
                    </Link>

                    <nav className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto" aria-label="Main navigation">
                        {navigation.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/5 hover:text-white"
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex shrink-0 items-center gap-2">
                        {auth.user ? (
                            <>
                                <Button asChild size="sm" variant="ghost" className="text-zinc-300 hover:text-white">
                                    <Link href="/my-bookings" aria-label="My bookings">
                                        <Ticket />
                                        <span className="hidden sm:inline">My bookings</span>
                                    </Link>
                                </Button>
                                <Button asChild size="sm" variant="outline" className="border-white/15 bg-white/5 text-white hover:bg-white/10">
                                    <Link href="/dashboard">Admin</Link>
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button asChild size="sm" variant="ghost" className="text-zinc-300 hover:text-white">
                                    <Link href={route('login')}>Log in</Link>
                                </Button>
                                <Button asChild size="sm">
                                    <Link href={route('register')}>Sign up</Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>
            {children}
            <footer className="border-t border-white/10 bg-[#080b12] px-4 py-6 text-center text-xs text-zinc-500">
                © {new Date().getFullYear()} Cinema Multiplex · Your next show starts here.
            </footer>
        </div>
    );
}
