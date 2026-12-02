<?php

namespace App\Http\Controllers;

use App\Models\Movie;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;

class MovieCatalogController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            Movie::query()
                ->whereHas('showtimes', fn (Builder $query) => $query->where('showtime_start', '>=', now()))
                ->with(['showtimes' => $this->upcomingShowtimes()])
                ->orderBy('title')
                ->get(['id', 'title', 'rating']),
        );
    }

    public function show(Movie $movie): JsonResponse
    {
        return response()->json(
            $movie->load(['showtimes' => $this->upcomingShowtimes()]),
        );
    }

    private function upcomingShowtimes(): \Closure
    {
        return fn (HasMany $query) => $query
            ->select(['id', 'movie_id', 'cinema_hall_id', 'showtime_start'])
            ->where('showtime_start', '>=', now())
            ->with([
                'cinemaHall:id,hall_number',
                'cinemaHall.seats:id,cinema_hall_id',
            ])
            ->withCount('bookings')
            ->orderBy('showtime_start');
    }
}
