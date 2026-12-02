import { Button } from '@/components/ui/button';
import CustomerLayout from '@/layouts/customer-layout';
import { requestJson } from '@/lib/cinema-api';
import { type CatalogMovie } from '@/types/cinema';
import { Link, usePage } from '@inertiajs/react';
import { Armchair, CalendarDays, Clock3, Film, LoaderCircle, Ticket } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

function showtimeDate(value: string): string {
    return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(value));
}

function showtimeTime(value: string): string {
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value));
}

export default function Showtimes() {
    const { url } = usePage();
    const initialMovieId = new URLSearchParams(url.split('?')[1] ?? '').get('movie_id');
    const [movies, setMovies] = useState<CatalogMovie[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        requestJson<CatalogMovie[]>('/catalog/movies')
            .then(setMovies)
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load showtimes.'))
            .finally(() => setLoading(false));
    }, []);

    const selectedMovie = useMemo(() => movies.find((movie) => String(movie.id) === initialMovieId) ?? movies[0] ?? null, [initialMovieId, movies]);

    return (
        <CustomerLayout title="Choose a Showtime">
            <main className="mx-auto min-h-[calc(100svh-8rem)] w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <p className="text-primary text-sm font-semibold tracking-[0.2em] uppercase">Plan your visit</p>
                <h1 className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">Choose a Showtime</h1>
                <p className="mt-3 max-w-2xl text-zinc-400">Pick a movie and screening. We’ll show the available seats before you book.</p>

                {error ? (
                    <p role="alert" className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                        {error}
                    </p>
                ) : loading ? (
                    <div className="flex items-center justify-center gap-3 py-24 text-zinc-400">
                        <LoaderCircle className="size-5 animate-spin" />
                        Loading showtimes…
                    </div>
                ) : movies.length ? (
                    <div className="mt-8 grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
                        <nav className="flex gap-2 overflow-x-auto lg:flex-col" aria-label="Choose a movie">
                            {movies.map((movie) => (
                                <Link
                                    key={movie.id}
                                    href={`/showtimes/browse?movie_id=${movie.id}`}
                                    aria-current={movie.id === selectedMovie?.id ? 'true' : undefined}
                                    className={`flex shrink-0 items-center gap-3 rounded-xl border p-3 transition lg:w-full ${
                                        movie.id === selectedMovie?.id
                                            ? 'border-primary/50 bg-primary/10 text-white'
                                            : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.06]'
                                    }`}
                                >
                                    <Film className="text-primary size-4 shrink-0" />
                                    <span className="max-w-40 truncate text-sm font-medium">{movie.title}</span>
                                </Link>
                            ))}
                        </nav>

                        {selectedMovie && (
                            <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-7">
                                <div className="flex flex-col gap-2 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
                                    <div>
                                        <p className="text-sm text-zinc-500">Select a screening for</p>
                                        <h2 className="mt-1 text-2xl font-bold text-white">{selectedMovie.title}</h2>
                                    </div>
                                    <Link href={`/movies/${selectedMovie.id}`} className="text-primary text-sm font-medium hover:underline">
                                        Movie details
                                    </Link>
                                </div>

                                {selectedMovie.showtimes.length ? (
                                    <div className="mt-5 space-y-5">
                                        {selectedMovie.showtimes.map((showtime) => {
                                            const availableSeats = Math.max(0, showtime.cinema_hall.seats.length - showtime.bookings_count);

                                            return (
                                                <article
                                                    key={showtime.id}
                                                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0d111b] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                                                            <CalendarDays className="size-5" />
                                                        </span>
                                                        <div>
                                                            <p className="font-semibold text-white">{showtimeDate(showtime.showtime_start)}</p>
                                                            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-400">
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <Clock3 className="size-3.5" />
                                                                    {showtimeTime(showtime.showtime_start)}
                                                                </span>
                                                                <span>Hall {showtime.cinema_hall.hall_number}</span>
                                                                <span className="inline-flex items-center gap-1.5">
                                                                    <Armchair className="size-3.5" />
                                                                    {availableSeats} seats left
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {availableSeats ? (
                                                        <Button asChild className="shrink-0">
                                                            <Link href={`/booking?movie_id=${selectedMovie.id}&showtime_id=${showtime.id}`}>
                                                                <Ticket />
                                                                Select seats
                                                            </Link>
                                                        </Button>
                                                    ) : (
                                                        <Button disabled className="shrink-0">
                                                            Sold out
                                                        </Button>
                                                    )}
                                                </article>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="mt-6 text-sm text-zinc-500">There are no upcoming showtimes for this movie.</p>
                                )}
                            </section>
                        )}
                    </div>
                ) : (
                    <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
                        <CalendarDays className="mx-auto size-8 text-zinc-500" />
                        <p className="mt-3 font-semibold text-white">No upcoming showtimes</p>
                        <p className="mt-1 text-sm text-zinc-500">New screenings will appear here when the cinema schedules them.</p>
                    </div>
                )}
            </main>
        </CustomerLayout>
    );
}
