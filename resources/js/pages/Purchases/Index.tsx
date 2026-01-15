import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Plus, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Purchase {
    id: number;
    invoice_number: string;
    total: string;
    date: string;
    status: string;
    supplier: { name: string };
    user: { name: string };
    purchase_items_count: number;
    purchase_items: {
        product?: { name: string };
        ingredient?: { name: string };
    }[];
}

interface Props {
    purchases: {
        data: Purchase[];
        links: any[];
        total: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Purchases',
        href: '/purchases',
    },
];

export default function Index({ purchases }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Purchases" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Purchases</h1>
                    <Link href="/purchases/create">
                        <Button>
                            <Plus className="w-4 h-4 mr-2" /> New Purchase
                        </Button>
                    </Link>
                </div>

                <div className="bg-white dark:bg-sidebar rounded-lg border border-sidebar-border overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground">
                                <th className="p-4 font-medium">Invoice</th>
                                <th className="p-4 font-medium">Supplier</th>
                                <th className="p-4 font-medium">Items</th>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Total</th>
                                <th className="p-4 font-medium">Recorded By</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchases.data.map((purchase) => (
                                <tr key={purchase.id} className="border-b border-sidebar-border last:border-0 hover:bg-sidebar-accent/30 transition-colors">
                                    <td className="p-4">
                                        <div className="font-mono font-bold text-sm">{purchase.invoice_number}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="font-medium">{purchase.supplier.name}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-bold text-primary">
                                                {purchase.purchase_items_count} {purchase.purchase_items_count === 1 ? 'item' : 'items'}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground truncate max-w-[200px]">
                                                {purchase.purchase_items.map(i => i.product?.name || i.ingredient?.name).join(', ')}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm">
                                        {new Date(purchase.date).toLocaleDateString()}
                                    </td>
                                    <td className="p-4">
                                        <Badge variant="outline" className="capitalize text-[10px] bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400">
                                            {purchase.status}
                                        </Badge>
                                    </td>
                                    <td className="p-4 font-bold text-sm">${purchase.total}</td>
                                    <td className="p-4 text-sm text-muted-foreground">{purchase.user.name}</td>
                                    <td className="p-4 text-right">
                                        <Link href={`/purchases/${purchase.id}`}>
                                            <Button variant="ghost" size="icon">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {purchases.data.length} of {purchases.total} purchases
                    </div>
                    <div className="flex gap-2">
                        {purchases.links.map((link, i) => (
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