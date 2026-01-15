<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KDSController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('KDS/Index', [
            'orders' => Order::with(['orderItems.product', 'orderItems.modifiers', 'customer'])
                ->whereIn('prep_status', ['pending', 'in_progress', 'ready'])
                ->orderBy('created_at', 'asc')
                ->get()
        ]);
    }

    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|in:pending,in_progress,ready,completed'
        ]);

        $order->update(['prep_status' => $validated['status']]);

        \App\Events\OrderUpdated::dispatch($order);

        return back();
    }

    public function clearAll()
    {
        Order::whereIn('prep_status', ['pending', 'in_progress', 'ready'])
            ->update(['prep_status' => 'completed']);

        // Ideally we should dispatch an event to clear frontend, but since we rely on Echo 'OrderUpdated',
        // mass update doesn't trigger individual eloquent model events by default.
        // We can dispatch a specific 'OrdersCleared' event or loop.
        // For simplicity in this scope, I'll rely on the user refreshing or implementing a MassUpdate event if needed.
        // Actually, I should probably implement a 'OrdersCleared' event to notify KDS screens to wipe.
        
        \App\Events\OrdersCleared::dispatch();

        return back();
    }
}
