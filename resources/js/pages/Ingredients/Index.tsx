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
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Search, AlertOctagon } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';

interface Ingredient {
    id: number;
    name: string;
    unit: string;
    cost: string;
    stock: string;
    alert_level: string;
}

interface Props {
    ingredients: {
        data: Ingredient[];
        links: any[];
        total: number;
    };
    filters: {
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Ingredients',
        href: '/ingredients',
    },
];

export default function Index({ ingredients, filters }: Props) {
    const isFirstRender = useRef(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isWasteOpen, setIsWasteOpen] = useState(false);
    const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null);
    const [wasteIngredient, setWasteIngredient] = useState<Ingredient | null>(null);
    const [search, setSearch] = useState(filters.search || '');

    const addForm = useForm({
        name: '',
        unit: '',
        cost: '',
        stock: '',
        alert_level: '',
    });

    const editForm = useForm({
        name: '',
        unit: '',
        cost: '',
        stock: '',
        alert_level: '',
    });

    const wasteForm = useForm({
        ingredient_id: '',
        amount: '',
        reason: '',
    });

    const handleSearch = () => {
        router.get('/ingredients', {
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
        addForm.post('/ingredients', {
            onSuccess: () => {
                addForm.reset();
                setIsAddOpen(false);
            },
        });
    };

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingIngredient) return;
        editForm.put(`/ingredients/${editingIngredient.id}`, {
            onSuccess: () => {
                setEditingIngredient(null);
                setIsEditOpen(false);
            },
        });
    };

    const handleWaste = (e: React.FormEvent) => {
        e.preventDefault();
        wasteForm.post('/waste', {
            onSuccess: () => {
                wasteForm.reset();
                setIsWasteOpen(false);
                setWasteIngredient(null);
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this ingredient?')) {
            router.delete(`/ingredients/${id}`);
        }
    };

    const openEdit = (ingredient: Ingredient) => {
        setEditingIngredient(ingredient);
        editForm.setData({
            name: ingredient.name,
            unit: ingredient.unit,
            cost: ingredient.cost,
            stock: ingredient.stock,
            alert_level: ingredient.alert_level,
        });
        setIsEditOpen(true);
    };

    const openWaste = (ingredient: Ingredient) => {
        setWasteIngredient(ingredient);
        wasteForm.setData({
            ingredient_id: ingredient.id.toString(),
            amount: '',
            reason: '',
        });
        setIsWasteOpen(true);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ingredients" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Ingredients</h1>
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" /> Add Ingredient
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleAdd}>
                                <DialogHeader>
                                    <DialogTitle>Add Ingredient</DialogTitle>
                                    <DialogDescription>Add a new ingredient to inventory.</DialogDescription>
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
                                        <Label htmlFor="unit">Unit (e.g. kg, L, pcs)</Label>
                                        <Input
                                            id="unit"
                                            value={addForm.data.unit}
                                            onChange={(e) => addForm.setData('unit', e.target.value)}
                                            required
                                        />
                                        {addForm.errors.unit && <p className="text-sm text-red-500">{addForm.errors.unit}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="cost">Cost per Unit</Label>
                                        <Input
                                            id="cost"
                                            type="number"
                                            step="0.01"
                                            value={addForm.data.cost}
                                            onChange={(e) => addForm.setData('cost', e.target.value)}
                                            required
                                        />
                                        {addForm.errors.cost && <p className="text-sm text-red-500">{addForm.errors.cost}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="stock">Current Stock</Label>
                                        <Input
                                            id="stock"
                                            type="number"
                                            step="0.01"
                                            value={addForm.data.stock}
                                            onChange={(e) => addForm.setData('stock', e.target.value)}
                                            required
                                        />
                                        {addForm.errors.stock && <p className="text-sm text-red-500">{addForm.errors.stock}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="alert_level">Low Stock Alert Level</Label>
                                        <Input
                                            id="alert_level"
                                            type="number"
                                            step="0.01"
                                            value={addForm.data.alert_level}
                                            onChange={(e) => addForm.setData('alert_level', e.target.value)}
                                            required
                                        />
                                        {addForm.errors.alert_level && <p className="text-sm text-red-500">{addForm.errors.alert_level}</p>}
                                    </div>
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
                            placeholder="Search ingredients..."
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
                                <th className="p-4 font-medium">Unit</th>
                                <th className="p-4 font-medium">Cost</th>
                                <th className="p-4 font-medium">Stock</th>
                                <th className="p-4 font-medium">Total Value</th>
                                <th className="p-4 font-medium">Alert Level</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {ingredients.data.map((ingredient) => (
                                <tr key={ingredient.id} className="border-b border-sidebar-border last:border-0">
                                    <td className="p-4 font-medium">{ingredient.name}</td>
                                    <td className="p-4">{ingredient.unit}</td>
                                    <td className="p-4 font-mono text-sm">${ingredient.cost}</td>
                                    <td className="p-4">
                                        <Badge variant={parseFloat(ingredient.stock) <= parseFloat(ingredient.alert_level) ? 'destructive' : 'outline'}>
                                            {ingredient.stock}
                                        </Badge>
                                    </td>
                                    <td className="p-4 font-bold text-sm">
                                        ${(parseFloat(ingredient.stock) * parseFloat(ingredient.cost)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </td>
                                    <td className="p-4 text-muted-foreground">{ingredient.alert_level}</td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openWaste(ingredient)} title="Report Waste">
                                                <AlertOctagon className="w-4 h-4 text-amber-500" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(ingredient)}>
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(ingredient.id)}>
                                                <Trash2 className="w-4 h-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {ingredients.data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                                        No ingredients found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {ingredients.data.length} of {ingredients.total} ingredients
                    </div>
                    <div className="flex gap-2">
                        {ingredients.links.map((link, i) => (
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

                {/* Edit Dialog */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent>
                        <form onSubmit={handleEdit}>
                            <DialogHeader>
                                <DialogTitle>Edit Ingredient</DialogTitle>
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
                                    <Label htmlFor="edit-unit">Unit</Label>
                                    <Input
                                        id="edit-unit"
                                        value={editForm.data.unit}
                                        onChange={(e) => editForm.setData('unit', e.target.value)}
                                        required
                                    />
                                    {editForm.errors.unit && <p className="text-sm text-red-500">{editForm.errors.unit}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-stock">Stock</Label>
                                    <Input
                                        id="edit-stock"
                                        type="number"
                                        step="0.01"
                                        value={editForm.data.stock}
                                        onChange={(e) => editForm.setData('stock', e.target.value)}
                                        required
                                    />
                                    {editForm.errors.stock && <p className="text-sm text-red-500">{editForm.errors.stock}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-alert_level">Alert Level</Label>
                                    <Input
                                        id="edit-alert_level"
                                        type="number"
                                        step="0.01"
                                        value={editForm.data.alert_level}
                                        onChange={(e) => editForm.setData('alert_level', e.target.value)}
                                        required
                                    />
                                    {editForm.errors.alert_level && <p className="text-sm text-red-500">{editForm.errors.alert_level}</p>}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={editForm.processing}>
                                    Update
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Waste Dialog */}
                <Dialog open={isWasteOpen} onOpenChange={setIsWasteOpen}>
                    <DialogContent>
                        <form onSubmit={handleWaste}>
                            <DialogHeader>
                                <DialogTitle>Report Waste</DialogTitle>
                                <DialogDescription>
                                    Record expired or spoiled inventory for <strong>{wasteIngredient?.name}</strong>.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="waste-amount">Amount Wasted ({wasteIngredient?.unit})</Label>
                                    <Input
                                        id="waste-amount"
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={wasteForm.data.amount}
                                        onChange={(e) => wasteForm.setData('amount', e.target.value)}
                                        required
                                        autoFocus
                                    />
                                    {wasteForm.errors.amount && <p className="text-sm text-red-500">{wasteForm.errors.amount}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="waste-reason">Reason</Label>
                                    <Textarea
                                        id="waste-reason"
                                        placeholder="e.g. Expired, Spilled, Quality Issue"
                                        value={wasteForm.data.reason}
                                        onChange={(e) => wasteForm.setData('reason', e.target.value)}
                                        required
                                    />
                                    {wasteForm.errors.reason && <p className="text-sm text-red-500">{wasteForm.errors.reason}</p>}
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" variant="destructive" disabled={wasteForm.processing}>
                                    Confirm Waste
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}