<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreReservationRequest;
use App\Http\Requests\UpdateReservationRequest;
use App\Models\Reservation;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ReservationController extends Controller
{
    /**
     * Display a listing of the reservations.
     */
    public function index(Request $request): Response
    {
        $reservations = Reservation::query()
            ->with('customer')
            ->when($request->search, function ($query, $search) {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Reservations/Index', [
            'reservations' => $reservations,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new reservation.
     */
    public function create(): Response
    {
        return Inertia::render('Reservations/Create');
    }

    /**
     * Store a newly created reservation in storage.
     */
    public function store(StoreReservationRequest $request): RedirectResponse
    {
        $reservation = Reservation::create($request->validated());

        event(new \App\Events\ReservationCreated($reservation));

        if ($request->wantsJson()) {
            return back()->with('success', 'Reservation created successfully.');
        }

        return redirect()->route('home')->with('success', 'Reservation created successfully.');
    }

    /**
     * Update the specified reservation in storage.
     */
    public function update(UpdateReservationRequest $request, Reservation $reservation): RedirectResponse
    {
        // Fallback for tests or cases where route model binding might be bypassed
        if (!$reservation->exists && $request->route('reservation')) {
            $reservation = Reservation::findOrFail($request->route('reservation'));
        }

        $reservation->update($request->validated());

        return back()->with('success', 'Reservation updated successfully.');
    }

    /**
     * Remove the specified reservation from storage.
     */
    public function destroy(Request $request, Reservation $reservation): RedirectResponse
    {
        // Fallback for tests or cases where route model binding might be bypassed
        if (!$reservation->exists && $request->route('reservation')) {
            $reservation = Reservation::findOrFail($request->route('reservation'));
        }

        $reservation->delete();

        return back()->with('success', 'Reservation deleted successfully.');
    }
}