import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, router } from '@inertiajs/react';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';
import { useState, useMemo } from 'react';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
    cost: string;
}

interface Product {
    id: number;
    name: string;
    cost: string;
}

interface Supplier {
    id: number;
    name: string;
}

interface PurchaseItem {
    id: number;
    type: 'product' | 'ingredient';
    name: string;
    quantity: number;
    cost: number;
    total: number;
    unit?: string;
}

interface Props {
    suppliers: Supplier[];
    products: Product[];
    ingredients: Ingredient[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Purchases', href: '/purchases' },
    { title: 'Create', href: '/purchases/create' },
];

export default function Create({ suppliers, products, ingredients }: Props) {
    const [items, setItems] = useState<PurchaseItem[]>([]);
    const [itemType, setItemType] = useState<'product' | 'ingredient'>('ingredient');
    const [selectedItemId, setSelectedItemId] = useState('');

    const form = useForm({
        supplier_id: '',
        invoice_number: '',
        date: new Date().toISOString().split('T')[0],
        total: 0,
        items: [] as any[],
    });

    const addItem = () => {
        if (!selectedItemId) return;
        
        let itemToAdd: any;
        if (itemType === 'product') {
            itemToAdd = products.find(p => p.id.toString() === selectedItemId);
        } else {
            itemToAdd = ingredients.find(i => i.id.toString() === selectedItemId);
        }

        if (!itemToAdd) return;

        const existing = items.find(i => i.id === itemToAdd.id && i.type === itemType);
        if (existing) {
            setItems(items.map(i => 
                (i.id === itemToAdd.id && i.type === itemType) 
                    ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.cost } 
                    : i
            ));
        } else {
            setItems([...items, {
                id: itemToAdd.id,
                type: itemType,
                name: itemToAdd.name,
                quantity: 1,
                cost: parseFloat(itemToAdd.cost),
                total: parseFloat(itemToAdd.cost),
                unit: itemType === 'ingredient' ? (itemToAdd as Ingredient).unit : undefined
            }]);
        }
        setSelectedItemId('');
    };

    const updateItem = (id: number, type: string, field: keyof PurchaseItem, value: any) => {
        setItems(items.map(i => {
            if (i.id === id && i.type === type) {
                const updated = { ...i, [field]: value };
                if (field === 'quantity' || field === 'cost') {
                    updated.total = updated.quantity * updated.cost;
                }
                return updated;
            }
            return i;
        }));
    };

    const removeItem = (id: number, type: string) => {
        setItems(items.filter(i => !(i.id === id && i.type === type)));
    };

    const total = useMemo(() => items.reduce((sum, i) => sum + i.total, 0), [items]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        form.transform((data) => ({
            ...data,
            total,
            items: items.map(i => ({
                id: i.id,
                type: i.type,
                quantity: i.quantity,
                cost: i.cost,
                total: i.total
            }))
        })).post('/purchases');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Purchase" />
            <div className="p-6 max-w-5xl mx-auto">
                <div className="flex items-center gap-4 mb-6">
                    <Button variant="ghost" size="icon" onClick={() => router.get('/purchases')}>
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <h1 className="text-2xl font-bold">New Purchase</h1>
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <Card className="lg:col-span-2">
                        <CardContent className="pt-6">
                            <div className="flex flex-col md:flex-row gap-4 mb-6">
                                <div className="w-full md:w-40">
                                    <Select value={itemType} onValueChange={(v: any) => {
                                        setItemType(v);
                                        setSelectedItemId('');
                                    }}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ingredient">Ingredient</SelectItem>
                                            <SelectItem value="product">Product</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex-1">
                                    <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={`Select ${itemType} to Add`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {itemType === 'product' ? 
                                                products.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>) :
                                                ingredients.map(i => <SelectItem key={i.id} value={i.id.toString()}>{i.name} ({i.unit})</SelectItem>)
                                            }
                                        </SelectContent>
                                    </Select>
                                </div>
                                <Button type="button" onClick={addItem} className="shrink-0">
                                    <Plus className="w-4 h-4 mr-2" /> Add Item
                                </Button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-xs font-bold text-muted-foreground border-b uppercase">
                                            <th className="py-2">Item</th>
                                            <th className="py-2 w-20">Type</th>
                                            <th className="py-2 w-24">Qty</th>
                                            <th className="py-2 w-32">Unit Cost</th>
                                            <th className="py-2 w-32 text-right">Total</th>
                                            <th className="py-2 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {items.map(item => (
                                            <tr key={`${item.type}-${item.id}`} className="border-b last:border-0">
                                                <td className="py-3">
                                                    <div className="font-medium">{item.name}</div>
                                                    {item.unit && <div className="text-[10px] text-muted-foreground">Unit: {item.unit}</div>}
                                                </td>
                                                <td className="py-3">
                                                    <Badge variant="outline" className="capitalize text-[10px]">{item.type}</Badge>
                                                </td>
                                                <td className="py-3">
                                                    <Input 
                                                        type="number" 
                                                        step="0.01"
                                                        value={item.quantity} 
                                                        onChange={(e) => updateItem(item.id, item.type, 'quantity', parseFloat(e.target.value) || 0)} 
                                                    />
                                                </td>
                                                <td className="py-3">
                                                    <Input 
                                                        type="number" 
                                                        step="0.01" 
                                                        value={item.cost} 
                                                        onChange={(e) => updateItem(item.id, item.type, 'cost', parseFloat(e.target.value) || 0)} 
                                                    />
                                                </td>
                                                <td className="py-3 text-right font-bold">${item.total.toFixed(2)}</td>
                                                <td className="py-3 text-right">
                                                    <Button 
                                                        type="button"
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50" 
                                                        onClick={() => removeItem(item.id, item.type)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                        {items.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="py-12 text-center text-muted-foreground italic">
                                                    No items added yet. Choose an ingredient or product above to start.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="h-fit">
                        <CardContent className="pt-6 space-y-4">
                            <div className="grid gap-2">
                                <Label>Supplier</Label>
                                <Select value={form.data.supplier_id} onValueChange={(v) => form.setData('supplier_id', v)}>
                                    <SelectTrigger><SelectValue placeholder="Select Supplier" /></SelectTrigger>
                                    <SelectContent>
                                        {suppliers.map(s => <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                {form.errors.supplier_id && <p className="text-xs text-red-500">{form.errors.supplier_id}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Invoice Number</Label>
                                <Input value={form.data.invoice_number} onChange={(e) => form.setData('invoice_number', e.target.value)} required />
                                {form.errors.invoice_number && <p className="text-xs text-red-500">{form.errors.invoice_number}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label>Date</Label>
                                <Input type="date" value={form.data.date} onChange={(e) => form.setData('date', e.target.value)} required />
                                {form.errors.date && <p className="text-xs text-red-500">{form.errors.date}</p>}
                            </div>
                            <div className="pt-4 border-t">
                                <div className="flex justify-between items-center text-xl font-bold mb-4">
                                    <span>Total</span>
                                    <span className="text-primary">${total.toFixed(2)}</span>
                                </div>
                                <Button type="submit" className="w-full h-12 text-lg" disabled={form.processing || items.length === 0}>
                                    {form.processing ? 'Saving...' : (
                                        <>
                                            <Save className="w-5 h-5 mr-2" /> Save Purchase
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}