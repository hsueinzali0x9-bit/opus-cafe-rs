import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Search, ShoppingCart, Trash2, Plus, Minus, User, CreditCard, Banknote, Printer, Download, CheckCircle2, Home, Grid, Package, ArrowRightLeft } from 'lucide-react';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Receipt } from '@/components/receipt';
import { Numpad } from '@/components/numpad';
import { SplitBillDialog } from '@/components/pos/split-bill-dialog';
import { ModifiersDialog } from '@/components/pos/modifiers-dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface Product {
    id: number;
    name: string;
    price: string;
    stock: number;
    image: string | null;
    barcode: string | null;
    category: { name: string };
}

interface Customer {
    id: number;
    name: string;
}

interface Modifier {
    id: number;
    name: string;
    price: string;
}

interface CartItem extends Product {
    quantity: number;
    selectedModifiers: number[];
    discount?: number;
    customPrice?: number;
}

interface Props {
    products: Product[];
    customers: Customer[];
    modifiers: Modifier[];
}

interface ReceiptData {
    orderId: string | number;
    date: string;
    items: {
        name: string;
        quantity: number;
        price: number;
        modifiers?: { name: string; price: number }[];
    }[];
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
    paymentMethod: string;
    customerName?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'POS',
        href: '/pos',
    },
];

type NumpadMode = 'qty' | 'price' | 'disc';

