import { MoviePoster } from '@/components/movie-poster';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import CustomerLayout from '@/layouts/customer-layout';
import { formatCurrency, requestJson } from '@/lib/cinema-api';
import { type CustomerBooking, type Paginated } from '@/types/cinema';
import { Link } from '@inertiajs/react';
import { CalendarDays, ChevronLeft, ChevronRight, LoaderCircle, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';

function formatShowtime(value: string): string {
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

function statusStyle(status: string): string {
    if (status === 'paid') return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
    if (status === 'failed' || status === 'refunded') return 'border-red-500/30 bg-red-500/10 text-red-300';
    return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
}

export default function MyBookings() {
    const [page, setPage] = useState(1);
    const [bookings, setBookings] = useState<Paginated<CustomerBooking> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);
        requestJson<Paginated<CustomerBooking>>(`/my-bookings/data?page=${page}`)
            .then((result) => {
                if (!cancelled) setBookings(result);
            })
            .catch((reason: unknown) => {
                if (!cancelled) setError(reason instanceof Error ? reason.message : 'Unable to load your bookings.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [page]);

    return (
        <CustomerLayout title="My Bookings">
            <main className="bg-background min-h-[calc(100svh-8rem)]">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
                    <header>
                        <p className="text-muted-foreground text-sm font-medium">Your cinema account</p>
                        <h1 className="mt-1 text-3xl font-semibold tracking-tight">My Bookings</h1>
                        <p className="text-muted-foreground mt-2">View your upcoming and past movie reservations.</p>
                    </header>

                    {error && (
                        <Alert variant="destructive">
                            <AlertTitle>Bookings could not be loaded</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    {loading ? (
                        <Card>
                            <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-16 text-sm">
                                <LoaderCircle className="size-4 animate-spin" />
                                Loading your bookings…
                            </CardContent>
                        </Card>
                    ) : bookings?.data.length ? (
                        <>
                            <div className="grid gap-4">
                                {bookings.data.map((booking) => (
                                    <Card key={booking.booking_id} className="border-border/80 overflow-hidden">
                                        <CardContent className="grid gap-5 p-4 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:items-center sm:p-5">
                                            <MoviePoster title={booking.showtime.movie.title} className="hidden w-full sm:flex" />
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h2 className="text-lg font-bold">{booking.showtime.movie.title}</h2>
                                                    <Badge variant="outline" className={`capitalize ${statusStyle(booking.payment_status)}`}>
                                                        {booking.payment_status}
                                                    </Badge>
                                                </div>
                                                <p className="text-muted-foreground mt-2 flex items-center gap-2 text-sm">
                                                    <CalendarDays className="size-4 shrink-0" />
                                                    {formatShowtime(booking.showtime.showtime_start)}
                                                </p>
                                                <p className="text-muted-foreground mt-1 text-sm">
                                                    Hall {booking.showtime.cinema_hall.hall_number} · Seat {booking.seat.seat_code} ·{' '}
                                                    {booking.ticket_type} ticket
                                                </p>
                                                <p className="text-muted-foreground mt-2 text-xs">
                                                    Booking #{booking.booking_id} · {booking.customer_email}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                                                <p className="text-primary font-bold">{formatCurrency(booking.total_amount)}</p>
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/booking/confirmation/${booking.booking_id}`}>
                                                        <Ticket />
                                                        View ticket
                                                    </Link>
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                            {bookings.last_page > 1 && (
                                <div className="text-muted-foreground flex items-center justify-between text-sm">
                                    <span>
                                        Page {bookings.current_page} of {bookings.last_page} · {bookings.total} bookings
                                    </span>
                                    <div className="flex gap-2">
                                        <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                                            <ChevronLeft />
                                            Previous
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={page >= bookings.last_page}
                                            onClick={() => setPage((current) => current + 1)}
                                        >
                                            Next
                                            <ChevronRight />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <Card>
                            <CardContent className="flex flex-col items-center py-16 text-center">
                                <Ticket className="text-muted-foreground size-9" />
                                <h2 className="mt-4 text-lg font-semibold">No bookings yet</h2>
                                <p className="text-muted-foreground mt-1 text-sm">Your reserved movie tickets will appear here.</p>
                                <Button asChild className="mt-5">
                                    <Link href="/movies">Browse movies</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>
        </CustomerLayout>
    );
}
