import { MoviePoster } from '@/components/movie-poster';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import CustomerLayout from '@/layouts/customer-layout';
import { formatCurrency, requestJson } from '@/lib/cinema-api';
import { type CustomerBooking } from '@/types/cinema';
import { Link } from '@inertiajs/react';
import { Armchair, CalendarDays, Check, Clock3, Home, LoaderCircle, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';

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

export default function BookingConfirmation({ bookingId }: { bookingId: number }) {
    const [booking, setBooking] = useState<CustomerBooking | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        requestJson<CustomerBooking>(`/my-bookings/${bookingId}/data`)
            .then(setBooking)
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Unable to load the booking confirmation.'))
            .finally(() => setLoading(false));
    }, [bookingId]);

    return (
        <CustomerLayout title="Booking Confirmation">
            <main className="bg-background min-h-[calc(100svh-8rem)]">
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
                    {loading ? (
                        <Card>
                            <CardContent className="text-muted-foreground flex items-center justify-center gap-2 py-20 text-sm">
                                <LoaderCircle className="size-4 animate-spin" />
                                Loading your ticket…
                            </CardContent>
                        </Card>
                    ) : error || !booking ? (
                        <Alert variant="destructive">
                            <AlertTitle>Ticket unavailable</AlertTitle>
                            <AlertDescription className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <span>{error ?? 'This booking could not be found in your account.'}</span>
                                <Button asChild size="sm">
                                    <Link href="/my-bookings">View my bookings</Link>
                                </Button>
                            </AlertDescription>
                        </Alert>
                    ) : (
                        <>
                            <div className="text-center">
                                <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                                    <Check className="size-8" />
                                </span>
                                <p className="text-muted-foreground mt-4 text-xs font-medium">Step 5 of 5</p>
                                <p className="mt-5 text-sm font-semibold tracking-[0.2em] text-emerald-400 uppercase">Booking confirmed</p>
                                <h1 className="mt-2 text-3xl font-black tracking-tight">You’re going to the movies!</h1>
                                <p className="text-muted-foreground mt-2">Your booking is saved. Keep these details handy at the cinema.</p>
                            </div>

                            <Card className="border-primary/20 overflow-hidden">
                                <CardContent className="grid gap-6 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-7">
                                    <MoviePoster title={booking.showtime.movie.title} className="mx-auto w-full max-w-44" />
                                    <div>
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="text-muted-foreground text-xs font-semibold tracking-[0.2em] uppercase">Your ticket</p>
                                                <h2 className="mt-2 text-2xl font-black">{booking.showtime.movie.title}</h2>
                                            </div>
                                            <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-300 capitalize">
                                                {booking.payment_status}
                                            </Badge>
                                        </div>
                                        <div className="text-muted-foreground mt-6 grid gap-4 text-sm sm:grid-cols-2">
                                            <p className="flex items-start gap-2">
                                                <CalendarDays className="text-primary mt-0.5 size-4 shrink-0" />
                                                <span>{formatShowtime(booking.showtime.showtime_start)}</span>
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Clock3 className="text-primary size-4 shrink-0" />
                                                Hall {booking.showtime.cinema_hall.hall_number}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Armchair className="text-primary size-4 shrink-0" />
                                                Seat {booking.seat.seat_code}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <Ticket className="text-primary size-4 shrink-0" />
                                                {booking.ticket_type} · {formatCurrency(booking.total_amount)}
                                            </p>
                                        </div>
                                        <div className="border-border mt-6 flex items-center justify-between gap-4 border-t pt-5">
                                            <div>
                                                <p className="text-muted-foreground text-xs">Booking reference</p>
                                                <p className="mt-1 font-mono font-bold">CM-{booking.booking_id.toString().padStart(6, '0')}</p>
                                            </div>
                                            <span aria-hidden="true" className="grid size-14 grid-cols-4 gap-0.5 rounded bg-white p-1.5">
                                                {Array.from({ length: 16 }, (_, index) => (
                                                    <span
                                                        key={index}
                                                        className={index % 3 === 0 || index % 5 === 0 ? 'bg-zinc-900' : 'bg-zinc-200'}
                                                    />
                                                ))}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                            {booking.payment_status === 'pending' && (
                                <p className="text-muted-foreground text-center text-xs">
                                    Payment processing is not configured; no online charge was made. Pay at the cinema if you chose cash.
                                </p>
                            )}
                            <div className="flex flex-wrap justify-center gap-3">
                                <Button asChild>
                                    <Link href="/my-bookings">View My Bookings</Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href="/">
                                        <Home />
                                        Back to home
                                    </Link>
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </CustomerLayout>
    );
}
