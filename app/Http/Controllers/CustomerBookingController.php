<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMovieBookingRequest;
use App\Models\MovieBooking;
use App\Services\MovieBookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerBookingController extends Controller
{
    public function index(Request $request, MovieBookingService $service): JsonResponse
    {
        return response()->json($service->getCustomerBookings($request->user()->email));
    }

    public function show(Request $request, MovieBooking $booking, MovieBookingService $service): JsonResponse
    {
        return response()->json($service->getCustomerBooking($booking, $request->user()->email));
    }

    public function store(StoreMovieBookingRequest $request, MovieBookingService $service): JsonResponse
    {
        $data = $request->validated();
        $data['customer_email'] = strtolower($request->user()->email);

        return response()->json($service->createMovieBooking($data), 201);
    }
}
