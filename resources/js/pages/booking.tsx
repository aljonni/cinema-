import { MoviePoster } from '@/components/movie-poster';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CustomerLayout from '@/layouts/customer-layout';
import { requestJson } from '@/lib/cinema-api';
import { type SeatSelectionDraft } from '@/types/cinema';
import { Link, router, usePage } from '@inertiajs/react';
import { Armchair, ArrowLeft, CalendarDays, Check, Clock3, LoaderCircle, Ticket } from 'lucide-react';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';

type Seat = {
    id: number;
    seat_code: string;
};

type Showtime = {
    id: number;
    showtime_start: string;
    movie: {
        id: number;
        title: string;
        rating: string;
    };
    cinema_hall: {
        hall_number: string;
        seats: Seat[];
    };
    bookings: { seat_id: number }[];
};

type BookingDependencies = {
    showtimes: Showtime[];
};

function formatShowtime(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

export default function Booking() {
    const { url } = usePage();
    const query = new URLSearchParams(url.split('?')[1] ?? '');
    const movieId = query.get('movie_id');
    const showtimeId = query.get('showtime_id') ?? '';
    const [seatId, setSeatId] = useState(() => query.get('seat_id') ?? '');
    const [dependencies, setDependencies] = useState<BookingDependencies | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadShowtimes = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            setDependencies(await requestJson<BookingDependencies>('/movie-bookings/create'));
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to load the seat map.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadShowtimes();
    }, [loadShowtimes]);

    const showtime = useMemo(
        () =>
            dependencies?.showtimes.find(
                (item) =>
                    String(item.id) === showtimeId &&
                    (!movieId || String(item.movie.id) === movieId) &&
                    new Date(item.showtime_start).getTime() >= Date.now(),
            ) ?? null,
        [dependencies, movieId, showtimeId],
    );
    const reservedSeats = new Set((showtime?.bookings ?? []).map((booking) => booking.seat_id));
    const selectedSeat = showtime?.cinema_hall.seats.find((seat) => String(seat.id) === seatId) ?? null;
    const selectedSeatIsReserved = selectedSeat ? reservedSeats.has(selectedSeat.id) : false;

    function continueToTickets(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        if (!showtime || !selectedSeat || reservedSeats.has(selectedSeat.id)) {
            setError('Choose an available seat before continuing.');
            return;
        }

        const selection: SeatSelectionDraft = {
            movieId: showtime.movie.id,
            showtimeId: showtime.id,
            seatId: selectedSeat.id,
        };

        sessionStorage.setItem('cinema-seat-selection', JSON.stringify(selection));
        setSubmitting(true);
        router.visit('/ticket-type');
    }

    return (
        <CustomerLayout title="Cinema Seat Selection">
            <main className="bg-background min-h-[calc(100svh-8rem)]">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
                    <header>
                        <p className="text-muted-foreground text-sm font-medium">Step 1 of 5 · Pick your seats</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Select Your Seats</h1>
                        <p className="text-muted-foreground mt-2">Choose an available seat for your selected screening.</p>
                    </header>

                    <Card>
                        <CardContent className="p-4 sm:p-6">
                            <ol className="relative grid grid-cols-4 gap-2" aria-label="Booking progress">
                                <li className="bg-border absolute top-4 right-[12.5%] left-[12.5%] h-0.5 list-none" aria-hidden="true" />
                                {['Seats', 'Ticket type', 'Summary', 'Payment'].map((step, index) => {
                                    const active = index === 0;
                                    return (
                                        <li key={step} className="relative flex flex-col items-center gap-2 text-center">
                                            <span
                                                aria-current={active ? 'step' : undefined}
                                                className={`relative z-10 flex size-9 items-center justify-center rounded-full border text-sm font-semibold ${
                                                    active
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'border-border bg-background text-muted-foreground'
                                                }`}
                                            >
                                                {active ? <Check className="size-4" /> : index + 1}
                                            </span>
                                            <span
                                                className={`text-xs font-medium sm:text-sm ${active ? 'text-foreground' : 'text-muted-foreground'}`}
                                            >
                                                {step}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                        </CardContent>
                    </Card>

                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Seat selection could not continue</AlertTitle>
                            <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <span>{error}</span>
                                <Button size="sm" variant="outline" onClick={() => void loadShowtimes()}>
                                    Reload seat map
                                </Button>
                            </AlertDescription>
                        </Alert>
                    )}

                    {loading ? (
                        <Card>
                            <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-16 text-sm">
                                <LoaderCircle className="size-4 animate-spin" />
                                Loading seats…
                            </CardContent>
                        </Card>
                    ) : !showtime ? (
                        <Card>
                            <CardContent className="flex flex-col items-center py-16 text-center">
                                <CalendarDays className="text-muted-foreground size-9" />
                                <h2 className="mt-4 text-lg font-semibold">Choose a showtime first</h2>
                                <p className="text-muted-foreground mt-1 text-sm">Select a movie screening to see its seat map.</p>
                                <Button asChild className="mt-5">
                                    <Link href={movieId ? `/showtimes/browse?movie_id=${movieId}` : '/showtimes/browse'}>Browse showtimes</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <form onSubmit={continueToTickets} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
                            <div className="flex flex-col gap-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>{showtime.movie.title}</CardTitle>
                                        <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                            <span className="inline-flex items-center gap-1.5">
                                                <CalendarDays className="text-primary size-4" />
                                                {formatShowtime(showtime.showtime_start)}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <Clock3 className="text-primary size-4" />
                                                Hall {showtime.cinema_hall.hall_number}
                                            </span>
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="grid gap-5 sm:grid-cols-[100px_minmax(0,1fr)]">
                                        <MoviePoster title={showtime.movie.title} className="hidden w-full sm:flex" />
                                        <div>
                                            <div className="mx-auto mb-8 max-w-lg">
                                                <div className="border-primary/40 bg-muted/40 text-muted-foreground rounded-t-[50%] border-t-4 py-2 text-center text-xs font-medium tracking-[0.3em] uppercase">
                                                    Screen
                                                </div>
                                            </div>
                                            {showtime.cinema_hall.seats.length ? (
                                                <div className="mx-auto grid max-w-xl grid-cols-5 justify-items-center gap-2 sm:grid-cols-8 md:grid-cols-10">
                                                    {showtime.cinema_hall.seats.map((seat) => {
                                                        const booked = reservedSeats.has(seat.id);
                                                        const selected = String(seat.id) === seatId;

                                                        return (
                                                            <button
                                                                key={seat.id}
                                                                type="button"
                                                                disabled={booked}
                                                                aria-pressed={selected}
                                                                aria-label={`Seat ${seat.seat_code}${booked ? ', booked' : selected ? ', selected' : ', available'}`}
                                                                onClick={() => setSeatId(String(seat.id))}
                                                                className={`flex size-11 flex-col items-center justify-center rounded-lg border text-[10px] font-medium transition-colors ${
                                                                    booked
                                                                        ? 'cursor-not-allowed border-slate-600 bg-slate-700 text-zinc-300'
                                                                        : selected
                                                                          ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                                                                          : 'border-primary/20 bg-background hover:border-primary hover:bg-primary/10'
                                                                }`}
                                                            >
                                                                <Armchair className="mb-0.5 size-3.5" />
                                                                {seat.seat_code}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="text-muted-foreground py-8 text-center text-sm">
                                                    No seats are configured for this hall.
                                                </p>
                                            )}
                                            <div className="text-muted-foreground mt-6 flex flex-wrap justify-center gap-5 text-xs">
                                                <span className="flex items-center gap-2">
                                                    <span className="border-primary/30 bg-background size-3 rounded-sm border" /> Available
                                                </span>
                                                <span className="flex items-center gap-2">
                                                    <span className="bg-primary size-3 rounded-sm" /> Selected
                                                </span>
                                                <span className="flex items-center gap-2">
                                                    <span className="size-3 rounded-sm bg-slate-700" /> Booked
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                                <Button asChild variant="outline" className="w-fit">
                                    <Link href={`/showtimes/browse?movie_id=${showtime.movie.id}`}>
                                        <ArrowLeft />
                                        Change showtime
                                    </Link>
                                </Button>
                            </div>

                            <Card className="xl:sticky xl:top-6">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Ticket className="text-primary size-5" />
                                        Your Selection
                                    </CardTitle>
                                    <CardDescription>Choose your seat to continue to ticket options.</CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-5">
                                    <div>
                                        <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">Movie</p>
                                        <p className="mt-1 font-semibold">{showtime.movie.title}</p>
                                        <p className="text-muted-foreground mt-1 text-sm">Rating {showtime.movie.rating} / 10</p>
                                    </div>
                                    <div className="text-muted-foreground flex flex-col gap-3 border-t pt-4 text-sm">
                                        <p className="flex items-start gap-2">
                                            <CalendarDays className="mt-0.5 size-4 shrink-0" />
                                            <span>{formatShowtime(showtime.showtime_start)}</span>
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Armchair className="size-4 shrink-0" />
                                            Hall {showtime.cinema_hall.hall_number}
                                            {selectedSeat && ` · Seat ${selectedSeat.seat_code}`}
                                        </p>
                                    </div>
                                    {selectedSeatIsReserved && (
                                        <p className="text-destructive text-sm">This seat has just been booked. Please choose another seat.</p>
                                    )}
                                    <Button type="submit" className="w-full" disabled={!selectedSeat || selectedSeatIsReserved || submitting}>
                                        {submitting && <LoaderCircle className="animate-spin" />}
                                        Continue to ticket type
                                    </Button>
                                </CardContent>
                            </Card>
                        </form>
                    )}
                </div>
            </main>
        </CustomerLayout>
    );
}
