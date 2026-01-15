<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ReportsController extends Controller
{
    public function index(Request $request): Response
    {
        $range = $request->input('range', '7d'); // 7d, 30d, month, year

        // Date Filter Logic
        $query = Order::query()->where('status', 'completed');
        if ($range === '7d') $query->where('created_at', '>=', now()->subDays(7));
        if ($range === '30d') $query->where('created_at', '>=', now()->subDays(30));
        
        // 1. Best Selling Items
        $topItems = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(total) as total_revenue'))
            ->whereHas('order', function($q) use ($range) {
                if ($range === '7d') $q->where('created_at', '>=', now()->subDays(7));
            })
            ->with('product')
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get()
            ->map(function($item) {
                return [
                    'name' => $item->product->name,
                    'quantity' => (float)$item->total_qty,
                    'revenue' => (float)$item->total_revenue,
                ];
            });

        // 2. Peak Hours (Heatmap)
        $hourExpression = DB::connection()->getDriverName() === 'sqlite' 
            ? 'strftime("%H", created_at)' 
            : 'HOUR(created_at)';

        $peakHours = Order::select(DB::raw("$hourExpression as hour"), DB::raw('COUNT(*) as count'))
            ->where('created_at', '>=', now()->subDays(30)) // Always look at 30d for trend
            ->groupBy('hour')
            ->orderBy('hour')
            ->get()
            ->map(function($item) {
                return ['hour' => (int)$item->hour, 'count' => (int)$item->count];
            });

        // 3. Revenue & Profit Trend (Daily)
        $revenueData = Order::select(
                DB::raw('DATE(created_at) as date'), 
                DB::raw('SUM(total) as revenue'), 
                DB::raw('SUM(cost) as total_cost'),
                DB::raw('COUNT(*) as orders')
            )
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function($item) {
                return [
                    'date' => $item->date,
                    'revenue' => (float)$item->revenue,
                    'profit' => (float)$item->revenue - (float)$item->total_cost,
                    'orders' => (int)$item->orders,
                ];
            });

        // 4. Advanced: COGS & Profit
        $financials = Order::where('status', 'completed')
            ->when($range === '7d', fn($q) => $q->where('created_at', '>=', now()->subDays(7)))
            ->when($range === '30d', fn($q) => $q->where('created_at', '>=', now()->subDays(30)))
            ->select(
                DB::raw('SUM(total) as sales'),
                DB::raw('SUM(cost) as cogs')
            )
            ->first();

        $profit = (float)($financials->sales ?? 0) - (float)($financials->cogs ?? 0);
        $margin = $financials->sales > 0 ? ($profit / $financials->sales) * 100 : 0;

        return Inertia::render('Reports/Index', [
            'topItems' => $topItems,
            'peakHours' => $peakHours,
            'revenueData' => $revenueData,
            'financials' => [
                'sales' => (float)($financials->sales ?? 0),
                'cogs' => (float)($financials->cogs ?? 0),
                'profit' => (float)$profit,
                'margin' => round($margin, 1),
            ],
            'filters' => [
                'range' => $range
            ]
        ]);
    }
}