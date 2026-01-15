import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Trash2, Clock, CheckCircle2, Play, Check, AlertTriangle, ChefHat, Bell } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

interface OrderItem {
    id: number;
    quantity: number;
    product: {
        name: string;
    };
    modifiers: {
        id: number;
        name: string;
    }[];
}

interface Order {
    id: number;
    invoice_number: string;
    prep_status: 'pending' | 'in_progress' | 'ready' | 'completed';
    created_at: string;
    notes?: string;
    customer?: {
        name: string;
    };
    order_items: OrderItem[];
}

interface Props {
    orders: Order[];
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'KDS',
        href: '/kds',
    },
];

export default function Index({ orders: initialOrders }: Props) {
    const [orders, setOrders] = useState(initialOrders);
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        setOrders(initialOrders);
    }, [initialOrders]);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        let echoRetryInterval: any;

        const initEcho = () => {
            if (window.Echo) {
                console.log('KDS: Initializing WebSocket listeners...');
                
                if (window.Echo.connector?.pusher?.connection) {
                    window.Echo.connector.pusher.connection.bind('state_change', (states: any) => {
                        console.log('KDS: WebSocket State Change ->', states.current);
                    });
                }

                window.Echo.channel('orders')
                    .subscribed(() => {
                        console.log('KDS: Successfully subscribed to [orders] channel');
                    })
                    .listen('OrderCreated', (e: { order: Order }) => {
                        console.log('KDS: Received [OrderCreated] event ->', e.order);
                        setOrders(prev => {
                            if (prev.find(o => o.id === e.order.id)) return prev;
                            return [...prev, e.order].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                        });
                    })
                    .listen('OrderUpdated', (e: { order: Order }) => {
                        console.log('KDS: Received [OrderUpdated] event ->', e.order);
                        setOrders(prev => {
                            if (['completed', 'cancelled'].includes(e.order.prep_status)) {
                                return prev.filter(o => o.id !== e.order.id);
                            }
                            const exists = prev.find(o => o.id === e.order.id);
                            if (!exists) {
                                 if (['pending', 'in_progress', 'ready'].includes(e.order.prep_status)) {
                                     return [...prev, e.order].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                                 }
                                 return prev;
                            }
                            return prev.map(o => o.id === e.order.id ? e.order : o);
                        });
                    })
                    .listen('OrdersCleared', () => {
                        console.log('KDS: Received [OrdersCleared] event -> Wiping board');
                        setOrders([]);
                    });
                
                if (echoRetryInterval) clearInterval(echoRetryInterval);
                return true;
            }
            return false;
        };

        if (!initEcho()) {
            console.warn('KDS: window.Echo not found, retrying...');
            echoRetryInterval = setInterval(() => {
                if (initEcho()) {
                    console.log('KDS: window.Echo found and initialized');
                }
            }, 1000);
        }

        return () => {
            clearInterval(timer);
            if (echoRetryInterval) clearInterval(echoRetryInterval);
            if (window.Echo) {
                console.log('KDS: Leaving [orders] channel');
                window.Echo.leave('orders');
            }
        };
    }, []);

    const getWaitTime = (createdAt: string) => {
        const start = new Date(createdAt);
        const diff = Math.floor((currentTime.getTime() - start.getTime()) / 1000);
        const mins = Math.floor(diff / 60);
        const secs = diff % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const updateStatus = (orderId: number, status: string) => {
        router.patch(`/kds/${orderId}/status`, { status });
    };

    const clearAll = () => {
        if (confirm('Are you sure you want to CLEAR ALL active orders? This will mark everything as completed.')) {
            router.post('/kds/clear');
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kitchen Display System" />
            <div className="p-4 bg-sidebar/30 min-h-[calc(100vh-64px)]">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                        <ChefHat className="w-8 h-8" /> KITCHEN DISPLAY
                    </h1>
                    <div className="flex gap-4 items-center">
                        <Button variant="destructive" onClick={clearAll} className="mr-2 font-bold shadow-sm">
                            <Trash2 className="w-4 h-4 mr-2" /> CLEAR ALL
                        </Button>
                        <Badge variant="secondary" className="text-sm px-4 h-8 font-mono bg-white dark:bg-black border shadow-sm">
                             {orders.filter(o => o.prep_status === 'pending').length} PENDING
                        </Badge>
                         <Badge variant="secondary" className="text-sm px-4 h-8 font-mono bg-amber-100 text-amber-800 border-amber-200 shadow-sm">
                             {orders.filter(o => o.prep_status === 'in_progress').length} PREPPING
                        </Badge>
                         <Badge variant="secondary" className="text-sm px-4 h-8 font-mono bg-green-100 text-green-800 border-green-200 shadow-sm">
                             {orders.filter(o => o.prep_status === 'ready').length} READY
                        </Badge>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                    {orders.map(order => {
                        const waitTimeSeconds = Math.floor((currentTime.getTime() - new Date(order.created_at).getTime()) / 1000);
                        const isLate = waitTimeSeconds > 600; // 10 minutes warning
                        const isVeryLate = waitTimeSeconds > 1200; // 20 minutes critical

                        let borderColor = 'border-border';
                        let bgColor = 'bg-card';

                        if (order.prep_status === 'ready') {
                            borderColor = 'border-green-500';
                            bgColor = 'bg-green-50/50 dark:bg-green-900/10';
                        } else if (isVeryLate) {
                            borderColor = 'border-red-600 animate-pulse';
                            bgColor = 'bg-red-50/50 dark:bg-red-900/10';
                        } else if (isLate) {
                            borderColor = 'border-orange-400';
                        } else if (order.prep_status === 'in_progress') {
                            borderColor = 'border-blue-400';
                            bgColor = 'bg-blue-50/30 dark:bg-blue-900/10';
                        }

                        return (
                            <Card
                                key={order.id}
                                className={`flex flex-col shadow-md border-t-4 transition-all h-full ${borderColor} ${bgColor}`}
                            >
                                <CardHeader className="p-3 pb-2 border-b bg-muted/20">
                                    <div className="flex justify-between items-start mb-1">
                                        <Badge variant="outline" className="font-mono text-xs">
                                            #{order.invoice_number}
                                        </Badge>
                                        <Badge
                                            variant={isLate ? 'destructive' : 'secondary'}
                                            className={`font-mono text-xs ${isVeryLate ? 'animate-bounce' : ''}`}
                                        >
                                            <Clock className="w-3 h-3 mr-1" /> {getWaitTime(order.created_at)}
                                        </Badge>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <CardTitle className="text-lg font-black leading-none">ORDER #{order.id}</CardTitle>
                                        {order.customer && (
                                            <span className="text-xs font-medium text-muted-foreground truncate max-w-[100px]" title={order.customer.name}>
                                                {order.customer.name}
                                            </span>
                                        )}
                                    </div>
                                </CardHeader>
                                
                                {order.notes && (
                                    <div className="px-3 py-2 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200 text-xs font-bold flex items-start gap-1">
                                        <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                                        <span className="uppercase">{order.notes}</span>
                                    </div>
                                )}

                                <CardContent className="flex-1 p-3 overflow-y-auto min-h-[150px] max-h-[400px]">
                                    <ul className="space-y-3">
                                        {order.order_items.map(item => (
                                            <li key={item.id} className="leading-tight">
                                                <div className="flex gap-2 items-start">
                                                    <span className="font-black text-lg text-primary leading-none mt-[1px]">{item.quantity}</span>
                                                    <div>
                                                        <div className="font-bold text-sm uppercase leading-tight">{item.product.name}</div>
                                                        {item.modifiers.length > 0 && (
                                                            <ul className="mt-1 space-y-0.5">
                                                                {item.modifiers.map(mod => {
                                                                    const name = mod.name.toLowerCase();
                                                                    const isNegative = name.startsWith('no ') || name.startsWith('without ') || name.startsWith('-');
                                                                    const isPositive = name.startsWith('extra ') || name.startsWith('add ') || name.startsWith('+') || name.startsWith('double ');
                                                                    
                                                                    return (
                                                                        <li key={mod.id} className={`text-xs font-black uppercase pl-2 border-l-2 flex items-center ${
                                                                            isNegative ? 'text-red-600 border-red-300 dark:text-red-400' : 
                                                                            isPositive ? 'text-green-600 border-green-300 dark:text-green-400' : 
                                                                            'text-muted-foreground border-border'
                                                                        }`}>
                                                                            {mod.name}
                                                                        </li>
                                                                    );
                                                                })}
                                                            </ul>
                                                        )}
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                                <CardFooter className="p-2 bg-muted/30 border-t grid grid-cols-1 gap-2">
                                    {order.prep_status === 'pending' && (
                                        <Button
                                            size="lg"
                                            className="w-full font-black bg-blue-600 hover:bg-blue-700 text-white"
                                            onClick={() => updateStatus(order.id, 'in_progress')}
                                        >
                                            <Play className="w-4 h-4 mr-2" /> START
                                        </Button>
                                    )}
                                    
                                    {order.prep_status === 'in_progress' && (
                                        <Button
                                            size="lg"
                                            className="w-full font-black bg-green-600 hover:bg-green-700 text-white"
                                            onClick={() => updateStatus(order.id, 'ready')}
                                        >
                                            <Bell className="w-4 h-4 mr-2" /> READY
                                        </Button>
                                    )}

                                    {order.prep_status === 'ready' && (
                                        <Button
                                            size="lg"
                                            variant="outline"
                                            className="w-full font-black border-2 hover:bg-muted"
                                            onClick={() => updateStatus(order.id, 'completed')}
                                        >
                                            <Check className="w-4 h-4 mr-2" /> COMPLETE
                                        </Button>
                                    )}
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>

                {orders.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-40 opacity-20">
                        <CheckCircle2 className="w-32 h-32 mb-4" />
                        <h2 className="text-4xl font-black uppercase">Kitchen Clear</h2>
                        <p className="text-xl">All orders are up to date.</p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
