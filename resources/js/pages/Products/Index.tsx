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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';

interface Category {
    id: number;
    name: string;
}

interface Ingredient {
    id: number;
    name: string;
    unit: string;
    pivot?: {
        amount: string;
    };
}

interface Product {
    id: number;
    category_id: number;
    name: string;
    description: string | null;
    price: string;
    cost: string;
    stock: number;
    image: string | null;
    barcode: string | null;
    status: boolean;
    category: Category;
    ingredients: Ingredient[];
}

interface Props {
    products: {
        data: Product[];
        links: any[];
        current_page: number;
        last_page: number;
        total: number;
    };
    categories: Category[];
    ingredients: Ingredient[];
    filters: {
        search?: string;
        category_id?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Products',
        href: '/products',
    },
];

export default function Index({ products, categories, ingredients, filters }: Props) {
    const isFirstRender = useRef(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [search, setSearch] = useState(filters.search || '');
    const [categoryId, setCategoryId] = useState(filters.category_id || 'all');

    const addForm = useForm({
        category_id: '',
        name: '',
        description: '',
        price: '',
        cost: '',
        stock: '0',
        image: null as File | null,
        barcode: '',
        status: true,
        ingredients: [] as { id: number; amount: string }[],
    });

    const editForm = useForm({
        category_id: '',
        name: '',
        description: '',
        price: '',
        cost: '',
        stock: '0',
        image: null as File | null,
        barcode: '',
        status: true,
        ingredients: [] as { id: number; amount: string }[],
        _method: 'PUT',
    });

    const handleSearch = () => {
        router.get('/products', {
            search,
            category_id: categoryId === 'all' ? null : categoryId,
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
    }, [search, categoryId]);

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/products', {
            onSuccess: () => {
                addForm.reset();
                setIsAddOpen(false);
            },
        });
    };

    const handleEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProduct) return;
        editForm.post(`/products/${editingProduct.id}`, {
            onSuccess: () => {
                setEditingProduct(null);
                setIsEditOpen(false);
            },
        });
    };

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this product?')) {
            router.delete(`/products/${id}`);
        }
    };

    const openEdit = (product: Product) => {
        setEditingProduct(product);
        editForm.setData({
            category_id: product.category_id.toString(),
            name: product.name,
            description: product.description || '',
            price: product.price,
            cost: product.cost,
            stock: product.stock.toString(),
            image: null,
            barcode: product.barcode || '',
            status: product.status,
            ingredients: product.ingredients.map(ing => ({
                id: ing.id,
                amount: ing.pivot?.amount || '0',
            })),
            _method: 'PUT',
        });
        setIsEditOpen(true);
    };

    const addIngredientToForm = (form: typeof addForm | typeof editForm) => {
        form.setData('ingredients', [
            ...form.data.ingredients,
            { id: 0, amount: '' },
        ]);
    };

    const removeIngredientFromForm = (form: typeof addForm | typeof editForm, index: number) => {
        const newIngredients = [...form.data.ingredients];
        newIngredients.splice(index, 1);
        form.setData('ingredients', newIngredients);
    };

    const updateIngredientInForm = (form: typeof addForm | typeof editForm, index: number, field: 'id' | 'amount', value: any) => {
        const newIngredients = [...form.data.ingredients];
        newIngredients[index] = { ...newIngredients[index], [field]: value };
        form.setData('ingredients', newIngredients);
    };

    const IngredientForm = ({ form }: { form: typeof addForm | typeof editForm }) => (
        <div className="space-y-4">
            {form.data.ingredients.map((item, index) => (
                <div key={index} className="flex gap-2 items-end">
                    <div className="flex-1">
                        <Label>Ingredient</Label>
                        <Select
                            value={item.id.toString()}
                            onValueChange={(v) => updateIngredientInForm(form, index, 'id', parseInt(v))}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select Ingredient" />
                            </SelectTrigger>
                            <SelectContent>
                                {ingredients.map((ing) => (
                                    <SelectItem key={ing.id} value={ing.id.toString()}>
                                        {ing.name} ({ing.unit})
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="w-32">
                        <Label>Amount</Label>
                        <Input
                            type="number"
                            step="0.01"
                            value={item.amount}
                            onChange={(e) => updateIngredientInForm(form, index, 'amount', e.target.value)}
                            placeholder="Amount"
                        />
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-red-500 mb-0.5"
                        onClick={() => removeIngredientFromForm(form, index)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => addIngredientToForm(form)}>
                <Plus className="w-4 h-4 mr-2" /> Add Ingredient
            </Button>
        </div>
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Products" />
            <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold">Products</h1>
                    <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" /> Add Product
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
                            <form onSubmit={handleAdd}>
                                <DialogHeader>
                                    <DialogTitle>Add Product</DialogTitle>
                                    <DialogDescription>Create a new product for your store.</DialogDescription>
                                </DialogHeader>
                                <Tabs defaultValue="details" className="mt-4">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="details">Details</TabsTrigger>
                                        <TabsTrigger value="ingredients">Recipe</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="details" className="grid grid-cols-2 gap-4 py-4">
                                        <div className="grid gap-2 col-span-2">
                                            <Label htmlFor="category_id">Category</Label>
                                            <Select
                                                value={addForm.data.category_id}
                                                onValueChange={(v) => addForm.setData('category_id', v)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Category" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {categories.map((c) => (
                                                        <SelectItem key={c.id} value={c.id.toString()}>
                                                            {c.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {addForm.errors.category_id && (
                                                <p className="text-sm text-red-500">{addForm.errors.category_id}</p>
                                            )}
                                        </div>
                                        <div className="grid gap-2 col-span-2">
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
                                            <Label htmlFor="price">Price</Label>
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
                                            <Label htmlFor="cost">Cost</Label>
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
                                            <Label htmlFor="stock">Initial Stock</Label>
                                            <Input
                                                id="stock"
                                                type="number"
                                                value={addForm.data.stock}
                                                onChange={(e) => addForm.setData('stock', e.target.value)}
                                                required
                                            />
                                            {addForm.errors.stock && <p className="text-sm text-red-500">{addForm.errors.stock}</p>}
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="barcode">Barcode</Label>
                                            <Input
                                                id="barcode"
                                                value={addForm.data.barcode}
                                                onChange={(e) => addForm.setData('barcode', e.target.value)}
                                            />
                                            {addForm.errors.barcode && <p className="text-sm text-red-500">{addForm.errors.barcode}</p>}
                                        </div>
                                        <div className="grid gap-2 col-span-2">
                                            <Label htmlFor="image">Image</Label>
                                            <Input
                                                id="image"
                                                type="file"
                                                onChange={(e) => addForm.setData('image', e.target.files?.[0] || null)}
                                            />
                                            {addForm.errors.image && <p className="text-sm text-red-500">{addForm.errors.image}</p>}
                                        </div>
                                        <div className="grid gap-2 col-span-2">
                                            <Label htmlFor="description">Description</Label>
                                            <Input
                                                id="description"
                                                value={addForm.data.description}
                                                onChange={(e) => addForm.setData('description', e.target.value)}
                                            />
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="ingredients" className="py-4">
                                        <IngredientForm form={addForm} />
                                    </TabsContent>
                                </Tabs>
                                <DialogFooter>
                                    <Button type="submit" disabled={addForm.processing}>
                                        Save Product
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
                            placeholder="Search by name or barcode..."
                            className="pl-10"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="w-48">
                        <Select value={categoryId} onValueChange={setCategoryId}>
                            <SelectTrigger>
                                <SelectValue placeholder="All Categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map((c) => (
                                    <SelectItem key={c.id} value={c.id.toString()}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="bg-white dark:bg-sidebar rounded-lg border border-sidebar-border overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-sidebar-border bg-sidebar-accent/50 text-sidebar-foreground">
                                <th className="p-4 font-medium">Product</th>
                                <th className="p-4 font-medium">Category</th>
                                <th className="p-4 font-medium">Price</th>
                                <th className="p-4 font-medium">Stock</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.data.map((product) => (
                                <tr key={product.id} className="border-b border-sidebar-border last:border-0 hover:bg-sidebar-accent/30 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {product.image ? (
                                                <img
                                                    src={`/storage/${product.image}`}
                                                    className="w-10 h-10 rounded object-cover"
                                                    alt={product.name}
                                                />
                                            ) : (
                                                <div className="w-10 h-10 bg-muted rounded flex items-center justify-center">
                                                    <Badge variant="outline">No Img</Badge>
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-medium">{product.name}</div>
                                                <div className="text-xs text-muted-foreground">{product.barcode}</div>
                                                {product.ingredients.length > 0 && (
                                                    <div className="text-[10px] text-muted-foreground mt-0.5">
                                                        {product.ingredients.length} ingredients
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">{product.category?.name}</td>
                                    <td className="p-4 font-mono">${product.price}</td>
                                    <td className="p-4">
                                        <Badge variant={product.stock > 10 ? 'outline' : 'destructive'}>{product.stock}</Badge>
                                    </td>
                                    <td className="p-4">
                                        <Badge variant={product.status ? 'default' : 'secondary'}>
                                            {product.status ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(product)}>
                                                <Pencil className="w-4 h-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)}>
                                                <Trash2 className="w-4 h-4 text-red-500" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.data.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                                        No products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-sm text-muted-foreground">
                        Showing {products.data.length} of {products.total} products
                    </div>
                    <div className="flex gap-2">
                        {products.links.map((link, i) => (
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
                    <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
                        <form onSubmit={handleEdit}>
                            <DialogHeader>
                                <DialogTitle>Edit Product</DialogTitle>
                                <DialogDescription>Update product information.</DialogDescription>
                            </DialogHeader>
                            <Tabs defaultValue="details" className="mt-4">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="details">Details</TabsTrigger>
                                    <TabsTrigger value="ingredients">Recipe</TabsTrigger>
                                </TabsList>
                                <TabsContent value="details" className="grid grid-cols-2 gap-4 py-4">
                                    <div className="grid gap-2 col-span-2">
                                        <Label htmlFor="edit-category_id">Category</Label>
                                        <Select
                                            value={editForm.data.category_id}
                                            onValueChange={(v) => editForm.setData('category_id', v)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Category" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {categories.map((c) => (
                                                    <SelectItem key={c.id} value={c.id.toString()}>
                                                        {c.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {editForm.errors.category_id && (
                                            <p className="text-sm text-red-500">{editForm.errors.category_id}</p>
                                        )}
                                    </div>
                                    <div className="grid gap-2 col-span-2">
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
                                        <Label htmlFor="edit-cost">Cost</Label>
                                        <Input
                                            id="edit-cost"
                                            type="number"
                                            step="0.01"
                                            value={editForm.data.cost}
                                            onChange={(e) => editForm.setData('cost', e.target.value)}
                                            required
                                        />
                                        {editForm.errors.cost && <p className="text-sm text-red-500">{editForm.errors.cost}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-stock">Stock</Label>
                                        <Input
                                            id="edit-stock"
                                            type="number"
                                            value={editForm.data.stock}
                                            onChange={(e) => editForm.setData('stock', e.target.value)}
                                            required
                                        />
                                        {editForm.errors.stock && <p className="text-sm text-red-500">{editForm.errors.stock}</p>}
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-barcode">Barcode</Label>
                                        <Input
                                            id="edit-barcode"
                                            value={editForm.data.barcode}
                                            onChange={(e) => editForm.setData('barcode', e.target.value)}
                                        />
                                        {editForm.errors.barcode && <p className="text-sm text-red-500">{editForm.errors.barcode}</p>}
                                    </div>
                                    <div className="grid gap-2 col-span-2">
                                        <Label htmlFor="edit-image">New Image (optional)</Label>
                                        <Input
                                            id="edit-image"
                                            type="file"
                                            onChange={(e) => editForm.setData('image', e.target.files?.[0] || null)}
                                        />
                                        {editForm.errors.image && <p className="text-sm text-red-500">{editForm.errors.image}</p>}
                                    </div>
                                    <div className="grid gap-2 col-span-2">
                                        <Label htmlFor="edit-description">Description</Label>
                                        <Input
                                            id="edit-description"
                                            value={editForm.data.description}
                                            onChange={(e) => editForm.setData('description', e.target.value)}
                                        />
                                    </div>
                                </TabsContent>
                                <TabsContent value="ingredients" className="py-4">
                                    <IngredientForm form={editForm} />
                                </TabsContent>
                            </Tabs>
                            <DialogFooter>
                                <Button type="submit" disabled={editForm.processing}>
                                    Update Product
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>
        </AppLayout>
    );
}
