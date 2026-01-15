import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { Bell, X, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { index as reservationsIndex } from '@/actions/App/Http/Controllers/ReservationController';
import { formatDate, formatTime } from '@/lib/utils';

interface ReservationNotification {
    id: number;
    name: string;
    party_size: number;
    reservation_date: string;
    reservation_time: string;
}

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    const [notifications, setNotifications] = useState<ReservationNotification[]>([]);

    useEffect(() => {
        let echoRetryInterval: any;

        const initEcho = () => {
            if (window.Echo) {
                console.log('Notifications: Initializing listener for [admin.reservations] channel...');
                
                window.Echo.channel('admin.reservations')
                    .listen('ReservationCreated', (e: { reservation: ReservationNotification }) => {
                        console.log('Notifications: Received [ReservationCreated] event ->', e.reservation);
                        setNotifications((prev) => {
                            if (prev.find(n => n.id === e.reservation.id)) return prev;
                            return [e.reservation, ...prev];
                        });
                        
                        // Auto-remove notification after 10 seconds
                        setTimeout(() => {
                            setNotifications((prev) => prev.filter(n => n.id !== e.reservation.id));
                        }, 10000);
                    });

                if (echoRetryInterval) clearInterval(echoRetryInterval);
                return true;
            }
            return false;
        };

        if (!initEcho()) {
            console.warn('Notifications: window.Echo not found, retrying...');
            echoRetryInterval = setInterval(() => {
                if (initEcho()) {
                    console.log('Notifications: window.Echo found and initialized');
                }
            }, 1000);
        }

        return () => {
            if (echoRetryInterval) clearInterval(echoRetryInterval);
            if (window.Echo) {
                console.log('Notifications: Leaving [admin.reservations] channel');
                window.Echo.leave('admin.reservations');
            }
        };
    }, []);

    const removeNotification = (id: number) => {
        setNotifications((prev) => prev.filter(n => n.id !== id));
    };

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>

            {/* Real-time Notifications Toast Container */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-4 max-w-sm w-full">
                {notifications.map((notif) => (
                    <div 
                        key={notif.id}
                        className="bg-sidebar border border-sidebar-border shadow-lg rounded-xl p-4 animate-in slide-in-from-right fade-in duration-300"
                    >
                        <div className="flex items-start gap-3">
                            <div className="bg-primary/10 p-2 rounded-full text-primary">
                                <Bell className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-bold text-sm">New Reservation!</p>
                                    <button onClick={() => removeNotification(notif.id)} className="text-muted-foreground hover:text-foreground">
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-sm mt-1">
                                    <span className="font-medium">{notif.name}</span> booked for {notif.party_size} people.
                                </p>
                                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                    <CalendarDays className="w-3 h-3" /> {formatDate(notif.reservation_date)} at {formatTime(notif.reservation_time)}
                                </p>
                                <div className="mt-3">
                                    <Link href={reservationsIndex().url} onClick={() => removeNotification(notif.id)}>
                                        <Button size="sm" variant="outline" className="w-full text-xs h-8">View All Reservations</Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </AppShell>
    );
}
