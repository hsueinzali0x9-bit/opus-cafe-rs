import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { create as reservationsCreate } from '@/actions/App/Http/Controllers/ReservationController';
import { Pencil, Trash2, Search, Calendar, Users, Clock, Phone, Mail, User } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { formatDate, formatTime } from '@/lib/utils';

interface Reservation {
    id: number;
    name: string;
    email: string;
    phone: string;
    reservation_date: string;
    reservation_time: string;
    party_size: number;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    notes: string | null;
    customer?: {
        name: string;
    };
}

interface Props {
    reservations: {
        data: Reservation[];
        links: any[];
        total: number;
    };
    filters: {
        search?: string;
        status?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reservations',
        href: '/reservations',
    },
];

const statusColors = {
    pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    confirmed: 'bg-green-500/10 text-green-500 border-green-500/20',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
    completed: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
};

export default function Index({ reservations: initialReservations, filters }: Props) {
    const isFirstRender = useRef(true);
    const [reservations, setReservations] = useState(initialReservations);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'all');

    useEffect(() => {
        setReservations(initialReservations);
    }, [initialReservations]);

    useEffect(() => {
        let echoRetryInterval: any;

        const initEcho = () => {
            if (window.Echo) {
                console.log('Reservations Index: Initializing real-time listener...');
                
                window.Echo.channel('admin.reservations')
                    .listen('ReservationCreated', (e: { reservation: Reservation }) => {
                        console.log('Reservations Index: New reservation received ->', e.reservation);
                        setReservations(prev => {
                            if (prev.data.find(r => r.id === e.reservation.id)) return prev;
                            return {
                                ...prev,
                                data: [e.reservation, ...prev.data],
                                total: prev.total + 1
                            };
                        });
                    });

                if (echoRetryInterval) clearInterval(echoRetryInterval);
                return true;
            }
            return false;
        };

        if (!initEcho()) {
            console.warn('Reservations Index: window.Echo not found, retrying...');
            echoRetryInterval = setInterval(() => {
                if (initEcho()) {
                    console.log('Reservations Index: window.Echo found and initialized');
                }
            }, 1000);
        }

        return () => {
            if (echoRetryInterval) clearInterval(echoRetryInterval);
            if (window.Echo) {
                console.log('Reservations Index: Leaving [admin.reservations] channel');
                window.Echo.leave('admin.reservations');
            }
        };
    }, []);

    const editForm = useForm({
        status: 'pending' as Reservation['status'],
        notes: '',
    });

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get('/reservations', { search, status: statusFilter === 'all' ? undefined : statusFilter }, { preserveState: true, replace: true });
        }, 500);
        return () => clearTimeout(timer);
    }, [search, statusFilter]);

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingReservation) return;
        editForm.put(`/reservations/${editingReservation.id}`, {
            onSuccess: () => {
                setEditingReservation(null);
                setIsEditOpen(false);
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this reservation?')) {
            router.delete(`/reservations/${id}`);
        }
    };

    const openEdit = (reservation: Reservation) => {
        setEditingReservation(reservation);
        editForm.setData({
            status: reservation.status,
            notes: reservation.notes || '',
        });
        setIsEditOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Reservations" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Reservations</h1>
                    <Link href={reservationsCreate().url}>
                        <Button>
                            <Calendar className="w-4 h-4 mr-2" /> New Reservation
                        </Button>
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input placeholder="Search reservations..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full md:w-[180px]">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="bg-white dark:bg-sidebar rounded-lg border border-sidebar-border overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground">
                                <th className="p-4 font-medium">Customer</th>
                                <th className="p-4 font-medium">Date & Time</th>
                                <th className="p-4 font-medium">Party Size</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reservations.data.map((res) => (
                                <tr key={res.id} className="border-b border-sidebar-border last:border-0 hover:bg-sidebar-accent/30 transition-colors">
                                    <td className="p-4">
                                        <div className="font-medium">{res.name}</div>
                                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                                            <Phone className="w-3 h-3" /> {res.phone}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Calendar className="w-4 h-4 text-muted-foreground" /> {formatDate(res.reservation_date)}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                            <Clock className="w-3 h-3" /> {formatTime(res.reservation_time)}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm font-medium flex items-center gap-2 mt-2">
                                        <Users className="w-4 h-4 text-muted-foreground" /> {res.party_size}
                                    </td>
                                    <td className="p-4">
                                        <Badge variant="outline" className={statusColors[res.status as keyof typeof statusColors] || ''}>
                                            {(res.status || 'pending').toUpperCase()}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(res)}><Pencil className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(res.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {reservations.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-muted-foreground italic">
                                        No reservations found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {reservations.data.length} of {reservations.total} reservations
                    </div>
                    <div className="flex gap-2">
                        {reservations.links.map((link, i) => (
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

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <form onSubmit={handleUpdate}>
                        <DialogHeader>
                            <DialogTitle>Update Reservation</DialogTitle>
                            <DialogDescription>Change status or add notes for {editingReservation?.name}.</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <Select value={editForm.data.status} onValueChange={(v: any) => editForm.setData('status', v)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="confirmed">Confirmed</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="notes">Notes</Label>
                                <Input id="notes" value={editForm.data.notes} onChange={(e) => editForm.setData('notes', e.target.value)} />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={editForm.processing}>Update</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
