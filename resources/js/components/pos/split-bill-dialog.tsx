import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ArrowRightLeft, CheckCircle2 } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

interface CartItem {
    id: number;
    name: string;
    price: string;
    quantity: number;
    selectedModifiers: number[];
    customPrice?: number;
    discount?: number;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cart: CartItem[];
    onSplitPay: (splitItems: CartItem[]) => void;
}

export function SplitBillDialog({ open, onOpenChange, cart, onSplitPay }: Props) {
    // ... logic ...
    
    const [splitQuantities, setSplitQuantities] = useState<Record<string, number>>({}); 
    
    // Reset state when dialog closes or opens
    useEffect(() => {
        if (!open) {
            setSplitQuantities({});
        }
    }, [open]);

    // Key: index in original cart. Value: qty moved to split.

    const handleMove = (index: number, direction: 'right' | 'left') => {
        const item = cart[index];
        if (!item) return;
        const currentSplit = splitQuantities[index] || 0;
        
        if (direction === 'right') {
            if (currentSplit < item.quantity) {
                setSplitQuantities({ ...splitQuantities, [index]: currentSplit + 1 });
            }
        } else {
            if (currentSplit > 0) {
                setSplitQuantities({ ...splitQuantities, [index]: currentSplit - 1 });
            }
        }
    };

    const handleMoveAll = (index: number, direction: 'right' | 'left') => {
        const item = cart[index];
        if (direction === 'right') {
            setSplitQuantities({ ...splitQuantities, [index]: item.quantity });
        } else {
            const newSplits = { ...splitQuantities };
            delete newSplits[index];
            setSplitQuantities(newSplits);
        }
    };

    const splitCart = useMemo(() => {
        return cart.map((item, index) => {
            const splitQty = splitQuantities[index] || 0;
            if (splitQty === 0) return null;
            return { ...item, quantity: splitQty };
        }).filter(Boolean) as CartItem[];
    }, [cart, splitQuantities]);

    const remainingCart = useMemo(() => {
        return cart.map((item, index) => {
            const splitQty = splitQuantities[index] || 0;
            const remaining = item.quantity - splitQty;
            if (remaining === 0) return null;
            return { ...item, quantity: remaining };
        }).filter(Boolean) as CartItem[];
    }, [cart, splitQuantities]);

    const splitTotal = useMemo(() => {
        return splitCart.reduce((sum, item) => {
            const price = item.customPrice ?? parseFloat(item.price);
            return sum + (price * item.quantity); // ignoring modifiers/discount complexity for MVP split
        }, 0);
    }, [splitCart]);

    const handlePay = () => {
        onSplitPay(splitCart);
        // Reset local state handled by parent re-render or explicit reset if dialog stays open (it won't)
        setSplitQuantities({});
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <ArrowRightLeft className="w-5 h-5" /> Split Bill
                    </DialogTitle>
                    <DialogDescription>
                        Select items to pay separately.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 flex gap-4 min-h-0">
                    {/* Left: Remaining Bill */}
                    <div className="flex-1 border rounded-md flex flex-col bg-muted/10">
                        <div className="p-3 border-b font-bold text-center bg-muted/20">Original Bill</div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-2">
                            {cart.map((item, index) => {
                                const splitQty = splitQuantities[index] || 0;
                                const remaining = item.quantity - splitQty;
                                if (remaining === 0) return null;

                                return (
                                    <div key={index} className="p-2 border rounded bg-white shadow-sm flex justify-between items-center cursor-pointer hover:bg-muted" onClick={() => handleMove(index, 'right')}>
                                        <div>
                                            <div className="font-bold text-sm">{item.name}</div>
                                            <div className="text-xs text-muted-foreground">{remaining} x ${item.price}</div>
                                        </div>
                                        <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right: New Split Bill */}
                    <div className="flex-1 border rounded-md flex flex-col bg-green-50/30 border-green-100">
                        <div className="p-3 border-b border-green-100 font-bold text-center bg-green-100/50 text-green-800">New Payment</div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-2">
                            {cart.map((item, index) => {
                                const splitQty = splitQuantities[index] || 0;
                                if (splitQty === 0) return null;

                                return (
                                    <div key={index} className="p-2 border border-green-200 rounded bg-white shadow-sm flex justify-between items-center cursor-pointer hover:bg-red-50 hover:border-red-200 transition-colors" onClick={() => handleMove(index, 'left')}>
                                        <div>
                                            <div className="font-bold text-sm">{item.name}</div>
                                            <div className="text-xs text-muted-foreground">{splitQty} x ${item.price}</div>
                                        </div>
                                        <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">{splitQty}</Badge>
                                    </div>
                                );
                            })}
                            {splitCart.length === 0 && (
                                <div className="h-full flex items-center justify-center text-muted-foreground text-sm italic">
                                    Tap items on the left to move them here.
                                </div>
                            )}
                        </div>
                        <div className="p-4 border-t border-green-100 bg-white">
                            <div className="flex justify-between font-bold text-lg mb-4">
                                <span>Split Total</span>
                                <span>${splitTotal.toFixed(2)}</span>
                            </div>
                            <Button className="w-full h-12 font-bold bg-green-600 hover:bg-green-700" onClick={handlePay} disabled={splitCart.length === 0}>
                                PROCEED TO PAYMENT
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
