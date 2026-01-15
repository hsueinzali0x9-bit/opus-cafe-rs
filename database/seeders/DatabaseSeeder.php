<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Customer;
use App\Models\Ingredient;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\Setting;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Waste;
use App\Models\Modifier;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Create Admin Users
        $admins = [
            [
                'name' => 'Admin User',
                'email' => 'admin@example.com',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
            [
                'name' => 'System Admin',
                'email' => 'system@example.com',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
            ],
        ];

        foreach ($admins as $adminData) {
            User::updateOrCreate(['email' => $adminData['email']], $adminData);
        }

        $user = User::where('email', 'admin@example.com')->first();

        // 2. Comprehensive Ingredients List (Cafe + Bakery)
        $ingredientsList = [
            // Coffee
            ['name' => 'Signature Espresso Beans', 'unit' => 'g', 'cost' => 0.0220, 'stock' => 0, 'alert_level' => 2000],
            ['name' => 'Single Origin Ethiopia', 'unit' => 'g', 'cost' => 0.0350, 'stock' => 0, 'alert_level' => 1000],
            // Milk & Dairy
            ['name' => 'Whole Milk', 'unit' => 'ml', 'cost' => 0.0015, 'stock' => 0, 'alert_level' => 5000],
            ['name' => 'Oat Milk', 'unit' => 'ml', 'cost' => 0.0035, 'stock' => 0, 'alert_level' => 3000],
            ['name' => 'Almond Milk', 'unit' => 'ml', 'cost' => 0.0038, 'stock' => 0, 'alert_level' => 2000],
            ['name' => 'Heavy Cream', 'unit' => 'ml', 'cost' => 0.0050, 'stock' => 0, 'alert_level' => 1000],
            // Syrups & Sauces
            ['name' => 'Vanilla Syrup', 'unit' => 'ml', 'cost' => 0.0120, 'stock' => 0, 'alert_level' => 1000],
            ['name' => 'Caramel Sauce', 'unit' => 'ml', 'cost' => 0.0150, 'stock' => 0, 'alert_level' => 500],
            ['name' => 'Chocolate Sauce', 'unit' => 'ml', 'cost' => 0.0140, 'stock' => 0, 'alert_level' => 500],
            // Tea & Others
            ['name' => 'Ceremonial Matcha', 'unit' => 'g', 'cost' => 0.2500, 'stock' => 0, 'alert_level' => 500],
            ['name' => 'Chai Concentrate', 'unit' => 'ml', 'cost' => 0.0080, 'stock' => 0, 'alert_level' => 2000],
            // Bakery Essentials
            ['name' => 'All Purpose Flour', 'unit' => 'g', 'cost' => 0.0012, 'stock' => 0, 'alert_level' => 5000],
            ['name' => 'Unsalted Butter', 'unit' => 'g', 'cost' => 0.0085, 'stock' => 0, 'alert_level' => 2000],
            ['name' => 'Granulated Sugar', 'unit' => 'g', 'cost' => 0.0010, 'stock' => 0, 'alert_level' => 3000],
            ['name' => 'Large Eggs', 'unit' => 'pcs', 'cost' => 0.2500, 'stock' => 0, 'alert_level' => 60],
            ['name' => 'Baking Powder', 'unit' => 'g', 'cost' => 0.0150, 'stock' => 0, 'alert_level' => 500],
            ['name' => 'Dark Chocolate Chips', 'unit' => 'g', 'cost' => 0.0120, 'stock' => 0, 'alert_level' => 1000],
        ];

        $ingredients = [];
        foreach ($ingredientsList as $ing) {
            $ingredients[$ing['name']] = Ingredient::updateOrCreate(['name' => $ing['name']], $ing);
        }

        // 3. Modifiers
        $modifiersData = [
            ['name' => 'Extra Shot', 'price' => 1.50, 'ingredient_name' => 'Signature Espresso Beans', 'ingredient_amount' => 9],
            ['name' => 'Oat Milk Swap', 'price' => 0.85, 'ingredient_name' => 'Oat Milk', 'ingredient_amount' => 250],
            ['name' => 'Vanilla Syrup', 'price' => 0.60, 'ingredient_name' => 'Vanilla Syrup', 'ingredient_amount' => 15],
            ['name' => 'Caramel Drizzle', 'price' => 0.60, 'ingredient_name' => 'Caramel Sauce', 'ingredient_amount' => 10],
        ];

        foreach ($modifiersData as $mod) {
            $ingId = $mod['ingredient_name'] ? $ingredients[$mod['ingredient_name']]->id : null;
            Modifier::updateOrCreate(['name' => $mod['name']], [
                'price' => $mod['price'],
                'ingredient_id' => $ingId,
                'ingredient_amount' => $mod['ingredient_amount'],
            ]);
        }

        // 4. Detailed Real-world Categories & Products with FULL RECIPES
        $categoriesData = [
            'Espresso Bar' => [
                'description' => 'Premium espresso-based beverages',
                'products' => [
                    ['name' => 'Espresso (Double)', 'price' => 3.25, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18]]],
                    ['name' => 'Americano', 'price' => 3.75, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18]]],
                    ['name' => 'Cappuccino', 'price' => 4.50, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18], ['name' => 'Whole Milk', 'amount' => 150]]],
                    ['name' => 'Caffè Latte', 'price' => 4.75, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18], ['name' => 'Whole Milk', 'amount' => 250]]],
                    ['name' => 'Flat White', 'price' => 4.50, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18], ['name' => 'Whole Milk', 'amount' => 120]]],
                    ['name' => 'Caffè Mocha', 'price' => 5.25, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18], ['name' => 'Whole Milk', 'amount' => 250], ['name' => 'Chocolate Sauce', 'amount' => 30]]],
                ]
            ],
            'Signature Drinks' => [
                'description' => 'Our unique seasonal and signature creations',
                'products' => [
                    ['name' => 'Caramel Cloud Latte', 'price' => 5.95, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 18], ['name' => 'Whole Milk', 'amount' => 200], ['name' => 'Caramel Sauce', 'amount' => 40], ['name' => 'Vanilla Syrup', 'amount' => 10]]],
                    ['name' => 'Ceremonial Matcha Latte', 'price' => 6.25, 'recipe' => [['name' => 'Ceremonial Matcha', 'amount' => 5], ['name' => 'Whole Milk', 'amount' => 250], ['name' => 'Vanilla Syrup', 'amount' => 10]]],
                    ['name' => 'Dirty Chai Latte', 'price' => 5.75, 'recipe' => [['name' => 'Chai Concentrate', 'amount' => 60], ['name' => 'Whole Milk', 'amount' => 200], ['name' => 'Signature Espresso Beans', 'amount' => 9]]],
                ]
            ],
            'Brewed & Tea' => [
                'description' => 'Batch brew and specialty teas',
                'products' => [
                    ['name' => 'Daily Batch Brew', 'price' => 3.00, 'recipe' => [['name' => 'Signature Espresso Beans', 'amount' => 25]]],
                    ['name' => 'V60 Single Origin', 'price' => 6.50, 'recipe' => [['name' => 'Single Origin Ethiopia', 'amount' => 22]]],
                ]
            ],
            'Bakery' => [
                'description' => 'Freshly baked artisan pastries',
                'products' => [
                    ['name' => 'Butter Croissant', 'price' => 3.95, 'recipe' => [['name' => 'All Purpose Flour', 'amount' => 120], ['name' => 'Unsalted Butter', 'amount' => 60], ['name' => 'Granulated Sugar', 'amount' => 15], ['name' => 'Large Eggs', 'amount' => 0.5]]],
                    ['name' => 'Chocolate Muffin', 'price' => 3.50, 'recipe' => [['name' => 'All Purpose Flour', 'amount' => 100], ['name' => 'Granulated Sugar', 'amount' => 40], ['name' => 'Unsalted Butter', 'amount' => 30], ['name' => 'Large Eggs', 'amount' => 1], ['name' => 'Dark Chocolate Chips', 'amount' => 25], ['name' => 'Baking Powder', 'amount' => 5]]],
                    ['name' => 'Blueberry Scone', 'price' => 3.25, 'recipe' => [['name' => 'All Purpose Flour', 'amount' => 150], ['name' => 'Unsalted Butter', 'amount' => 50], ['name' => 'Whole Milk', 'amount' => 60], ['name' => 'Granulated Sugar', 'amount' => 20], ['name' => 'Baking Powder', 'amount' => 8]]],
                ]
            ],
        ];

        $allProducts = [];
        foreach ($categoriesData as $catName => $data) {
            $category = Category::updateOrCreate(['name' => $catName], ['description' => $data['description']]);
            foreach ($data['products'] as $p) {
                // Calculate dynamic cost from ingredients
                $pCost = 0;
                foreach ($p['recipe'] as $r) {
                    $pCost += $ingredients[$r['name']]->cost * $r['amount'];
                }

                $product = Product::updateOrCreate(
                    ['name' => $p['name']],
                    [
                        'category_id' => $category->id,
                        'price' => $p['price'],
                        'cost' => $pCost,
                        'stock' => (isset($p['recipe'])) ? 999 : 0, // Recipes (Drinks) use ingredients, Bakery starts at 0
                        'description' => $p['name'] . ' crafted with the finest ingredients and a precise recipe.',
                        'status' => true,
                        'barcode' => fake()->unique()->ean13(),
                    ]
                );
                $allProducts[] = $product;

                // ATTACH REAL RECIPE
                if (isset($p['recipe'])) {
                    $product->ingredients()->detach();
                    foreach ($p['recipe'] as $recipeItem) {
                        $product->ingredients()->attach($ingredients[$recipeItem['name']]->id, [
                            'amount' => $recipeItem['amount']
                        ]);
                    }
                }
            }
        }

        // 5. Suppliers
        $suppliersData = [
            ['name' => 'Metropolis Coffee Roasters', 'email' => 'orders@metropolis.test'],
            ['name' => 'Valley Fresh Dairy', 'email' => 'delivery@valleyfresh.test'],
            ['name' => 'Global Gourmet Ingredients', 'email' => 'sales@globalgourmet.test'],
        ];
        $suppliers = [];
        foreach ($suppliersData as $s) {
            $suppliers[] = Supplier::updateOrCreate(['email' => $s['email']], $s);
        }

        // 6. Customers & Settings
        if (Customer::count() == 0) Customer::factory(20)->create();
        $customers = Customer::all();
        Setting::updateOrCreate(['key' => 'store_name'], ['value' => 'Opus Café & Roastery']);
        Setting::updateOrCreate(['key' => 'tax_rate'], ['value' => '8.25']);

        // 7. TRANSACTION FLOW
        
        // 7a. Initial Purchases (30 days ago) - Stock up all ingredients
        $date = now()->subDays(30);
        foreach ($ingredients as $ing) {
            $purchase = Purchase::create([
                'supplier_id' => $suppliers[rand(0, 2)]->id,
                'user_id' => $user->id,
                'invoice_number' => 'PO-INIT-' . rand(100, 999),
                'date' => $date,
                'total' => 0,
                'status' => 'received',
                'created_at' => $date,
            ]);

            // High volume for milk/beans (500L+), lower for syrups
            $isHighVolume = in_array($ing->name, ['Whole Milk', 'Oat Milk', 'Almond Milk', 'Signature Espresso Beans']);
            $qty = $isHighVolume ? 500000 : 50000; 
            
            PurchaseItem::create([
                'purchase_id' => $purchase->id,
                'ingredient_id' => $ing->id,
                'quantity' => $qty,
                'cost' => $ing->cost,
                'total' => $qty * $ing->cost,
            ]);
            $purchase->update(['total' => $qty * $ing->cost]);
            $ing->increment('stock', $qty);
        }

        // Bakery initial stock via purchases
        $bakeryItems = array_filter($allProducts, fn($p) => $p->category->name === 'Bakery');
        if (!empty($bakeryItems)) {
            $purchase = Purchase::create([
                'supplier_id' => $suppliers[2]->id,
                'user_id' => $user->id,
                'invoice_number' => 'PO-BAKERY-' . rand(100, 999),
                'date' => $date,
                'total' => 0,
                'status' => 'received',
            ]);
            $pTotal = 0;
            foreach ($bakeryItems as $item) {
                $qty = rand(100, 200);
                PurchaseItem::create([
                    'purchase_id' => $purchase->id,
                    'product_id' => $item->id,
                    'quantity' => $qty,
                    'cost' => $item->cost,
                    'total' => $qty * $item->cost,
                ]);
                $pTotal += $qty * $item->cost;
                $item->increment('stock', $qty);
            }
            $purchase->update(['total' => $pTotal]);
        }

        // 7b. Sales (Last 30 Days) - Deducing Stock based on real recipes
        for ($day = 29; $day >= 0; $day--) {
            $currentDate = now()->subDays($day);
            $orderCount = $currentDate->isWeekend() ? rand(40, 60) : rand(20, 35);

            for ($k = 0; $k < $orderCount; $k++) {
                $orderTime = $currentDate->copy()->setHour(rand(7, 19))->setMinute(rand(0, 59));
                $order = Order::create([
                    'user_id' => $user->id,
                    'invoice_number' => 'INV-' . $orderTime->format('Ymd') . '-' . str_pad($k + 1, 3, '0', STR_PAD_LEFT),
                    'subtotal' => 0, 'tax' => 0, 'total' => 0, 'cost' => 0,
                    'payment_method' => rand(0, 1) ? 'card' : 'cash', 'status' => 'completed',
                    'created_at' => $orderTime, 'updated_at' => $orderTime,
                ]);

                $totalOrderSubtotal = 0;
                $totalOrderCost = 0;

                // 1-3 items per order
                for ($m = 0; $m < rand(1, 3); $m++) {
                    $prod = $allProducts[array_rand($allProducts)];
                    $qty = 1;
                    
                    // ACCURATE INVENTORY DEDUCTION FROM RECIPE
                    $itemIngredientCost = 0;
                    foreach ($prod->ingredients as $ing) {
                        $amountUsed = $ing->pivot->amount * $qty;
                        $ing->decrement('stock', $amountUsed);
                        $itemIngredientCost += $ing->cost * $ing->pivot->amount;
                    }

                    // Special case for bakery items that also have recipes but are tracked by Product stock
                    if ($prod->category->name === 'Bakery') {
                        $prod->decrement('stock', $qty);
                    }

                    OrderItem::create([
                        'order_id' => $order->id,
                        'product_id' => $prod->id,
                        'quantity' => $qty,
                        'price' => $prod->price,
                        'cost' => $itemIngredientCost > 0 ? $itemIngredientCost : $prod->cost,
                        'total' => $prod->price * $qty,
                    ]);

                    $totalOrderSubtotal += $prod->price * $qty;
                    $totalOrderCost += $itemIngredientCost > 0 ? $itemIngredientCost : $prod->cost;
                }

                $tax = $totalOrderSubtotal * 0.0825;
                $order->update([
                    'subtotal' => $totalOrderSubtotal,
                    'tax' => $tax,
                    'total' => $totalOrderSubtotal + $tax,
                    'cost' => $totalOrderCost,
                ]);
            }

            // 7c. Weekly Restocks
            if ($day % 7 === 0) {
                foreach ($ingredients as $name => $ing) {
                    $isHighVolume = in_array($name, ['Whole Milk', 'Oat Milk', 'Signature Espresso Beans']);
                    if (!$isHighVolume && rand(0, 10) > 2) continue; // Only restock low-volume items occasionally

                    $qty = $isHighVolume ? 100000 : 10000;
                    $p = Purchase::create([
                        'supplier_id' => $suppliers[rand(0, 1)]->id,
                        'user_id' => $user->id,
                        'invoice_number' => 'PO-RESTOCK-' . rand(1000, 9999),
                        'date' => $currentDate,
                        'total' => $qty * $ing->cost,
                        'status' => 'received',
                    ]);
                    PurchaseItem::create([
                        'purchase_id' => $p->id,
                        'ingredient_id' => $ing->id,
                        'quantity' => $qty,
                        'cost' => $ing->cost,
                        'total' => $qty * $ing->cost,
                    ]);
                    $ing->refresh();
                    $ing->increment('stock', $qty);
                }
            }
        }
    }
}
