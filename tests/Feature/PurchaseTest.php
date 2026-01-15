<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('purchase records increases product stock', function () {
    $user = User::factory()->create();
    $supplier = Supplier::create(['name' => 'Coffee Bean Co']);
    $category = Category::create(['name' => 'Coffee']);
    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Arabica Beans',
        'price' => 20.00,
        'cost' => 10.00,
        'stock' => 5,
        'status' => true,
    ]);

    $response = $this->actingAs($user)
        ->withoutMiddleware()
        ->post('/purchases', [
            'supplier_id' => $supplier->id,
            'invoice_number' => 'PUR-123',
            'date' => now()->format('Y-m-d'),
            'total' => 100.00,
            'items' => [
                [
                    'id' => $product->id,
                    'quantity' => 10,
                    'cost' => 10.00,
                    'total' => 100.00,
                ],
            ],
        ]);

    $response->assertStatus(302);
    $this->assertDatabaseHas('purchases', [
        'invoice_number' => 'PUR-123',
    ]);

    $this->assertEquals(15, $product->fresh()->stock);
});
