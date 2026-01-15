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
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Search, Truck } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

interface Supplier {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    address: string | null;
}

interface Props {
    suppliers: {
        data: Supplier[];
        links: any[];
        total: number;
    };
    filters: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Suppliers',
        href: '/suppliers',
    },
];

export default function Index({ suppliers, filters }: Props) {
    const isFirstRender = useRef(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [search, setSearch] = useState(filters.search || '');

    const addForm = useForm({
        name: '',
        phone: '',
        email: '',
        address: '',
    });

    const editForm = useForm({
        name: '',
        phone: '',
        email: '',
        address: '',
    });

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            router.get('/suppliers', { search }, { preserveState: true, replace: true });
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/suppliers', {
            onSuccess: () => {
                addForm.reset();
                setIsAddOpen(false);
            },
        });
    };

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingSupplier) return;
        editForm.put(`/suppliers/${editingSupplier.id}`, {
            onSuccess: () => {
                setEditingSupplier(null);
                setIsEditOpen(false);
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure?')) {
            router.delete(`/suppliers/${id}`);
        }
    };

    const openEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);
        editForm.setData({
            name: supplier.name,
            phone: supplier.phone || '',
            email: supplier.email || '',
            address: supplier.address || '',
        });
        setIsEditOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Suppliers" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Suppliers</h1>
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" /> Add Supplier
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleAdd}>
                                <DialogHeader>
                                    <DialogTitle>Add Supplier</DialogTitle>
                                    <DialogDescription>Create a new supplier profile.</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input id="name" value={addForm.data.name} onChange={(e) => addForm.setData('name', e.target.value)} required />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="phone">Phone</Label>
                                        <Input id="phone" value={addForm.data.phone} onChange={(e) => addForm.setData('phone', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" value={addForm.data.email} onChange={(e) => addForm.setData('email', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="address">Address</Label>
                                        <Input id="address" value={addForm.data.address} onChange={(e) => addForm.setData('address', e.target.value)} />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={addForm.processing}>Save</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Search suppliers..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>

                <div className="bg-white dark:bg-sidebar rounded-lg border border-sidebar-border overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground">
                                <th className="p-4 font-medium">Supplier</th>
                                <th className="p-4 font-medium">Phone</th>
                                <th className="p-4 font-medium">Email</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {suppliers.data.map((supplier) => (
                                <tr key={supplier.id} className="border-b border-sidebar-border last:border-0">
                                    <td className="p-4 font-medium">{supplier.name}</td>
                                    <td className="p-4">{supplier.phone}</td>
                                    <td className="p-4 text-sm">{supplier.email}</td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(supplier)}><Pencil className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(supplier.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {suppliers.data.length} of {suppliers.total} suppliers
                    </div>
                    <div className="flex gap-2">
                        {suppliers.links.map((link, i) => (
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

                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent>
                        <form onSubmit={handleEdit}>
                            <DialogHeader><DialogTitle>Edit Supplier</DialogTitle></DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2"><Label htmlFor="e-name">Name</Label><Input id="e-name" value={editForm.data.name} onChange={(e) => editForm.setData('name', e.target.value)} required /></div>
                                <div className="grid gap-2"><Label htmlFor="e-phone">Phone</Label><Input id="e-phone" value={editForm.data.phone} onChange={(e) => editForm.setData('phone', e.target.value)} /></div>
                                <div className="grid gap-2"><Label htmlFor="e-email">Email</Label><Input id="e-email" type="email" value={editForm.data.email} onChange={(e) => editForm.setData('email', e.target.value)} /></div>
                                <div className="grid gap-2"><Label htmlFor="e-address">Address</Label><Input id="e-address" value={editForm.data.address} onChange={(e) => editForm.setData('address', e.target.value)} /></div>
                            </div>
                            <DialogFooter><Button type="submit" disabled={editForm.processing}>Update</Button></DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
