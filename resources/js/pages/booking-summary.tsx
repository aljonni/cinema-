import { MoviePoster } from '@/components/movie-poster';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CustomerLayout from '@/layouts/customer-layout';
import { formatCurrency } from '@/lib/cinema-api';
import { type CheckoutDraft } from '@/types/cinema';
import { Link, router } from '@inertiajs/react';
import { Armchair, CalendarDays, LoaderCircle, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';

function isCheckoutDraft(value: unknown): value is CheckoutDraft {
    if (!value || typeof value !== 'object') return false;
    const draft = value as Partial<CheckoutDraft>;

    return (
        typeof draft.customerEmail === 'string' &&
        Number.isInteger(draft.movieId) &&
        Number.isInteger(draft.showtimeId) &&
        Number.isInteger(draft.seatId) &&
        typeof draft.ticketType === 'string' &&
        typeof draft.ticketPrice === 'number' &&
        typeof draft.serviceFee === 'number' &&
        typeof draft.movieTitle === 'string' &&
        typeof draft.movieRating === 'string' &&
        typeof draft.showtimeStart === 'string' &&
        typeof draft.hallNumber === 'string' &&
        typeof draft.seatCode === 'string'
    );
}

function formatShowtime(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

export default function BookingSummary() {
    const [draft, setDraft] = useState<CheckoutDraft | null>(null);
    const [loading, setLoading] = useState(true);
    const [issue, setIssue] = useState<string | null>(null);

    useEffect(() => {
        const rawDraft = sessionStorage.getItem('cinema-checkout');
        if (!rawDraft) {
            setIssue('Your booking details are missing. Select a showtime and seat to start again.');
            setLoading(false);
            return;
        }

        try {
            const parsed: unknown = JSON.parse(rawDraft);
            if (!isCheckoutDraft(parsed)) {
                setIssue('Your saved booking details are invalid. Please start a new booking.');
            } else {
                setDraft(parsed);
            }
        } catch {
            setIssue('Your saved booking details could not be read. Please start a new booking.');
        } finally {
            setLoading(false);
        }
    }, []);

    return (
        <CustomerLayout title="Booking Summary">
            <main className="bg-background min-h-[calc(100svh-8rem)]">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
                    <header>
                        <p className="text-muted-foreground text-sm font-medium">Step 3 of 5</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Booking Summary</h1>
                        <p className="text-muted-foreground mt-2">Review your seats and ticket details before payment.</p>
                    </header>

                    {loading ? (
                        <Card>
                            <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-16 text-sm">
                                <LoaderCircle className="size-4 animate-spin" />
                                Loading your booking…
                            </CardContent>
                        </Card>
                    ) : issue || !draft ? (
                        <Alert variant="destructive">
                            <AlertTitle>Booking details unavailable</AlertTitle>
                            <AlertDescription className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <span>{issue ?? 'Start a new booking to continue.'}</span>
                                <Button asChild size="sm">
                                    <Link href="/movies">Browse movies</Link>
                                </Button>
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Ticket className="text-primary size-5" />
                                        Your tickets
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-col gap-5 sm:flex-row">
                                        <MoviePoster title={draft.movieTitle} className="w-full max-w-40 shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <h2 className="text-xl font-bold">{draft.movieTitle}</h2>
                                            <p className="text-muted-foreground mt-1 text-sm">Rating {draft.movieRating} / 10</p>
                                            <div className="text-muted-foreground mt-5 grid gap-3 text-sm">
                                                <p className="flex items-start gap-2">
                                                    <CalendarDays className="text-primary mt-0.5 size-4 shrink-0" />
                                                    <span>{formatShowtime(draft.showtimeStart)}</span>
                                                </p>
                                                <p className="flex items-center gap-2">
                                                    <Armchair className="text-primary size-4 shrink-0" />
                                                    Hall {draft.hallNumber} · Seat {draft.seatCode}
                                                </p>
                                                <p className="flex items-center gap-2">
                                                    <Ticket className="text-primary size-4 shrink-0" />
                                                    {draft.ticketType.charAt(0).toUpperCase() + draft.ticketType.slice(1)} ticket
                                                </p>
                                            </div>
                                            <p className="text-muted-foreground mt-5 text-xs break-all">{draft.customerEmail}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Price details</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between gap-3 text-sm">
                                        <span className="text-muted-foreground">Ticket</span>
                                        <span>{formatCurrency(draft.ticketPrice)}</span>
                                    </div>
                                    <div className="flex justify-between gap-3 text-sm">
                                        <span className="text-muted-foreground">Service fee</span>
                                        <span>{formatCurrency(draft.serviceFee)}</span>
                                    </div>
                                    <div className="flex justify-between border-t pt-4 text-lg font-bold">
                                        <span>Total</span>
                                        <span className="text-primary">{formatCurrency(draft.ticketPrice + draft.serviceFee)}</span>
                                    </div>
                                    <div className="grid gap-3 pt-2">
                                        <Button onClick={() => router.visit('/payment')}>Continue to payment</Button>
                                        <Button asChild variant="outline">
                                            <Link href={`/booking?movie_id=${draft.movieId}&showtime_id=${draft.showtimeId}`}>Back to seats</Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            </main>
        </CustomerLayout>
    );
}
