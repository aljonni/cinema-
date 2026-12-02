import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import CustomerLayout from '@/layouts/customer-layout';
import { formatCurrency, requestJson } from '@/lib/cinema-api';
import { type SharedData } from '@/types';
import { type CheckoutDraft, type SeatSelectionDraft } from '@/types/cinema';
import { Link, router, usePage } from '@inertiajs/react';
import { Armchair, ArrowLeft, CalendarDays, Check, LoaderCircle, Ticket } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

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
    ticket_types: Record<string, number>;
};

function isSeatSelection(value: unknown): value is SeatSelectionDraft {
    if (!value || typeof value !== 'object') return false;
    const selection = value as Partial<SeatSelectionDraft>;

    return Number.isInteger(selection.movieId) && Number.isInteger(selection.showtimeId) && Number.isInteger(selection.seatId);
}

function formatShowtime(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

function displayTicketType(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function TicketType() {
    const { auth } = usePage<SharedData>().props;
    const [selection, setSelection] = useState<SeatSelectionDraft | null>(null);
    const [dependencies, setDependencies] = useState<BookingDependencies | null>(null);
    const [ticketType, setTicketType] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadSelection = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const rawSelection = sessionStorage.getItem('cinema-seat-selection');
            if (!rawSelection) {
                setError('Choose an available seat before selecting a ticket type.');
                setSelection(null);
                return;
            }

            let parsed: unknown;
            try {
                parsed = JSON.parse(rawSelection);
            } catch {
                setError('Your saved seat selection could not be read. Please choose a seat again.');
                setSelection(null);
                return;
            }

            if (!isSeatSelection(parsed)) {
                setError('Your saved seat selection is invalid. Please choose a seat again.');
                setSelection(null);
                return;
            }

            const data = await requestJson<BookingDependencies>('/movie-bookings/create');
            const showtime = data.showtimes.find((item) => item.id === parsed.showtimeId);

            if (!showtime || showtime.movie.id !== parsed.movieId || new Date(showtime.showtime_start).getTime() < Date.now()) {
                setError('That seat is no longer available. Return to seat selection and choose another one.');
                setSelection(null);
                return;
            }

            setDependencies(data);
            setSelection(parsed);
            const seat = showtime.cinema_hall.seats.find((item) => item.id === parsed.seatId);
            const reserved = showtime.bookings.some((booking) => booking.seat_id === parsed.seatId);
            if (!seat || reserved) {
                setError('That seat is no longer available. Return to seat selection and choose another one.');
                return;
            }

            setTicketType((current) => current || Object.keys(data.ticket_types)[0] || '');
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to load ticket options.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSelection();
    }, [loadSelection]);

    const showtime = useMemo(() => dependencies?.showtimes.find((item) => item.id === selection?.showtimeId) ?? null, [dependencies, selection]);
    const seat = showtime?.cinema_hall.seats.find((item) => item.id === selection?.seatId) ?? null;
    const seatUnavailable = !seat || (showtime?.bookings.some((booking) => booking.seat_id === selection?.seatId) ?? true);
    const ticketPrice = ticketType ? (dependencies?.ticket_types[ticketType] ?? 0) : 0;

    function continueToSummary() {
        if (!selection || !showtime || !seat || !dependencies || !ticketType) {
            setError('Your seat or ticket selection is incomplete. Please review it and try again.');
            return;
        }

        const draft: CheckoutDraft = {
            customerEmail: auth.user.email,
            movieId: showtime.movie.id,
            showtimeId: showtime.id,
            seatId: seat.id,
            ticketType,
            ticketPrice,
            serviceFee: 0,
            movieTitle: showtime.movie.title,
            movieRating: showtime.movie.rating,
            showtimeStart: showtime.showtime_start,
            hallNumber: showtime.cinema_hall.hall_number,
            seatCode: seat.seat_code,
        };

        sessionStorage.setItem('cinema-checkout', JSON.stringify(draft));
        sessionStorage.removeItem('cinema-seat-selection');
        setSubmitting(true);
        router.visit('/booking/summary');
    }

    const seatUrl =
        selection && showtime ? `/booking?movie_id=${showtime.movie.id}&showtime_id=${showtime.id}&seat_id=${selection.seatId}` : '/showtimes/browse';

    return (
        <CustomerLayout title="Select Ticket Type">
            <main className="bg-background min-h-[calc(100svh-8rem)]">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
                    <header>
                        <p className="text-muted-foreground text-sm font-medium">Step 2 of 5 · Ticket options</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Select Ticket Type</h1>
                        <p className="text-muted-foreground mt-2">Choose the ticket that best matches each person in your party.</p>
                    </header>

                    <Card>
                        <CardContent className="p-4 sm:p-6">
                            <ol className="relative grid grid-cols-4 gap-2" aria-label="Booking progress">
                                <li className="bg-border absolute top-4 right-[12.5%] left-[12.5%] h-0.5 list-none" aria-hidden="true" />
                                {['Seats', 'Ticket type', 'Summary', 'Payment'].map((step, index) => {
                                    const currentStep = index === 1;
                                    const complete = index === 0;

                                    return (
                                        <li key={step} className="relative flex flex-col items-center gap-2 text-center">
                                            <span
                                                className={`relative z-10 flex size-9 items-center justify-center rounded-full border text-sm font-semibold ${
                                                    complete || currentStep
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'border-border bg-background text-muted-foreground'
                                                }`}
                                            >
                                                {complete ? <Check className="size-4" /> : index + 1}
                                            </span>
                                            <span
                                                className={`text-xs font-medium sm:text-sm ${currentStep ? 'text-foreground' : 'text-muted-foreground'}`}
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
                            <AlertTitle>Ticket selection could not continue</AlertTitle>
                            <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <span>{error}</span>
                                {selection && (
                                    <Button size="sm" variant="outline" onClick={() => void loadSelection()}>
                                        Reload seat
                                    </Button>
                                )}
                            </AlertDescription>
                        </Alert>
                    )}

                    {loading ? (
                        <Card>
                            <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-16 text-sm">
                                <LoaderCircle className="size-4 animate-spin" />
                                Checking your seat…
                            </CardContent>
                        </Card>
                    ) : showtime && seat && !seatUnavailable ? (
                        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Choose your ticket</CardTitle>
                                    <CardDescription>Ticket prices are confirmed by the cinema when you reserve your seat.</CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-3">
                                    {Object.entries(dependencies?.ticket_types ?? {}).map(([type, price]) => {
                                        const selected = type === ticketType;

                                        return (
                                            <button
                                                key={type}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() => setTicketType(type)}
                                                className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-left transition ${
                                                    selected
                                                        ? 'border-primary bg-primary/10 ring-primary/40 ring-1'
                                                        : 'border-border bg-background hover:bg-accent'
                                                }`}
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span
                                                        className={`flex size-5 items-center justify-center rounded-full border ${
                                                            selected ? 'border-primary bg-primary text-white' : 'border-muted-foreground'
                                                        }`}
                                                    >
                                                        {selected && <Check className="size-3" />}
                                                    </span>
                                                    <span>
                                                        <span className="block font-semibold">{displayTicketType(type)}</span>
                                                        <span className="text-muted-foreground mt-1 block text-xs">
                                                            {type === 'student' || type === 'senior'
                                                                ? 'Valid ID may be requested'
                                                                : 'Single admission'}
                                                        </span>
                                                    </span>
                                                </span>
                                                <span className="text-primary font-bold">{formatCurrency(price)}</span>
                                            </button>
                                        );
                                    })}

                                    <div className="mt-2 flex flex-col-reverse justify-between gap-3 sm:flex-row">
                                        <Button asChild variant="outline">
                                            <Link href={seatUrl}>
                                                <ArrowLeft />
                                                Back to seats
                                            </Link>
                                        </Button>
                                        <Button onClick={continueToSummary} disabled={!ticketType || submitting}>
                                            {submitting && <LoaderCircle className="animate-spin" />}
                                            Continue to summary
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Your selection</CardTitle>
                                </CardHeader>
                                <CardContent className="grid gap-4 text-sm">
                                    <div>
                                        <p className="text-muted-foreground">Movie</p>
                                        <p className="mt-1 font-semibold">{showtime.movie.title}</p>
                                        <p className="text-muted-foreground mt-1">Rating {showtime.movie.rating} / 10</p>
                                    </div>
                                    <div className="text-muted-foreground flex items-start gap-2 border-t pt-4">
                                        <CalendarDays className="text-primary mt-0.5 size-4 shrink-0" />
                                        <span>{formatShowtime(showtime.showtime_start)}</span>
                                    </div>
                                    <div className="text-muted-foreground flex items-center gap-2">
                                        <Armchair className="text-primary size-4 shrink-0" />
                                        Hall {showtime.cinema_hall.hall_number} · Seat {seat.seat_code}
                                    </div>
                                    <div className="flex justify-between border-t pt-4 font-semibold">
                                        <span>{displayTicketType(ticketType)} ticket</span>
                                        <span>{formatCurrency(ticketPrice)}</span>
                                    </div>
                                    <div className="bg-muted/50 text-muted-foreground flex items-center gap-2 rounded-lg p-3 text-xs">
                                        <Ticket className="text-primary size-4 shrink-0" />
                                        Ticket reserved to {auth.user.email}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                        <Card>
                            <CardContent className="flex flex-col items-center py-14 text-center">
                                <Ticket className="text-muted-foreground size-9" />
                                <h2 className="mt-4 text-lg font-semibold">Choose a seat first</h2>
                                <p className="text-muted-foreground mt-1 text-sm">{error ?? 'Your seat selection is no longer available.'}</p>
                                <Button asChild className="mt-5">
                                    <Link href={seatUrl}>Return to seat selection</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>
        </CustomerLayout>
    );
}