export default function Index({ products, customers, modifiers }: Props) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [selectedCustomer, setSelectedCustomer] = useState<string>('none'); // Default to Walk-in
    const [discount, setDiscount] = useState(0); 
    const [taxRate, setTaxRate] = useState(8.5);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [lastOrderId, setLastOrderId] = useState<number | null>(null);
    const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
    const receiptRef = useRef<HTMLDivElement>(null);
    
    // Split Bill State
    const [isSplitOpen, setIsSplitOpen] = useState(false);
    const [pendingSplitItems, setPendingSplitItems] = useState<CartItem[] | null>(null);

    // Modifiers State
    const [isModifiersOpen, setIsModifiersOpen] = useState(false);
    
    // Numpad & Selection State
    const [selectedCartIndex, setSelectedCartIndex] = useState<number | null>(null);
    const [numpadMode, setNumpadMode] = useState<NumpadMode>('qty');
    const [inputBuffer, setInputBuffer] = useState<string>('');

    // Payment Calculation State
    const [cashReceived, setCashReceived] = useState('');
    
    // Extract Categories
    const productCategoriesList = useMemo(() => {
        const cats = new Set(products.map(p => p.category.name));
        return ['All', ...Array.from(cats)];
    }, [products]);

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode?.includes(search);
            const matchesCategory = selectedCategory === 'All' || p.category.name === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [products, search, selectedCategory]);

    const subtotal = useMemo(() => {
        return cart.reduce((sum, item) => {
            const price = item.customPrice !== undefined ? item.customPrice : parseFloat(item.price);
            const itemBasePrice = price * item.quantity;
            const modifiersPrice = item.selectedModifiers.reduce((modSum, modId) => {
                const modifier = modifiers.find(m => m.id === modId);
                return modSum + (modifier ? parseFloat(modifier.price) * item.quantity : 0);
            }, 0);
            return sum + itemBasePrice + modifiersPrice - (item.discount || 0);
        }, 0);
    }, [cart, modifiers]);

    const taxAmount = useMemo(() => subtotal * (taxRate / 100), [subtotal, taxRate]);
    const total = useMemo(() => subtotal + taxAmount - discount, [subtotal, taxAmount, discount]);

    const addToCart = (product: Product) => {
        const existingIdx = cart.findIndex(item => item.id === product.id && item.selectedModifiers.length === 0);
        if (existingIdx >= 0) {
            const item = cart[existingIdx];
            const newCart = [...cart];
            newCart[existingIdx] = { ...item, quantity: item.quantity + 1 };
            setCart(newCart);
            setSelectedCartIndex(existingIdx);
        } else {
            setCart([...cart, { ...product, quantity: 1, selectedModifiers: [] }]);
            setSelectedCartIndex(cart.length);
        }
    };

    useEffect(() => {
        setInputBuffer('');
    }, [selectedCartIndex, numpadMode]);

    const handleNumpadInputWithBuffer = (value: string) => {
        if (selectedCartIndex === null) return;
        
        const newBuffer = inputBuffer + value;
        if (value === '.' && inputBuffer.includes('.')) return;
        
        setInputBuffer(newBuffer);
        const parsedVal = parseFloat(newBuffer);
        if (isNaN(parsedVal)) return;

        const newCart = [...cart];
        const item = newCart[selectedCartIndex];

        if (numpadMode === 'qty') {
            newCart[selectedCartIndex] = { ...item, quantity: parsedVal };
        } else if (numpadMode === 'price') {
            newCart[selectedCartIndex] = { ...item, customPrice: parsedVal };
        } else if (numpadMode === 'disc') {
            newCart[selectedCartIndex] = { ...item, discount: parsedVal };
        }
        setCart(newCart);
    };

    const handleNumpadBackspace = () => {
        if (selectedCartIndex === null) return;
        const newBuffer = inputBuffer.slice(0, -1);
        setInputBuffer(newBuffer);
        
        const newCart = [...cart];
        const item = newCart[selectedCartIndex];
        const parsedVal = newBuffer === '' ? 0 : parseFloat(newBuffer);

        if (numpadMode === 'qty') {
            newCart[selectedCartIndex] = { ...item, quantity: parsedVal || 1 }; 
        } else if (numpadMode === 'price') {
            newCart[selectedCartIndex] = { ...item, customPrice: parsedVal };
        } else if (numpadMode === 'disc') {
            newCart[selectedCartIndex] = { ...item, discount: parsedVal };
        }
        setCart(newCart);
    };

    const handleClearItem = () => {
        if (selectedCartIndex === null) return;
        setInputBuffer('');
        const newCart = [...cart];
        const item = newCart[selectedCartIndex];
        
        if (numpadMode === 'qty') {
            newCart[selectedCartIndex] = { ...item, quantity: 1 };
        } else if (numpadMode === 'price') {
            newCart[selectedCartIndex] = { ...item, customPrice: undefined };
        } else if (numpadMode === 'disc') {
            newCart[selectedCartIndex] = { ...item, discount: 0 };
        }
        setCart(newCart);
    };

    const checkoutForm = useForm({
        customer_id: '',
        subtotal: 0,
        discount: 0,
        tax: 0,
        total: 0,
        payment_method: 'cash',
        notes: '',
        items: [] as any[],
    });

    const changeDue = useMemo(() => {
        const received = parseFloat(cashReceived) || 0;
        return Math.max(0, received - checkoutForm.data.total);
    }, [cashReceived, checkoutForm.data.total]);

    const prepareCheckoutData = (itemsToPay: CartItem[]) => {
        const itemsPayload = itemsToPay.map(item => ({
            id: item.id,
            quantity: item.quantity,
            price: item.customPrice !== undefined ? item.customPrice : parseFloat(item.price),
            discount: item.discount || 0,
            total: ((item.customPrice !== undefined ? item.customPrice : parseFloat(item.price)) * item.quantity) + item.selectedModifiers.reduce((s, id) => s + parseFloat(modifiers.find(m => m.id === id)?.price || '0'), 0) * item.quantity - (item.discount || 0),
            modifiers: item.selectedModifiers
        }));

        const totalItemsOnly = itemsPayload.reduce((sum, i) => sum + i.total, 0);
        const taxPayload = totalItemsOnly * (taxRate / 100); 

        return {
            customer_id: selectedCustomer === 'none' ? '' : selectedCustomer,
            subtotal: totalItemsOnly,
            discount: pendingSplitItems ? 0 : discount, 
            tax: taxPayload,
            total: totalItemsOnly + taxPayload,
            payment_method: checkoutForm.data.payment_method,
            notes: checkoutForm.data.notes,
            items: itemsPayload
        };
    };

    const handleCheckoutInit = (e?: React.FormEvent, itemsOverride?: CartItem[]) => {
        if (e) e.preventDefault();
        const itemsToPay = itemsOverride || cart;
        const data = prepareCheckoutData(itemsToPay);
        checkoutForm.setData(data);
        setCashReceived(''); // Reset cash input
        setIsCheckoutOpen(true); 
    };

    const handleSplitPay = (splitItems: CartItem[]) => {
        setPendingSplitItems(splitItems);
        setIsSplitOpen(false);
        handleCheckoutInit(undefined, splitItems);
    };

    const submitCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        
        checkoutForm.post('/pos', {
            onSuccess: (page) => {
                const flash = page.props.flash as any;
                
                if (flash?.last_order_id) {
                    setLastOrderId(flash.last_order_id);
                    
                    const currentCustomer = customers.find(c => c.id.toString() === selectedCustomer);
                    const itemsReceipt = pendingSplitItems || cart;
                    
                    setReceiptData({
                        orderId: flash.last_order_id,
                        date: new Date().toLocaleString(),
                        items: itemsReceipt.map(item => ({
                            name: item.name,
                            quantity: item.quantity,
                            price: item.customPrice !== undefined ? item.customPrice : parseFloat(item.price),
                            modifiers: item.selectedModifiers.map(modId => {
                                const m = modifiers.find(mod => mod.id === modId);
                                return { name: m?.name || '', price: parseFloat(m?.price || '0') };
                            })
                        })),
                        subtotal: checkoutForm.data.subtotal,
                        tax: checkoutForm.data.tax,
                        discount: checkoutForm.data.discount,
                        total: checkoutForm.data.total,
                        paymentMethod: checkoutForm.data.payment_method,
                        customerName: currentCustomer?.name || 'Walk-in Customer'
                    });

                    setIsSuccessOpen(true);
                }

                if (pendingSplitItems) {
                    const newCart = [];
                    for (const item of cart) {
                        const splitItem = pendingSplitItems.find(p => p.id === item.id && JSON.stringify(p.selectedModifiers.sort()) === JSON.stringify(item.selectedModifiers.sort()));
                        if (splitItem && splitItem.quantity > 0) {
                            const remainingQty = item.quantity - splitItem.quantity;
                            if (remainingQty > 0) {
                                newCart.push({ ...item, quantity: remainingQty });
                            }
                            splitItem.quantity = 0; 
                        } else {
                            newCart.push(item);
                        }
                    }
                    setCart(newCart);
                    setPendingSplitItems(null);
                    setSelectedCartIndex(null);
                } else {
                    setCart([]);
                    setSelectedCustomer('none');
                    setDiscount(0);
                    setSelectedCartIndex(null);
                }
                setIsCheckoutOpen(false);
            }
        });
    };

    const handlePrintReceipt = () => {
        if (!receiptRef.current) return;
        const content = receiptRef.current.innerHTML;
        const printWindow = window.open('', '', 'width=400,height=600');
        if (printWindow) {
            printWindow.document.write(`<html><head><title>Print Receipt</title><style>body { font-family: monospace; padding: 20px; } .text-center { text-align: center; } .text-right { text-align: right; } .flex { display: flex; } .justify-between { justify-content: space-between; } .font-bold { font-weight: bold; } .text-xs { font-size: 12px; } .text-sm { font-size: 14px; } .text-lg { font-size: 18px; } .text-xl { font-size: 20px; } .mb-4 { margin-bottom: 1rem; } .mt-2 { margin-top: 0.5rem; } .border-b-2 { border-bottom: 2px solid #000; } .border-dashed { border-style: dashed; } .my-2 { margin-top: 0.5rem; margin-bottom: 0.5rem; } .uppercase { text-transform: uppercase; } .pl-4 { padding-left: 1rem; } .space-y-2 > * + * { margin-top: 0.5rem; } .space-y-1 > * + * { margin-top: 0.25rem; } .border-t { border-top: 1px solid #000; } .pt-1 { padding-top: 0.25rem; }</style></head><body>${content}</body></html>`);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="POS" />
            <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] overflow-hidden">
                
                {/* LEFT COLUMN: CART & ACTIONS */}
                <div className="w-full md:w-[45%] lg:w-[40%] xl:w-[35%] bg-background border-r border-sidebar-border flex flex-col shadow-xl z-10">
                    <div className="p-3 border-b border-sidebar-border bg-sidebar-accent/10 flex gap-2">
                        <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                            <SelectTrigger className="bg-background flex-1 h-10">
                                <User className="w-4 h-4 mr-2 opacity-50" />
                                <SelectValue placeholder="Walk-in Customer" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">Walk-in Customer</SelectItem>
                                {customers.map(c => (
                                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button variant="ghost" size="icon" onClick={() => setIsSplitOpen(true)} disabled={cart.length === 0} title="Split Bill">
                            <ArrowRightLeft className="w-5 h-5 text-primary" />
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto bg-white/50 dark:bg-black/20">
                        {cart.map((item, index) => (
                            <div 
                                key={`${item.id}-${index}`} 
                                className={cn(
                                    "p-3 border-b border-border cursor-pointer transition-colors flex justify-between items-stretch group",
                                    selectedCartIndex === index ? "bg-primary/10 border-l-4 border-l-primary" : "hover:bg-muted/50 border-l-4 border-l-transparent"
                                )}
                                onClick={() => setSelectedCartIndex(index)}
                            >
                                <div className="flex-1">
                                    <div className="font-bold text-sm leading-tight">{item.name}</div>
                                    <div className="text-xs text-muted-foreground mt-1">
                                        {item.quantity} x ${parseFloat(item.price).toFixed(2)}
                                        {item.customPrice !== undefined && <span className="ml-1 text-amber-600">(Price Override)</span>}
                                    </div>
                                    {item.selectedModifiers.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-1">
                                            {item.selectedModifiers.map(modId => {
                                                const m = modifiers.find(mod => mod.id === modId);
                                                return m ? <Badge key={modId} variant="outline" className="text-[10px] h-4 px-1">{m.name}</Badge> : null;
                                            })}
                                        </div>
                                    )}
                                    {item.discount ? <div className="text-xs text-green-600 font-bold mt-0.5">Discount: -${item.discount.toFixed(2)}</div> : null}
                                </div>
                                <div className="text-right flex flex-col justify-between">
                                    <div className="font-bold text-sm">
                                        ${((item.customPrice !== undefined ? item.customPrice : parseFloat(item.price)) * item.quantity - (item.discount || 0)).toFixed(2)}
                                    </div>
                                    {selectedCartIndex === index && (
                                        <Button 
                                            variant="ghost" 
                                            size="icon" 
                                            className="h-6 w-6 text-red-400 hover:text-red-600 self-end" 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const newCart = cart.filter((_, i) => i !== index);
                                                setCart(newCart);
                                                setSelectedCartIndex(null);
                                            }}
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </Button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {cart.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-30">
                                <ShoppingCart className="w-12 h-12 mb-2" />
                                <div className="text-sm">Order is empty</div>
                            </div>
                        )}
                    </div>

                    <div className="bg-background border-t border-sidebar-border">
                        <div className="grid grid-cols-4 divide-x border-b border-sidebar-border">
                            <Button 
                                variant="ghost" 
                                className={cn("rounded-none h-12 flex flex-col gap-0.5", numpadMode === 'qty' && "bg-primary/10 text-primary")}
                                onClick={() => setNumpadMode('qty')}
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">Qty</span>
                                <span className="font-mono font-bold text-lg">{(selectedCartIndex !== null && cart[selectedCartIndex]) ? cart[selectedCartIndex].quantity : '-'}</span>
                            </Button>
                            <Button 
                                variant="ghost" 
                                className={cn("rounded-none h-12 flex flex-col gap-0.5", numpadMode === 'disc' && "bg-primary/10 text-primary")}
                                onClick={() => setNumpadMode('disc')}
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">Disc</span>
                                <span className="font-mono font-bold text-lg">{(selectedCartIndex !== null && cart[selectedCartIndex]) ? (cart[selectedCartIndex].discount || 0) : '-'}</span>
                            </Button>
                            <Button 
                                variant="ghost" 
                                className={cn("rounded-none h-12 flex flex-col gap-0.5", numpadMode === 'price' && "bg-primary/10 text-primary")}
                                onClick={() => setNumpadMode('price')}
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">Price</span>
                                <span className="font-mono font-bold text-lg">{(selectedCartIndex !== null && cart[selectedCartIndex]) ? (cart[selectedCartIndex].customPrice ?? parseFloat(cart[selectedCartIndex].price)) : '-'}</span>
                            </Button>
                            <Button 
                                variant="ghost" 
                                className="rounded-none h-12 flex flex-col gap-0.5"
                                disabled={selectedCartIndex === null}
                                onClick={() => setIsModifiersOpen(true)}
                            >
                                <span className="text-[10px] uppercase font-bold text-muted-foreground">Mods</span>
                                <span className="font-mono font-bold text-lg">{(selectedCartIndex !== null && cart[selectedCartIndex]) ? cart[selectedCartIndex].selectedModifiers.length : '-'}</span>
                            </Button>
                        </div>

                        <div className="flex h-[280px]">
                            <div className="flex-1 p-2 border-r border-sidebar-border">
                                <Numpad 
                                    className="h-full"
                                    onInput={handleNumpadInputWithBuffer}
                                    onBackspace={handleNumpadBackspace}
                                    onClear={handleClearItem}
                                />
                            </div>
                            
                            <div className="w-[40%] flex flex-col bg-muted/30">
                                <div className="flex-1 p-4 space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Tax</span>
                                        <span>${taxAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-xl font-black text-primary mt-4 pt-4 border-t">
                                        <span>Total</span>
                                        <span>${total.toFixed(2)}</span>
                                    </div>
                                </div>
                                <div className="p-2">
                                    <Button 
                                        size="lg" 
                                        className="w-full h-16 text-xl font-bold bg-green-600 hover:bg-green-700 shadow-md"
                                        disabled={cart.length === 0}
                                        onClick={() => handleCheckoutInit(undefined)}
                                    >
                                        <div className="flex flex-col items-center leading-none">
                                            <span>PAYMENT</span>
                                            <span className="text-xs font-normal opacity-80 mt-1">${total.toFixed(2)}</span>
                                        </div>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: PRODUCTS */}
                <div className="flex-1 flex flex-col bg-muted/10 h-full overflow-hidden">
                    <div className="bg-background border-b border-sidebar-border p-2 space-y-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="Search products..."
                                className="pl-10 h-10 bg-muted/50 border-none"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <ScrollArea className="w-full whitespace-nowrap pb-2">
                            <div className="flex space-x-2">
                                {productCategoriesList.map((cat) => (
                                    <Button
                                        key={cat}
                                        variant={selectedCategory === cat ? "default" : "outline"}
                                        className="rounded-full px-4 h-8 text-xs font-bold"
                                        onClick={() => setSelectedCategory(cat)}
                                    >
                                        {cat}
                                    </Button>
                                ))}
                            </div>
                            <ScrollBar orientation="horizontal" />
                        </ScrollArea>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                            {filteredProducts.map(product => (
                                <Card
                                    key={product.id}
                                    className="cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden flex flex-col group active:scale-95 border-0 shadow-sm hover:shadow-md h-[180px]"
                                    onClick={() => addToCart(product)}
                                >
                                    <div className="h-[110px] w-full bg-white relative overflow-hidden">
                                        {product.image ? (
                                            <img src={`/storage/${product.image}`} className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform duration-300" alt={product.name} />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-muted/30">
                                                <Package className="w-8 h-8 opacity-20" />
                                            </div>
                                        )}
                                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Badge className="h-5 px-1.5 text-[10px]">{product.price}</Badge>
                                        </div>
                                    </div>
                                    <div className="flex-1 p-2 bg-card border-t border-border flex flex-col justify-between">
                                        <div className="font-bold text-sm leading-tight line-clamp-2">{product.name}</div>
                                        <div className="font-bold text-primary text-sm">${product.price}</div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
                <DialogContent className="sm:max-w-md">
                    <form onSubmit={submitCheckout}>
                        <DialogHeader>
                            <DialogTitle>Payment</DialogTitle>
                            <DialogDescription>Total Amount: <span className="font-black text-primary">${checkoutForm.data.total.toFixed(2)}</span></DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <Button
                                    type="button"
                                    variant={checkoutForm.data.payment_method === 'cash' ? 'default' : 'outline'}
                                    className="h-20 flex flex-col gap-2"
                                    onClick={() => checkoutForm.setData('payment_method', 'cash')}
                                >
                                    <Banknote className="w-6 h-6" /> CASH
                                </Button>
                                <Button
                                    type="button"
                                    variant={checkoutForm.data.payment_method === 'card' ? 'default' : 'outline'}
                                    className="h-20 flex flex-col gap-2"
                                    onClick={() => checkoutForm.setData('payment_method', 'card')}
                                >
                                    <CreditCard className="w-6 h-6" /> CARD
                                </Button>
                            </div>

                            {checkoutForm.data.payment_method === 'cash' && (
                                <div className="grid grid-cols-2 gap-4 bg-muted/20 p-3 rounded-lg border border-border">
                                    <div>
                                        <Label>Cash Received</Label>
                                        <div className="relative mt-1">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                            <Input
                                                type="number"
                                                className="pl-6 h-12 text-lg font-bold"
                                                placeholder="0.00"
                                                value={cashReceived}
                                                onChange={(e) => setCashReceived(e.target.value)}
                                                autoFocus
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label>Change Due</Label>
                                        <div className="mt-1 flex items-center h-12 px-3 rounded-md bg-green-100 text-green-700 font-black text-xl border border-green-200">
                                            ${changeDue.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Input
                                placeholder="Order Notes..."
                                value={checkoutForm.data.notes}
                                onChange={(e) => checkoutForm.setData('notes', e.target.value)}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="submit" size="lg" className="w-full font-bold" disabled={checkoutForm.processing || (checkoutForm.data.payment_method === 'cash' && parseFloat(cashReceived || '0') < checkoutForm.data.total)}>
                                VALIDATE & PRINT
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isSuccessOpen} onOpenChange={setIsSuccessOpen}>
                <DialogContent className="sm:max-w-md">
                    <div className="flex flex-col items-center justify-center py-4 text-center">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4 animate-bounce">
                            <CheckCircle2 className="w-10 h-10" />
                        </div>
                        <DialogTitle className="text-2xl font-black mb-1 text-green-700">Payment Successful</DialogTitle>
                        <DialogDescription className="text-sm mb-6">
                            Order <strong>#INV-{lastOrderId}</strong>
                        </DialogDescription>
                        
                        {receiptData && (
                            <div className="w-full max-h-[300px] overflow-y-auto border rounded mb-6 bg-gray-50 flex justify-center p-4">
                                <Receipt ref={receiptRef} {...receiptData} />
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 w-full">
                            <Button 
                                className="h-12 font-bold"
                                onClick={handlePrintReceipt}
                            >
                                <Printer className="w-4 h-4 mr-2" /> Print Receipt
                            </Button>
                            <Button 
                                variant="outline" 
                                className="h-12 font-bold"
                                onClick={() => window.open(`/orders/${lastOrderId}`, '_blank')}
                            >
                                <Download className="w-4 h-4 mr-2" /> Download PDF
                            </Button>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" className="w-full" onClick={() => setIsSuccessOpen(false)}>
                            Start New Transaction
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <SplitBillDialog 
                open={isSplitOpen} 
                onOpenChange={setIsSplitOpen} 
                cart={cart} 
                onSplitPay={handleSplitPay} 
            />

            <ModifiersDialog 
                open={isModifiersOpen} 
                onOpenChange={setIsModifiersOpen} 
                item={selectedCartIndex !== null ? cart[selectedCartIndex] : null} 
                modifiers={modifiers} 
                onSave={(newModifiers) => {
                    if (selectedCartIndex !== null) {
                        const newCart = [...cart];
                        newCart[selectedCartIndex] = { 
                            ...newCart[selectedCartIndex], 
                            selectedModifiers: newModifiers 
                        };
                        setCart(newCart);
                    }
                }}
            />
        </AppLayout>
    );
}