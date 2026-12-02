export type CatalogSeat = {
    id: number;
};

export type CatalogShowtime = {
    id: number;
    movie_id: number;
    cinema_hall_id: number;
    showtime_start: string;
    bookings_count: number;
    cinema_hall: {
        id: number;
        hall_number: string;
        seats: CatalogSeat[];
    };
};

export type CatalogMovie = {
    id: number;
    title: string;
    rating: string;
    showtimes: CatalogShowtime[];
};

export type SeatSelectionDraft = {
    movieId: number;
    showtimeId: number;
    seatId: number;
};

export type CheckoutDraft = {
    customerEmail: string;
    movieId: number;
    showtimeId: number;
    seatId: number;
    ticketType: string;
    ticketPrice: number;
    serviceFee: number;
    movieTitle: string;
    movieRating: string;
    showtimeStart: string;
    hallNumber: string;
    seatCode: string;
};

export type CustomerBooking = {
    booking_id: number;
    customer_email: string;
    ticket_type: string;
    payment_method: string | null;
    total_amount: string;
    payment_status: string;
    created_at: string;
    showtime: {
        id: number;
        showtime_start: string;
        movie: {
            id: number;
            title: string;
            rating: string;
        };
        cinema_hall: {
            hall_number: string;
        };
    };
    seat: {
        seat_code: string;
    };
};

export type Paginated<T> = {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
};
