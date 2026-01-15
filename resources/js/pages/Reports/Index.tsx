import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, TrendingUp, ShoppingCart, Activity } from 'lucide-react';
import { useEffect } from 'react';

interface Props {
    topItems: { name: string; quantity: number; revenue: number }[];
    peakHours: { hour: number; count: number }[];
    revenueData: { date: string; revenue: number; orders: number }[];
    financials: { sales: number; cogs: number; profit: number; margin: number };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reports',
        href: '/reports',
    },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function Index({ topItems, peakHours, revenueData, financials }: Props) {
    const formatCurrency = (val: number | string) => `$${Number(val || 0).toFixed(2)}`;

    useEffect(() => {
        let echoRetryInterval: any;

        const initEcho = () => {
            if (window.Echo) {
                console.log('Reports: Initializing WebSocket listeners...');
                const channel = window.Echo.channel('orders');
                
                channel.listen('OrderCreated', () => {
                    console.log('Reports: Received [OrderCreated] event -> Reloading data');
                    router.reload({ only: ['topItems', 'peakHours', 'revenueData', 'financials'] });
                });
                
                channel.listen('OrderUpdated', () => {
                    console.log('Reports: Received [OrderUpdated] event -> Reloading data');
                    router.reload({ only: ['topItems', 'peakHours', 'revenueData', 'financials'] });
                });

                if (echoRetryInterval) clearInterval(echoRetryInterval);
                return true;
            }
            return false;
        };

        if (!initEcho()) {
            console.warn('Reports: window.Echo not found, retrying...');
            echoRetryInterval = setInterval(() => {
                if (initEcho()) {
                    console.log('Reports: window.Echo found and initialized');
                }
            }, 1000);
        }

        return () => {
            if (echoRetryInterval) clearInterval(echoRetryInterval);
            if (window.Echo) {
                window.Echo.leave('orders');
            }
        };
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sales Analytics" />
            <div className="p-6 space-y-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold tracking-tight">Sales Analytics</h1>
                </div>

                {/* KPI Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(financials.sales)}</div>
                            <p className="text-xs text-muted-foreground">Gross sales this period</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Gross Profit</CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(financials.profit)}</div>
                            <p className="text-xs text-muted-foreground">{financials.margin}% margin</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">COGS</CardTitle>
                            <Activity className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{formatCurrency(financials.cogs)}</div>
                            <p className="text-xs text-muted-foreground">Cost of goods sold</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{revenueData.reduce((acc, curr) => acc + curr.orders, 0)}</div>
                            <p className="text-xs text-muted-foreground">Total orders</p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    {/* Revenue Trend */}
                    <Card className="col-span-4">
                        <CardHeader>
                            <CardTitle>Revenue Trend</CardTitle>
                            <CardDescription>Daily sales performance over the last 30 days.</CardDescription>
                        </CardHeader>
                        <CardContent className="pl-2">
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={revenueData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis 
                                            dataKey="date" 
                                            tickLine={false} 
                                            axisLine={false} 
                                            tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} 
                                            minTickGap={30}
                                        />
                                        <YAxis 
                                            tickLine={false} 
                                            axisLine={false} 
                                            tickFormatter={(value) => `$${value}`} 
                                        />
                                        <Tooltip 
                                            formatter={(value: number) => [`$${value}`, 'Revenue']}
                                            labelFormatter={(label) => new Date(label).toLocaleDateString()}
                                        />
                                        <Line type="monotone" dataKey="revenue" stroke="#8884d8" strokeWidth={2} activeDot={{ r: 8 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Best Selling Items */}
                    <Card className="col-span-3">
                        <CardHeader>
                            <CardTitle>Top Selling Items</CardTitle>
                            <CardDescription>By quantity sold.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[300px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={topItems} layout="vertical" margin={{ left: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                                        <Tooltip cursor={{ fill: 'transparent' }} />
                                        <Bar dataKey="quantity" fill="#00C49F" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Peak Hours */}
                <Card>
                    <CardHeader>
                        <CardTitle>Peak Hours (Heatmap)</CardTitle>
                        <CardDescription>Average transaction volume by hour of day.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={peakHours}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#8884d8" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
