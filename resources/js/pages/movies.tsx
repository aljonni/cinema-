import { MoviePoster } from '@/components/movie-poster';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import CustomerLayout from '@/layouts/customer-layout';
import { requestJson } from '@/lib/cinema-api';
import { type CatalogMovie } from '@/types/cinema';
import { Link } from '@inertiajs/react';
import { LoaderCircle, Search, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function Movies() {
    const [movies, setMovies] = useState<CatalogMovie[]>([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        requestJson<CatalogMovie[]>('/catalog/movies')
            .then(setMovies)
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load movies.'))
            .finally(() => setLoading(false));
    }, []);

    const filteredMovies = useMemo(
        () => movies.filter((movie) => movie.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())),
        [movies, search],
    );

    return (
        <CustomerLayout title="Now Showing">
            <main className="mx-auto min-h-[calc(100svh-8rem)] w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <header className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-primary text-sm font-semibold tracking-[0.2em] uppercase">Find your next favorite</p>
                        <h1 className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl">Now Showing</h1>
                        <p className="mt-3 max-w-xl text-zinc-400">Choose a movie and discover the showtimes waiting for you.</p>
                    </div>
                    <label className="relative block w-full md:max-w-sm">
                        <span className="sr-only">Search movies</span>
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-500" />
                        <Input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search movies…"
                            className="border-white/10 bg-white/5 pl-10 text-white placeholder:text-zinc-500"
                        />
                    </label>
                </header>

                {error ? (
                    <p role="alert" className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                        {error}
                    </p>
                ) : loading ? (
                    <div className="flex items-center justify-center gap-3 py-24 text-zinc-400">
                        <LoaderCircle className="size-5 animate-spin" />
                        Loading movies…
                    </div>
                ) : filteredMovies.length ? (
                    <section className="grid gap-x-5 gap-y-9 py-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="Available movies">
                        {filteredMovies.map((movie) => (
                            <article key={movie.id} className="group min-w-0">
                                <Link href={`/movies/${movie.id}`} className="block">
                                    <MoviePoster
                                        title={movie.title}
                                        className="group-hover:shadow-primary/10 w-full shadow-xl shadow-black/25 transition duration-300 group-hover:-translate-y-1"
                                    />
                                </Link>
                                <div className="mt-4 flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <Link href={`/movies/${movie.id}`} className="hover:text-primary line-clamp-2 font-semibold text-white">
                                            {movie.title}
                                        </Link>
                                        <p className="mt-1 text-sm text-zinc-500">{movie.showtimes.length} upcoming showtimes</p>
                                    </div>
                                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-amber-300">
                                        <Star className="size-3.5 fill-current" />
                                        {movie.rating}
                                    </span>
                                </div>
                                <Button asChild className="mt-3 w-full">
                                    <Link href={`/movies/${movie.id}`}>View details</Link>
                                </Button>
                            </article>
                        ))}
                    </section>
                ) : (
                    <div className="flex flex-col items-center py-24 text-center">
                        <Search className="size-9 text-zinc-600" />
                        <h2 className="mt-4 text-xl font-semibold text-white">{search ? 'No matching movies' : 'No movies showing yet'}</h2>
                        <p className="mt-2 text-sm text-zinc-500">
                            {search ? 'Try another title or clear your search.' : 'Check back soon for upcoming screenings.'}
                        </p>
                    </div>
                )}
            </main>
        </CustomerLayout>
    );
}
