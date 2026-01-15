<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Order::query()
            ->when($request->search, function ($query, $search) {
                $query->where('invoice_number', 'like', "%{$search}%");
            })
            ->when($request->customer_id, function ($query, $customerId) {
                $query->where('customer_id', $customerId);
            })
            ->when($request->date, function ($query, $date) {
                $query->whereDate('created_at', $date);
            });

        $totalAmount = (clone $query)->sum('total');
        $totalCost = (clone $query)->sum('cost');

        $orders = $query->with(['customer', 'user'])
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Orders/Index', [
            'orders' => $orders,
            'total_amount' => (float) $totalAmount,
            'total_cost' => (float) $totalCost,
            'customers' => Customer::all(),
            'filters' => $request->only(['search', 'customer_id', 'date']),
        ]);
    }

    public function show(Order $order): Response
    {
        return Inertia::render('Orders/Show', [
            'order' => $order->load(['customer', 'user', 'orderItems.product']),
        ]);
    }
}
