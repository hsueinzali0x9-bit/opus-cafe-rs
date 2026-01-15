import { forwardRef } from 'react';

interface ReceiptProps {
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
    cashierName?: string;
    
    // Configurable props
    storeName?: string;
    storeAddress?: string;
    storePhone?: string;
    receiptHeader?: string;
    receiptFooter?: string;
}

export const Receipt = forwardRef<HTMLDivElement, ReceiptProps>((props, ref) => {
    const storeName = props.storeName || 'OPUS CAFE';
    const storeAddress = props.storeAddress || '123 Coffee Street, Brewtown';
    const storePhone = props.storePhone || '(555) 123-4567';
    const headerText = props.receiptHeader || 'Premium Coffee & Bakery';
    const footerText = props.receiptFooter || 'Thank you for visiting Opus Cafe!';

    return (
        <div ref={ref} className="bg-white p-4 text-black font-mono text-sm w-[300px] mx-auto shadow-sm border print:shadow-none print:border-none">
            <div className="text-center mb-6">
                <div className="font-black text-2xl uppercase tracking-tighter">{storeName}</div>
                {headerText && <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">{headerText}</div>}
                <div className="text-xs mt-2">{storeAddress}</div>
                <div className="text-xs">Tel: {storePhone}</div>
            </div>

            <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Invoice</span>
                <span className="font-bold">#{props.orderId}</span>
            </div>
            <div className="flex justify-between text-xs mb-4">
                <span className="text-gray-500">Date</span>
                <span>{props.date}</span>
            </div>

            <div className="border-t-2 border-black my-2"></div>

            <div className="space-y-3 my-4">
                {props.items.map((item, i) => (
                    <div key={i}>
                        <div className="flex justify-between items-start">
                            <span className="font-bold">{item.quantity}x {item.name}</span>
                            <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                        {item.modifiers && item.modifiers.length > 0 && (
                            <div className="pl-4 mt-1 text-[10px] text-gray-600 space-y-0.5">
                                {item.modifiers.map((mod, j) => (
                                    <div key={j} className="flex justify-between">
                                        <span>+ {mod.name}</span>
                                        <span>${mod.price > 0 ? mod.price.toFixed(2) : ''}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="border-t-2 border-black my-2"></div>

            <div className="space-y-1 text-right mt-4">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${props.subtotal.toFixed(2)}</span>
                </div>
                {props.discount > 0 && (
                    <div className="flex justify-between text-xs text-gray-600">
                        <span>Discount</span>
                        <span>-${props.discount.toFixed(2)}</span>
                    </div>
                )}
                <div className="flex justify-between">
                    <span>Tax</span>
                    <span>${props.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-xl mt-3 pt-2 border-t border-dashed border-gray-300">
                    <span>TOTAL</span>
                    <span>${props.total.toFixed(2)}</span>
                </div>
            </div>

            <div className="mt-8 text-center text-xs">
                <div className="font-bold border-2 border-black inline-block px-2 py-1 mb-2 transform -rotate-2">
                    PAID: {props.paymentMethod.toUpperCase()}
                </div>
                <div className="mt-4 text-[10px] text-gray-500 whitespace-pre-wrap">{footerText}</div>
            </div>
        </div>
    );
});

Receipt.displayName = "Receipt";