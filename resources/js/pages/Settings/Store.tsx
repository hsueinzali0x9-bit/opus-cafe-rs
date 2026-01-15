import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/Settings/SettingsLayout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Transition } from '@headlessui/react';
import { Receipt } from '@/components/receipt';
import { Badge } from '@/components/ui/badge';
import { Store as StoreIcon, ReceiptText, Globe, Phone, MapPin, Save, Sparkles } from 'lucide-react';

interface Props {
    settings: Record<string, string>;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Store settings',
        href: '/settings/store',
    },
];

export default function Store({ settings }: Props) {
    const { data, setData, post, processing, recentlySuccessful, errors } = useForm({
        store_name: settings.store_name || '',
        currency_symbol: settings.currency_symbol || '$',
        tax_rate: settings.tax_rate || '0',
        address: settings.address || '',
        phone: settings.phone || '',
        receipt_header: settings.receipt_header || '',
        receipt_footer: settings.receipt_footer || '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/settings/store');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Store settings" />

            <SettingsLayout>
                <div className="flex flex-col space-y-8 xl:flex-row xl:space-x-8 lg:space-y-0">
                    <div className="flex-1 space-y-8">
                        <form onSubmit={submit} className="space-y-8">
                            {/* Store Information Card */}
                            <Card className="shadow-sm border-neutral-200 dark:border-neutral-800">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="p-1.5 bg-primary/10 rounded-md">
                                            <StoreIcon className="w-4 h-4 text-primary" />
                                        </div>
                                        <CardTitle className="text-xl">Store Information</CardTitle>
                                    </div>
                                    <CardDescription>
                                        Configure your business identity and regional settings.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid gap-2">
                                        <Label htmlFor="store_name" className="text-sm font-bold">Store Name</Label>
                                        <Input
                                            id="store_name"
                                            className="h-11"
                                            placeholder="Opus Cafe"
                                            value={data.store_name}
                                            onChange={(e) => setData('store_name', e.target.value)}
                                            required
                                        />
                                        <InputError message={errors.store_name} />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="grid gap-2">
                                            <Label htmlFor="currency_symbol" className="text-sm font-bold flex items-center gap-2">
                                                <Globe className="w-3.5 h-3.5 opacity-50" /> Currency Symbol
                                            </Label>
                                            <Input
                                                id="currency_symbol"
                                                className="h-11 font-mono"
                                                placeholder="$"
                                                value={data.currency_symbol}
                                                onChange={(e) => setData('currency_symbol', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.currency_symbol} />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="tax_rate" className="text-sm font-bold flex items-center gap-2">
                                                Tax Rate (%)
                                            </Label>
                                            <Input
                                                id="tax_rate"
                                                type="number"
                                                step="0.01"
                                                className="h-11 font-mono"
                                                placeholder="8.5"
                                                value={data.tax_rate}
                                                onChange={(e) => setData('tax_rate', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.tax_rate} />
                                        </div>
                                    </div>

                                    <Separator className="bg-neutral-100 dark:bg-neutral-800" />

                                    <div className="grid gap-6">
                                        <div className="grid gap-2">
                                            <Label htmlFor="phone" className="text-sm font-bold flex items-center gap-2">
                                                <Phone className="w-3.5 h-3.5 opacity-50" /> Phone Number
                                            </Label>
                                            <Input
                                                id="phone"
                                                className="h-11"
                                                placeholder="+1 (555) 000-0000"
                                                value={data.phone}
                                                onChange={(e) => setData('phone', e.target.value)}
                                            />
                                            <InputError message={errors.phone} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="address" className="text-sm font-bold flex items-center gap-2">
                                                <MapPin className="w-3.5 h-3.5 opacity-50" /> Address
                                            </Label>
                                            <Input
                                                id="address"
                                                className="h-11"
                                                placeholder="123 Coffee St, Brewtown"
                                                value={data.address}
                                                onChange={(e) => setData('address', e.target.value)}
                                            />
                                            <InputError message={errors.address} />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Receipt Customization Card */}
                            <Card className="shadow-sm border-neutral-200 dark:border-neutral-800">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className="p-1.5 bg-amber-500/10 rounded-md">
                                            <ReceiptText className="w-4 h-4 text-amber-600" />
                                        </div>
                                        <CardTitle className="text-xl">Receipt Customization</CardTitle>
                                    </div>
                                    <CardDescription>
                                        Personalize your printed receipts with custom headers and footers.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid gap-2">
                                        <Label htmlFor="receipt_header" className="text-sm font-bold">Header Sub-text</Label>
                                        <Input
                                            id="receipt_header"
                                            className="h-11"
                                            placeholder="Premium Coffee & Bakery"
                                            value={data.receipt_header}
                                            onChange={(e) => setData('receipt_header', e.target.value)}
                                        />
                                        <InputError message={errors.receipt_header} />
                                        <p className="text-[11px] text-muted-foreground italic">Appears directly below the store name.</p>
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="receipt_footer" className="text-sm font-bold">Footer Message</Label>
                                        <textarea
                                            id="receipt_footer"
                                            rows={3}
                                            className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 min-h-[100px]"
                                            placeholder="Thank you for your business! Follow us on Instagram @opus_cafe"
                                            value={data.receipt_footer}
                                            onChange={(e) => setData('receipt_footer', e.target.value)}
                                        />
                                        <InputError message={errors.receipt_footer} />
                                    </div>
                                </CardContent>
                                <CardFooter className="bg-neutral-50/50 dark:bg-neutral-900/50 flex items-center justify-between border-t border-neutral-100 dark:border-neutral-800 py-4">
                                    <div className="flex items-center gap-4">
                                        <Button size="lg" className="px-8 font-bold gap-2" disabled={processing}>
                                            <Save className="w-4 h-4" /> Save All Changes
                                        </Button>
                                        <Transition
                                            show={recentlySuccessful}
                                            enter="transition ease-in-out"
                                            enterFrom="opacity-0"
                                            leave="transition ease-in-out"
                                            leaveTo="opacity-0"
                                        >
                                            <div className="flex items-center gap-1.5 text-green-600 font-medium text-sm">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-600 animate-pulse" />
                                                Saved Successfully
                                            </div>
                                        </Transition>
                                    </div>
                                </CardFooter>
                            </Card>
                        </form>
                    </div>

                    {/* Preview Sidebar */}
                    <div className="w-full xl:w-[320px]">
                        <div className="sticky top-8 space-y-4">
                            <div className="flex items-center justify-between px-1">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-amber-500" />
                                    <h3 className="font-bold text-sm uppercase tracking-wider">Live Receipt Preview</h3>
                                </div>
                                <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-tighter">Thermal 80mm</Badge>
                            </div>
                            
                            <div className="p-6 bg-neutral-200 dark:bg-neutral-900 rounded-xl border-4 border-dashed border-neutral-300 dark:border-neutral-800 flex justify-center shadow-inner">
                                <div className="scale-90 xl:scale-100 transition-transform origin-top">
                                    <Receipt 
                                        orderId="PREVIEW-123"
                                        date={new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()}
                                        items={[
                                            { name: 'Double Espresso', quantity: 1, price: 3.50 },
                                            { name: 'Avocado Toast', quantity: 1, price: 12.00, modifiers: [{name: 'Extra Egg', price: 2.00}] },
                                            { name: 'Flat White', quantity: 1, price: 4.50 }
                                        ]}
                                        subtotal={22.00}
                                        tax={22.00 * (parseFloat(data.tax_rate || '0') / 100)}
                                        discount={0}
                                        total={22.00 * (1 + parseFloat(data.tax_rate || '0') / 100)}
                                        paymentMethod="CASH"
                                        storeName={data.store_name || 'Your Store Name'}
                                        storeAddress={data.address || 'Your Store Address'}
                                        storePhone={data.phone || 'Your Store Phone'}
                                        receiptHeader={data.receipt_header}
                                        receiptFooter={data.receipt_footer}
                                    />
                                </div>
                            </div>
                            
                            <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900/30">
                                <CardContent className="p-4 flex gap-3">
                                    <div className="mt-0.5">
                                        <ReceiptText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
                                        This preview uses simulated order data to show how your actual receipts will look on an 80mm thermal printer.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
