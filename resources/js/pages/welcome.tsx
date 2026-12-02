import { MoviePoster } from '@/components/movie-poster';
import { Button } from '@/components/ui/button';
import CustomerLayout from '@/layouts/customer-layout';
import { requestJson } from '@/lib/cinema-api';
import { type CatalogMovie } from '@/types/cinema';
import { Link } from '@inertiajs/react';
import { ArrowRight, Clapperboard, LoaderCircle, Star, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Welcome() {
    const [movies, setMovies] = useState<CatalogMovie[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        requestJson<CatalogMovie[]>('/catalog/movies')
            .then(setMovies)
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load movies.'))
            .finally(() => setLoading(false));
    }, []);

    const featuredMovie = movies[0];

    return (
        <CustomerLayout title="Cinema Multiplex">
            <main className="mx-auto min-h-[calc(100svh-8rem)] w-full max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
                <section className="relative isolate mt-6 grid min-h-[390px] overflow-hidden rounded-3xl border border-white/10 bg-[#0c101a] shadow-2xl shadow-black/30 lg:grid-cols-[1.1fr_0.9fr]">
                    <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_74%_20%,rgba(225,29,72,0.28),transparent_38%),radial-gradient(ellipse_at_10%_90%,rgba(37,99,235,0.18),transparent_42%),linear-gradient(115deg,#090b12_15%,#17121b_58%,#090b12)]" />
                    <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                        <div className="border-primary/30 bg-primary/10 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold tracking-wide text-rose-200 uppercase">
                            <Clapperboard className="size-4" />
                            Your movie night starts here
                        </div>
                        <h1 className="mt-6 max-w-2xl text-4xl leading-[1.08] font-black tracking-tight text-white sm:text-6xl">
                            Experience bigger
                            <br />
                            on the <span className="text-primary">big screen.</span>
                        </h1>
                        <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">
                            Find a movie, pick your showtime, and reserve the seats you love. Your next cinema experience is just a few clicks away.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button asChild size="lg">
                                <Link href="/movies">
                                    Browse movies
                                    <ArrowRight />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                            >
                                <Link href="/showtimes/browse">
                                    <Ticket />
                                    View showtimes
                                </Link>
                            </Button>
                        </div>
                    </div>

                    <div className="relative hidden min-h-[390px] items-center justify-center lg:flex">
                        <div className="bg-primary/15 absolute inset-8 rounded-full blur-3xl" />
                        {featuredMovie ? (
                            <Link href={`/movies/${featuredMovie.id}`} className="relative w-56 rotate-3 transition hover:rotate-0">
                                <MoviePoster title={featuredMovie.title} className="w-full shadow-2xl shadow-black/60" />
                                <div className="absolute -right-24 bottom-8 max-w-48 rounded-2xl border border-white/10 bg-[#111622]/90 p-4 shadow-xl backdrop-blur">
                                    <p className="text-primary text-[10px] font-bold tracking-[0.2em] uppercase">Featured</p>
                                    <p className="mt-1 line-clamp-2 font-semibold text-white">{featuredMovie.title}</p>
                                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-amber-300">
                                        <Star className="size-3 fill-current" />
                                        {featuredMovie.rating}
                                    </p>
                                </div>
                            </Link>
                        ) : (
                            <div className="relative flex size-56 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                                <Clapperboard className="text-primary/70 size-20" strokeWidth={1} />
                            </div>
                        )}
                    </div>
                </section>

                <section className="mt-12">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <p className="text-primary text-sm font-semibold tracking-[0.2em] uppercase">On the big screen</p>
                            <h2 className="mt-2 text-3xl font-black tracking-tight text-white">Now Showing</h2>
                        </div>
                        <Link href="/movies" className="hover:text-primary inline-flex items-center gap-2 text-sm font-semibold text-zinc-300">
                            All movies
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>

                    {error ? (
                        <p role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                            {error}
                        </p>
                    ) : loading ? (
                        <div className="flex items-center justify-center gap-3 py-16 text-zinc-400">
                            <LoaderCircle className="size-5 animate-spin" />
                            Finding movies…
                        </div>
                    ) : movies.length ? (
                        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                            {movies.slice(0, 5).map((movie) => (
                                <Link
                                    key={movie.id}
                                    href={`/movies/${movie.id}`}
                                    className="group hover:border-primary/30 rounded-2xl border border-white/10 bg-white/[0.025] p-3 transition hover:-translate-y-1 hover:bg-white/[0.04]"
                                >
                                    <MoviePoster title={movie.title} className="w-full" />
                                    <div className="flex items-start justify-between gap-2 px-1 pt-3">
                                        <div className="min-w-0">
                                            <p className="group-hover:text-primary line-clamp-1 font-semibold text-white">{movie.title}</p>
                                            <p className="mt-1 text-xs text-zinc-500">{movie.showtimes.length} showtimes</p>
                                        </div>
                                        <span className="inline-flex items-center gap-1 text-xs text-amber-300">
                                            <Star className="size-3 fill-current" />
                                            {movie.rating}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-8 text-center text-sm text-zinc-500">
                            No screenings are scheduled yet. Check back soon.
                        </p>
                    )}
                </section>
            </main>
        </CustomerLayout>
    );
}
