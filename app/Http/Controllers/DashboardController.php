<?php

namespace App\Http\Controllers;

use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Waste;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $totalRevenue = Order::sum('total');
        $totalCost = Order::sum('cost');
        $todaySales = Order::whereDate('created_at', today())->sum('total');
        $todayCost = Order::whereDate('created_at', today())->sum('cost');
        $todayOrdersCount = Order::whereDate('created_at', today())->count();

        $topSellingProduct = OrderItem::select('product_id', DB::raw('SUM(quantity) as total_qty'))
            ->groupBy('product_id')
            ->orderByDesc('total_qty')
            ->with('product')
            ->first();

        $recentOrders = Order::with('customer')
            ->latest()
            ->limit(5)
            ->get();

        // Inventory Alerts
        $lowStockIngredients = Ingredient::whereRaw('stock <= alert_level')->get();

        // Recent Waste
        $recentWaste = Waste::with(['ingredient', 'user'])
            ->latest()
            ->limit(5)
            ->get();

        return Inertia::render('Dashboard', [
            'stats' => [
                'total_revenue' => number_format($totalRevenue, 2),
                'total_profit' => number_format($totalRevenue - $totalCost, 2),
                'today_sales' => number_format($todaySales, 2),
                'today_profit' => number_format($todaySales - $todayCost, 2),
                'today_orders_count' => $todayOrdersCount,
                'top_product' => $topSellingProduct ? $topSellingProduct->product->name : 'N/A',
            ],
            'recent_orders' => $recentOrders,
            'low_stock_ingredients' => $lowStockIngredients,
            'recent_waste' => $recentWaste,
        ]);
    }
}