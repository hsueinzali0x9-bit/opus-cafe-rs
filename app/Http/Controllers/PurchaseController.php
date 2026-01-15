<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePurchaseRequest;
use App\Models\Ingredient;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\Supplier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PurchaseController extends Controller
{
    public function index(Request $request): Response
    {
        $purchases = Purchase::query()
            ->with(['supplier', 'user', 'purchaseItems.product', 'purchaseItems.ingredient'])
            ->withCount('purchaseItems')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Purchases/Index', [
            'purchases' => $purchases,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Purchases/Create', [
            'suppliers' => Supplier::all(),
            'products' => Product::all(),
            'ingredients' => Ingredient::all(),
        ]);
    }

    public function store(StorePurchaseRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated) {
            $purchase = Purchase::create([
                'supplier_id' => $validated['supplier_id'],
                'user_id' => auth()->id(),
                'invoice_number' => $validated['invoice_number'],
                'date' => $validated['date'],
                'total' => $validated['total'],
                'status' => 'received',
            ]);

            foreach ($validated['items'] as $item) {
                PurchaseItem::create([
                    'purchase_id' => $purchase->id,
                    'product_id' => $item['type'] === 'product' ? $item['id'] : null,
                    'ingredient_id' => $item['type'] === 'ingredient' ? $item['id'] : null,
                    'quantity' => $item['quantity'],
                    'cost' => $item['cost'],
                    'total' => $item['total'],
                ]);

                if ($item['type'] === 'product') {
                    $product = Product::find($item['id']);
                    $product->increment('stock', $item['quantity']);
                    $product->update(['cost' => $item['cost']]);
                } else {
                    $ingredient = Ingredient::find($item['id']);
                    $ingredient->increment('stock', $item['quantity']);
                    $ingredient->update(['cost' => $item['cost']]);
                }
            }
        });

        return to_route('purchases.index')->with('success', 'Purchase recorded successfully.');
    }

    public function show(Purchase $purchase): Response
    {
        return Inertia::render('Purchases/Show', [
            'purchase' => $purchase->load(['supplier', 'user', 'purchaseItems.product', 'purchaseItems.ingredient']),
        ]);
    }
}