import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { index as posIndex } from '@/actions/App/Http/Controllers/POSController';
import { index as reservationsIndex } from '@/actions/App/Http/Controllers/ReservationController';
import { create as productsCreate } from '@/actions/App/Http/Controllers/ProductController';
import { index as ingredientsIndex } from '@/actions/App/Http/Controllers/IngredientController';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { DollarSign, ShoppingBag, TrendingUp, Package, ArrowRight, AlertTriangle, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Order {
    id: number;
    invoice_number: string;
    total: string;
    created_at: string;
    customer: { name: string } | null;
}

interface Ingredient {
    id: number;
    name: string;
    stock: string;
    unit: string;
    alert_level: string;
}

interface WasteRecord {
    id: number;
    amount: string;
    reason: string;
    created_at: string;
    ingredient: {
        name: string;
        unit: string;
    };
    user: {
        name: string;
    };
}

interface Props {
    stats: {
        total_revenue: string;
        today_sales: string;
        today_orders_count: number;
        top_product: string;
    };
    recent_orders: Order[];
    low_stock_ingredients: Ingredient[];
    recent_waste: WasteRecord[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard({ stats, recent_orders, low_stock_ingredients, recent_waste }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="p-6 space-y-6">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">${stats.total_revenue}</div>
                            <p className="text-xs text-muted-foreground">Lifetime earnings</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">${stats.today_sales}</div>
                            <p className="text-xs text-muted-foreground">{stats.today_orders_count} orders today</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Top Product</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold truncate">{stats.top_product}</div>
                            <p className="text-xs text-muted-foreground">Most sold item</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Orders</CardTitle>
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.today_orders_count}</div>
                            <p className="text-xs text-muted-foreground">Transactions today</p>
                        </CardContent>
                    </Card>
                </div>

                {low_stock_ingredients && low_stock_ingredients.length > 0 && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                            <h3 className="font-bold text-red-700 dark:text-red-300">Low Stock Alerts</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {low_stock_ingredients.map((item) => (
                                <div key={item.id} className="bg-white dark:bg-black border border-red-100 dark:border-red-900/50 p-3 rounded shadow-sm flex justify-between items-center">
                                    <span className="font-medium">{item.name}</span>
                                    <Badge variant="destructive">
                                        {parseFloat(item.stock).toFixed(1)} {item.unit}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Card className="col-span-4">
                        <CardHeader>
                            <CardTitle>Recent Orders</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-8">
                                {recent_orders.map((order) => (
                                    <div key={order.id} className="flex items-center">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none">
                                                {order.customer?.name || 'Walk-in Customer'}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {order.invoice_number} • {new Date(order.created_at).toLocaleTimeString()}
                                            </p>
                                        </div>
                                        <div className="ml-auto font-medium">+${order.total}</div>
                                    </div>
                                ))}
                                {recent_orders.length === 0 && (
                                    <div className="text-center py-10 text-muted-foreground">
                                        No recent orders found.
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    
                    <div className="col-span-3 space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Quick Actions</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                <Link href={posIndex().url}>
                                    <Button className="w-full justify-start" variant="outline">
                                        <ShoppingBag className="mr-2 h-4 w-4" /> Open POS
                                    </Button>
                                </Link>
                                <Link href={reservationsIndex().url}>
                                    <Button className="w-full justify-start" variant="outline">
                                        <TrendingUp className="mr-2 h-4 w-4" /> Manage Reservations
                                    </Button>
                                </Link>
                                <Link href={productsCreate().url}>
                                    <Button className="w-full justify-start" variant="outline">
                                        <Package className="mr-2 h-4 w-4" /> Add New Product
                                    </Button>
                                </Link>
                                <Link href={ingredientsIndex().url}>
                                    <Button className="w-full justify-start" variant="outline">
                                        <AlertTriangle className="mr-2 h-4 w-4" /> Manage Ingredients
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>

                        {/* Recent Waste Section */}
                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle>Recent Waste</CardTitle>
                                    <Trash2 className="h-4 w-4 text-muted-foreground" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {recent_waste && recent_waste.length > 0 ? (
                                        recent_waste.map((waste) => (
                                            <div key={waste.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0 last:pb-0">
                                                <div>
                                                    <div className="font-medium">{waste.ingredient.name}</div>
                                                    <div className="text-xs text-muted-foreground">{waste.reason} • {new Date(waste.created_at).toLocaleDateString()}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold text-red-600">
                                                        -{parseFloat(waste.amount).toFixed(1)} {waste.ingredient.unit}
                                                    </div>
                                                    <div className="text-[10px] text-muted-foreground">{waste.user.name}</div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-4 text-muted-foreground text-sm">
                                            No waste reported recently.
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
