import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { Search, Eye } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';

interface Order {
    id: number;
    invoice_number: string;
    total: string;
    cost: string;
    status: string;
    prep_status: string;
    created_at: string;
    customer: { name: string } | null;
    user: { name: string };
}

interface Props {
    orders: {
        data: Order[];
        links: any[];
        total: number;
    };
    total_amount: number;
    total_cost: number;
    customers: { id: number; name: string }[];
    filters: {
        search?: string;
        customer_id?: string;
        date?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Orders',
        href: '/orders',
    },
];

export default function Index({ orders, total_amount, total_cost, customers, filters }: Props) {
    const isFirstRender = useRef(true);
    const [search, setSearch] = useState(filters.search || '');
    const [customerId, setCustomerId] = useState(filters.customer_id || 'all');
    const [date, setDate] = useState(filters.date || '');

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get('/orders', {
                search,
                customer_id: customerId === 'all' ? null : customerId,
                date
            }, { preserveState: true, replace: true });
        }, 500);
        return () => clearTimeout(timer);
    }, [search, customerId, date]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Orders" />
            <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold">Orders History</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white dark:bg-sidebar p-4 rounded-lg border border-sidebar-border shadow-sm">
                        <div className="text-sm text-muted-foreground mb-1">Total Revenue</div>
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            ${total_amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                    <div className="bg-white dark:bg-sidebar p-4 rounded-lg border border-sidebar-border shadow-sm">
                        <div className="text-sm text-muted-foreground mb-1">Total Cost</div>
                        <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                            ${total_cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                    <div className="bg-white dark:bg-sidebar p-4 rounded-lg border border-sidebar-border shadow-sm">
                        <div className="text-sm text-muted-foreground mb-1">Total Profit</div>
                        <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                            ${(total_amount - total_cost).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4 mb-6">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Invoice number..."
                            className="pl-10"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="w-48">
                        <Select value={customerId} onValueChange={setCustomerId}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Customers" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Customers</SelectItem>
                                {customers.map(c => (
                                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-48">
                        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                </div>

                <div className="bg-white dark:bg-sidebar rounded-lg border border-sidebar-border overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground text-sm">
                                <th className="p-4 font-medium">Invoice</th>
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Total</th>
                                <th className="p-4 font-medium">Profit</th>
                                <th className="p-4 font-medium text-center">Status</th>
                                <th className="p-4 font-medium text-center">Prep</th>
                                <th className="p-4 font-medium">Cashier</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.data.map((order) => (
                                <tr key={order.id} className="border-b border-sidebar-border last:border-0 hover:bg-sidebar-accent/30 transition-colors">
                                    <td className="p-4 font-mono text-sm">{order.invoice_number}</td>
                                    <td className="p-4">{order.customer?.name || 'Walk-in'}</td>
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium">{new Date(order.created_at).toLocaleDateString()}</span>
                                            <span className="text-[10px] text-muted-foreground">
                                                {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 font-bold text-sm">${order.total}</td>
                                    <td className="p-4 text-sm font-medium text-green-600 dark:text-green-400">
                                        ${(parseFloat(order.total) - parseFloat(order.cost)).toFixed(2)}
                                    </td>
                                    <td className="p-4 text-center">
                                        <Badge variant={order.status === 'completed' ? 'default' : 'secondary'} className="capitalize">
                                            {order.status}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-center">
                                        <Badge variant={order.prep_status === 'completed' ? 'outline' : 'secondary'} className="capitalize border-blue-500 text-blue-500">
                                            {order.prep_status}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-sm">{order.user.name}</td>
                                    <td className="p-4 text-right">
                                        <Link href={`/orders/${order.id}`}>
                                            <Button variant="ghost" size="icon">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {orders.data.length === 0 && (
                                <tr>
                                    <td colSpan={9} className="p-8 text-center text-muted-foreground">
                                        No orders found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {orders.data.length} of {orders.total} orders
                    </div>
                    <div className="flex gap-2">
                        {orders.links.map((link, i) => (
                            <Link
                                key={i}
                                href={link.url || ''}
                                className={`px-3 py-1 text-sm rounded border transition-colors ${
                                    link.active 
                                        ? 'bg-primary text-primary-foreground border-primary' 
                                        : 'bg-white dark:bg-sidebar border-sidebar-border hover:bg-sidebar-accent'
                                } ${!link.url ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}