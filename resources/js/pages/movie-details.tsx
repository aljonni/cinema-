import { MoviePoster } from '@/components/movie-poster';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import CustomerLayout from '@/layouts/customer-layout';
import { requestJson } from '@/lib/cinema-api';
import { type CatalogMovie } from '@/types/cinema';
import { Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Clock3, LoaderCircle, Star, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function MovieDetails({ movieId }: { movieId: number }) {
    const [movie, setMovie] = useState<CatalogMovie | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        requestJson<CatalogMovie>(`/catalog/movies/${movieId}`)
            .then(setMovie)
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load movie details.'))
            .finally(() => setLoading(false));
    }, [movieId]);

    return (
        <CustomerLayout title={movie ? `${movie.title} · Movie Details` : 'Movie Details'}>
            <main className="mx-auto min-h-[calc(100svh-8rem)] w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <Button asChild variant="ghost" className="mb-6 -ml-3 text-zinc-400 hover:text-white">
                    <Link href="/movies">
                        <ArrowLeft />
                        All movies
                    </Link>
                </Button>

                {loading ? (
                    <div className="flex items-center justify-center gap-3 py-24 text-zinc-400">
                        <LoaderCircle className="size-5 animate-spin" />
                        Loading movie details…
                    </div>
                ) : error || !movie ? (
                    <div role="alert" className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
                        <h1 className="text-2xl font-bold text-white">Movie unavailable</h1>
                        <p className="mt-2 text-sm text-zinc-400">{error ?? 'This movie could not be found.'}</p>
                        <Button asChild className="mt-5">
                            <Link href="/movies">Browse movies</Link>
                        </Button>
                    </div>
                ) : (
                    <div className="grid items-center gap-10 lg:grid-cols-[minmax(240px,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
                        <MoviePoster title={movie.title} className="shadow-primary/10 mx-auto w-full max-w-sm shadow-2xl" />
                        <section>
                            <div className="flex flex-wrap items-center gap-3">
                                <Badge className="bg-primary/15 text-primary border-0">NOW SHOWING</Badge>
                                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-300">
                                    <Star className="size-4 fill-current" />
                                    {movie.rating} / 10
                                </span>
                            </div>
                            <h1 className="mt-4 text-4xl leading-tight font-black tracking-tight text-white sm:text-5xl">{movie.title}</h1>
                            <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-400">
                                Get ready for a big-screen experience. Find a showtime that works for you, choose your seats, and make it a movie
                                night.
                            </p>
                            <div className="mt-7 flex flex-wrap gap-3 text-sm text-zinc-300">
                                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                                    <Clock3 className="text-primary size-4" />
                                    Multiple showtimes
                                </span>
                                <span className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
                                    <CalendarDays className="text-primary size-4" />
                                    Upcoming screenings
                                </span>
                            </div>
                            <Button asChild size="lg" className="mt-8">
                                <Link href={`/showtimes/browse?movie_id=${movie.id}`}>
                                    <Ticket />
                                    Choose showtime
                                </Link>
                            </Button>

                            <div className="mt-12 border-t border-white/10 pt-7">
                                <h2 className="text-xl font-bold text-white">Upcoming showtimes</h2>
                                {movie.showtimes.length ? (
                                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                        {movie.showtimes.slice(0, 4).map((showtime) => (
                                            <li key={showtime.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                                                <p className="font-semibold text-white">
                                                    {new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(
                                                        new Date(showtime.showtime_start),
                                                    )}
                                                </p>
                                                <p className="mt-1 text-sm text-zinc-400">
                                                    {new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
                                                        new Date(showtime.showtime_start),
                                                    )}
                                                    {' · '}Hall {showtime.cinema_hall.hall_number}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="mt-3 text-sm text-zinc-500">No future showtimes are scheduled for this movie yet.</p>
                                )}
                            </div>
                        </section>
                    </div>
                )}
            </main>
        </CustomerLayout>
    );
}
