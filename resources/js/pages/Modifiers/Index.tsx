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
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
}

interface Modifier {
    id: number;
    name: string;
    price: string;
    ingredient_id: number | null;
    ingredient_amount: string | null;
    ingredient?: Ingredient;
}

interface Props {
    modifiers: {
        data: Modifier[];
        links: any[];
        total: number;
    };
    ingredients: Ingredient[];
    filters: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Modifiers',
        href: '/modifiers',
    },
];

export default function Index({ modifiers, ingredients, filters }: Props) {
    const isFirstRender = useRef(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingModifier, setEditingModifier] = useState<Modifier | null>(null);
    const [search, setSearch] = useState(filters.search || '');

    const addForm = useForm({
        name: '',
        price: '',
        ingredient_id: 'none',
        ingredient_amount: '',
    });

    const editForm = useForm({
        name: '',
        price: '',
        ingredient_id: 'none',
        ingredient_amount: '',
    });

    const handleSearch = () => {
        router.get('/modifiers', {
            search,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        const timer = setTimeout(() => {
            handleSearch();
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.transform((data) => ({
            ...data,
            ingredient_id: data.ingredient_id === 'none' ? null : data.ingredient_id,
        })).post('/modifiers', {
            onSuccess: () => {
                addForm.reset();
                setIsAddOpen(false);
            },
        });
    };

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingModifier) return;
        editForm.transform((data) => ({
            ...data,
            ingredient_id: data.ingredient_id === 'none' ? null : data.ingredient_id,
        })).put(`/modifiers/${editingModifier.id}`, {
            onSuccess: () => {
                setEditingModifier(null);
                setIsEditOpen(false);
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this modifier?')) {
            router.delete(`/modifiers/${id}`);
        }
    };

    const openEdit = (modifier: Modifier) => {
        setEditingModifier(modifier);
        editForm.setData({
            name: modifier.name,
            price: modifier.price,
            ingredient_id: modifier.ingredient_id?.toString() || 'none',
            ingredient_amount: modifier.ingredient_amount || '',
        });
        setIsEditOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Modifiers" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Modifiers</h1>
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" /> Add Modifier
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleAdd}>
                                <DialogHeader>
                                    <DialogTitle>Add Modifier</DialogTitle>
                                    <DialogDescription>Create a global modifier (e.g., Extra Shot, No Ice).</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={addForm.data.name}
                                            onChange={(e) => addForm.setData('name', e.target.value)}
                                            required
                                        />
                                        {addForm.errors.name && <p className="text-sm text-red-500">{addForm.errors.name}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="price">Additional Price</Label>
                                        <Input
                                            id="price"
                                            type="number"
                                            step="0.01"
                                            value={addForm.data.price}
                                            onChange={(e) => addForm.setData('price', e.target.value)}
                                            required
                                        />
                                        {addForm.errors.price && <p className="text-sm text-red-500">{addForm.errors.price}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="ingredient_id">Linked Ingredient (Optional)</Label>
                                        <Select
                                            value={addForm.data.ingredient_id}
                                            onValueChange={(v) => addForm.setData('ingredient_id', v)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="None" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                {ingredients.map((ing) => (
                                                    <SelectItem key={ing.id} value={ing.id.toString()}>
                                                        {ing.name} ({ing.unit})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-muted-foreground">Selecting an ingredient will deduct stock when used.</p>
                                    </div>
                                    {addForm.data.ingredient_id !== 'none' && (
                                        <div className="grid gap-2">
                                            <Label htmlFor="ingredient_amount">Amount to Deduct</Label>
                                            <Input
                                                id="ingredient_amount"
                                                type="number"
                                                step="0.01"
                                                value={addForm.data.ingredient_amount}
                                                onChange={(e) => addForm.setData('ingredient_amount', e.target.value)}
                                                required
                                            />
                                            {addForm.errors.ingredient_amount && <p className="text-sm text-red-500">{addForm.errors.ingredient_amount}</p>}
                                        </div>
                                    )}
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={addForm.processing}>
                                        Save
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="flex gap-4 mb-6">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search modifiers..."
                            className="pl-10"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="bg-white dark:bg-sidebar rounded-lg border border-sidebar-border overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground">
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Price</th>
                                <th className="p-4 font-medium">Ingredient Usage</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {modifiers.data.map((modifier) => (
                                <tr key={modifier.id} className="border-b border-sidebar-border last:border-0">
                                    <td className="p-4 font-medium">{modifier.name}</td>
                                    <td className="p-4 font-mono">+${modifier.price}</td>
                                    <td className="p-4 text-muted-foreground">
                                        {modifier.ingredient ? (
                                            <span className="flex items-center gap-1">
                                                <Badge variant="secondary">{modifier.ingredient_amount} {modifier.ingredient.unit}</Badge>
                                                of {modifier.ingredient.name}
                                            </span>
                                        ) : (
                                            '-'
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(modifier)}>
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(modifier.id)}>
                                                <Trash2 className="w-4 h-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {modifiers.data.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="p-8 text-center text-muted-foreground">
                                        No modifiers found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {modifiers.data.length} of {modifiers.total} modifiers
                    </div>
                    <div className="flex gap-2">
                        {modifiers.links.map((link, i) => (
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
                            <DialogHeader>
                                <DialogTitle>Edit Modifier</DialogTitle>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-name">Name</Label>
                                    <Input
                                        id="edit-name"
                                        value={editForm.data.name}
                                        onChange={(e) => editForm.setData('name', e.target.value)}
                                        required
                                    />
                                    {editForm.errors.name && <p className="text-sm text-red-500">{editForm.errors.name}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-price">Price</Label>
                                    <Input
                                        id="edit-price"
                                        type="number"
                                        step="0.01"
                                        value={editForm.data.price}
                                        onChange={(e) => editForm.setData('price', e.target.value)}
                                        required
                                    />
                                    {editForm.errors.price && <p className="text-sm text-red-500">{editForm.errors.price}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-ingredient_id">Linked Ingredient</Label>
                                    <Select
                                        value={editForm.data.ingredient_id}
                                        onValueChange={(v) => editForm.setData('ingredient_id', v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="None" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None</SelectItem>
                                            {ingredients.map((ing) => (
                                                <SelectItem key={ing.id} value={ing.id.toString()}>
                                                    {ing.name} ({ing.unit})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                {editForm.data.ingredient_id !== 'none' && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-ingredient_amount">Amount</Label>
                                        <Input
                                            id="edit-ingredient_amount"
                                            type="number"
                                            step="0.01"
                                            value={editForm.data.ingredient_amount}
                                            onChange={(e) => editForm.setData('ingredient_amount', e.target.value)}
                                            required
                                        />
                                        {editForm.errors.ingredient_amount && <p className="text-sm text-red-500">{editForm.errors.ingredient_amount}</p>}
                                    </div>
                                )}
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={editForm.processing}>
                                    Update
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}