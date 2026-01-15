import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Printer, ArrowLeft } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

interface PurchaseItem {
    id: number;
    product?: { name: string };
    ingredient?: { name: string; unit: string };
    quantity: number;
    cost: string;
    total: string;
}

interface Purchase {
    id: number;
    invoice_number: string;
    total: string;
    date: string;
    status: string;
    supplier: { name: string; contact_person?: string; email?: string; phone?: string };
    user: { name: string };
    purchase_items: PurchaseItem[];
}

interface Props {
    purchase: Purchase;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Purchases', href: '/purchases' },
    { title: 'Details', href: '#' },
];

export default function Show({ purchase }: Props) {
    const handlePrint = () => {
        window.print();
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Purchase ${purchase.invoice_number}`} />
            <div className="p-6 max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6 no-print">
                    <Link href="/purchases">
                        <Button variant="ghost">
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Purchases
                        </Button>
                    </Link>
                    <Button onClick={handlePrint}>
                        <Printer className="w-4 h-4 mr-2" /> Print Purchase Order
                    </Button>
                </div>

                <Card className="print:shadow-none print:border-none">
                    <CardHeader className="border-b">
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-3xl font-black mb-1">OPUS CAFE</CardTitle>
                                <p className="text-sm text-muted-foreground">Inventory Purchase Record</p>
                            </div>
                            <div className="text-right">
                                <h2 className="text-xl font-bold">PURCHASE ORDER</h2>
                                <p className="text-sm font-mono">{purchase.invoice_number}</p>
                                <Badge className="mt-2 capitalize">{purchase.status}</Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <h3 className="text-sm font-bold text-muted-foreground uppercase mb-2">Supplier</h3>
                                <div className="font-bold text-lg">{purchase.supplier.name}</div>
                                {purchase.supplier.contact_person && <div className="text-sm">{purchase.supplier.contact_person}</div>}
                                {purchase.supplier.phone && <div className="text-sm">{purchase.supplier.phone}</div>}
                                {purchase.supplier.email && <div className="text-sm">{purchase.supplier.email}</div>}
                            </div>
                            <div className="text-right">
                                <h3 className="text-sm font-bold text-muted-foreground uppercase mb-2">Order Details</h3>
                                <div className="text-sm">Date: <span className="font-medium">{new Date(purchase.date).toLocaleDateString()}</span></div>
                                <div className="text-sm">Recorded By: <span className="font-medium">{purchase.user.name}</span></div>
                            </div>
                        </div>

                        <table className="w-full mb-8">
                            <thead>
                                <tr className="border-b text-sm font-bold text-muted-foreground uppercase">
                                    <th className="py-2 text-left">Item</th>
                                    <th className="py-2 text-left">Type</th>
                                    <th className="py-2 text-center">Qty</th>
                                    <th className="py-2 text-right">Unit Cost</th>
                                    <th className="py-2 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {purchase.purchase_items.map((item) => (
                                    <tr key={item.id} className="border-b last:border-0">
                                        <td className="py-4 font-medium">
                                            {item.product?.name || item.ingredient?.name}
                                            {item.ingredient && (
                                                <span className="text-xs text-muted-foreground ml-1">
                                                    ({item.ingredient.unit})
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4">
                                            <Badge variant="outline" className="text-[10px] capitalize">
                                                {item.product ? 'Product' : 'Ingredient'}
                                            </Badge>
                                        </td>
                                        <td className="py-4 text-center">{item.quantity}</td>
                                        <td className="py-4 text-right">${item.cost}</td>
                                        <td className="py-4 text-right font-bold">${item.total}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex justify-end">
                            <div className="w-64 space-y-2">
                                <Separator />
                                <div className="flex justify-between font-bold text-xl pt-2">
                                    <span>Total Amount</span>
                                    <span className="text-primary">${purchase.total}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 text-center text-sm text-muted-foreground border-t pt-8">
                            <p>Internal Inventory Document</p>
                            <p>Opus Cafe RS - Inventory Management System</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; }
                    .print\:shadow-none { box-shadow: none !important; }
                    .print\:border-none { border: none !important; }
                }
            `}} />
        </AppLayout>
    );
}
