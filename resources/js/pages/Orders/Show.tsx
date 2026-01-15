import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Printer, ArrowLeft, ReceiptText } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Receipt } from '@/components/receipt';

import { useState, useEffect, useRef } from 'react';

interface OrderItem {
    id: number;
    product: { name: string };
    quantity: number;
    price: string;
    total: string;
    modifiers?: { name: string; price: string }[];
}

interface Order {
    id: number;
    invoice_number: string;
    subtotal: string;
    discount: string;
    tax: string;
    total: string;
    payment_method: string;
    notes: string | null;
    created_at: string;
    customer: { name: string; phone: string | null; email: string | null } | null;
    user: { name: string };
    order_items: OrderItem[];
}

interface Props {
    order: Order;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Orders', href: '/orders' },
    { title: 'Invoice', href: '#' },
];

export default function Show({ order }: Props) {
    const receiptRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('print') === 'true') {
            setTimeout(() => {
                window.print();
            }, 500);
        }
    }, []);

    const handlePrintInvoice = () => {
        window.print();
    };

    const handlePrintReceipt = () => {
        if (!receiptRef.current) return;
        const content = receiptRef.current.innerHTML;
        const printWindow = window.open('', '', 'width=400,height=600');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Print Receipt</title>
                        <style>
                            body { font-family: monospace; padding: 20px; }
                            .text-center { text-align: center; }
                            .text-right { text-align: right; }
                            .flex { display: flex; }
                            .justify-between { justify-content: space-between; }
                            .font-bold { font-weight: bold; }
                            .text-xs { font-size: 12px; }
                            .text-sm { font-size: 14px; }
                            .text-lg { font-size: 18px; }
                            .text-xl { font-size: 20px; }
                            .mb-4 { margin-bottom: 1rem; }
                            .mt-2 { margin-top: 0.5rem; }
                            .border-b-2 { border-bottom: 2px solid #000; }
                            .border-dashed { border-style: dashed; }
                            .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; }
                            .uppercase { text-transform: uppercase; }
                            .pl-4 { padding-left: 1rem; }
                            .space-y-2 > * + * { margin-top: 0.5rem; }
                            .space-y-1 > * + * { margin-top: 0.25rem; }
                            .border-t { border-top: 1px solid #000; }
                            .pt-1 { padding-top: 0.25rem; }
                        </style>
                    </head>
                    <body>${content}</body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 250);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Invoice ${order.invoice_number}`} />
            <div className="p-6 max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-6 no-print">
                    <Link href="/orders">
                        <Button variant="ghost">
                            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Orders
                        </Button>
                    </Link>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handlePrintReceipt}>
                            <ReceiptText className="w-4 h-4 mr-2" /> Print Receipt
                        </Button>
                        <Button onClick={handlePrintInvoice}>
                            <Printer className="w-4 h-4 mr-2" /> Print Invoice
                        </Button>
                    </div>
                </div>

                {/* Hidden Receipt Component for Printing */}
                <div className="hidden">
                    <Receipt
                        ref={receiptRef}
                        orderId={order.invoice_number}
                        date={new Date(order.created_at).toLocaleString()}
                        items={order.order_items.map(item => ({
                            name: item.product.name,
                            quantity: item.quantity,
                            price: parseFloat(item.price),
                            modifiers: item.modifiers?.map(m => ({
                                name: m.name,
                                price: parseFloat(m.price)
                            }))
                        }))}
                        subtotal={parseFloat(order.subtotal)}
                        tax={parseFloat(order.tax)}
                        discount={parseFloat(order.discount)}
                        total={parseFloat(order.total)}
                        paymentMethod={order.payment_method}
                        customerName={order.customer?.name}
                        cashierName={order.user.name}
                    />
                </div>

                <Card className="print:shadow-none print:border-none">
                    <CardHeader className="border-b">
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-3xl font-black mb-1">OPUS CAFE</CardTitle>
                                <p className="text-sm text-muted-foreground">Premium Coffee & Bakery</p>
                            </div>
                            <div className="text-right">
                                <h2 className="text-xl font-bold">INVOICE</h2>
                                <p className="text-sm font-mono">{order.invoice_number}</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <h3 className="text-sm font-bold text-muted-foreground uppercase mb-2">Billed To</h3>
                                <div className="font-bold text-lg">{order.customer?.name || 'Walk-in Customer'}</div>
                                {order.customer?.phone && <div className="text-sm">{order.customer.phone}</div>}
                                {order.customer?.email && <div className="text-sm">{order.customer.email}</div>}
                            </div>
                            <div className="text-right">
                                <h3 className="text-sm font-bold text-muted-foreground uppercase mb-2">Details</h3>
                                <div className="text-sm">Date: <span className="font-medium">{new Date(order.created_at).toLocaleString()}</span></div>
                                <div className="text-sm">Cashier: <span className="font-medium">{order.user.name}</span></div>
                                <div className="text-sm">Payment: <span className="font-medium uppercase">{order.payment_method}</span></div>
                            </div>
                        </div>

                        <table className="w-full mb-8">
                            <thead>
                                <tr className="border-b text-sm font-bold text-muted-foreground uppercase">
                                    <th className="py-2 text-left">Item</th>
                                    <th className="py-2 text-center">Qty</th>
                                    <th className="py-2 text-right">Price</th>
                                    <th className="py-2 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {order.order_items.map((item) => (
                                    <tr key={item.id} className="border-b last:border-0">
                                        <td className="py-4 font-medium">
                                            {item.product.name}
                                            {item.modifiers && item.modifiers.length > 0 && (
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    {item.modifiers.map(m => m.name).join(', ')}
                                                </div>
                                            )}
                                        </td>
                                        <td className="py-4 text-center">{item.quantity}</td>
                                        <td className="py-4 text-right">${item.price}</td>
                                        <td className="py-4 text-right font-bold">${item.total}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div className="flex justify-end">
                            <div className="w-64 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Subtotal</span>
                                    <span>${order.subtotal}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Tax</span>
                                    <span>${order.tax}</span>
                                </div>
                                <div className="flex justify-between text-sm text-red-500">
                                    <span>Discount</span>
                                    <span>-${order.discount}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-xl pt-2">
                                    <span>Total</span>
                                    <span className="text-primary">${order.total}</span>
                                </div>
                            </div>
                        </div>

                        {order.notes && (
                            <div className="mt-8 pt-8 border-t">
                                <h3 className="text-sm font-bold text-muted-foreground uppercase mb-2">Notes</h3>
                                <p className="text-sm italic">{order.notes}</p>
                            </div>
                        )}

                        <div className="mt-12 text-center text-sm text-muted-foreground border-t pt-8">
                            <p>Thank you for your business!</p>
                            <p>Opus Cafe RS - opuscafers.test</p>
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