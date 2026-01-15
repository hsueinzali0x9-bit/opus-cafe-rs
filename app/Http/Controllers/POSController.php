<?php

namespace App\Http\Controllers;

use App\Http\Requests\CheckoutRequest;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

use App\Models\Setting;
use App\Models\Modifier;

class POSController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('POS/Index', [
            'products' => Product::with('category')->where('status', true)->where('stock', '>', 0)->get(),
            'customers' => Customer::all(),
            'modifiers' => Modifier::all(),
            'settings' => Setting::all()->pluck('value', 'key'),
        ]);
    }

    public function store(CheckoutRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $orderId = DB::transaction(function () use ($validated) {
            $totalCost = 0;

            $order = Order::create([
                'customer_id' => $validated['customer_id'] ?? null,
                'user_id' => auth()->id(),
                'invoice_number' => 'INV-' . strtoupper(uniqid()),
                'subtotal' => $validated['subtotal'],
                'discount' => $validated['discount'],
                'tax' => $validated['tax'],
                'total' => $validated['total'],
                'cost' => 0, // Will update after calculating items
                'payment_method' => $validated['payment_method'],
                'status' => 'completed',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $itemCost = 0;
                $product = Product::with('ingredients')->find($item['id']);

                // Calculate product ingredients cost
                foreach ($product->ingredients as $ingredient) {
                    $amountToDeduct = $ingredient->pivot->amount * $item['quantity'];
                    $itemCost += $ingredient->cost * $ingredient->pivot->amount;
                    $ingredient->decrement('stock', $amountToDeduct);
                }

                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['id'],
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                    'discount' => $item['discount'] ?? 0,
                    'total' => $item['total'],
                    'cost' => $itemCost,
                ]);

                // Handle Modifiers
                if (isset($item['modifiers']) && is_array($item['modifiers'])) {
                    foreach ($item['modifiers'] as $modId) {
                        $modifier = Modifier::find($modId);
                        if ($modifier) {
                            $orderItem->modifiers()->attach($modifier->id, [
                                'price' => $modifier->price
                            ]);

                            // Deduct modifier ingredients if any
                            if ($modifier->ingredient_id && $modifier->ingredient_amount) {
                                $modifierIngredient = $modifier->ingredient;
                                $itemCost += $modifierIngredient->cost * $modifier->ingredient_amount;
                                $modifierIngredient->decrement('stock', $modifier->ingredient_amount * $item['quantity']);
                            }
                        }
                    }
                }

                // Update item cost if modifiers added to it
                $orderItem->update(['cost' => $itemCost]);
                $totalCost += $itemCost * $item['quantity'];

                // Update product stock
                $product->decrement('stock', $item['quantity']);
            }

            $order->update(['cost' => $totalCost]);

            \App\Events\OrderCreated::dispatch($order);

            return $order->id;
        });

        return back()->with([
            'success' => 'Order created successfully.',
            'last_order_id' => $orderId,
        ]);
    }

        }

        
