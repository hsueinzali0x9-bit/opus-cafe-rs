<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('pos checkout creates an order and decrements stock', function () {
    $user = User::factory()->create();
    $category = Category::create(['name' => 'Coffee']);
    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Latte',
        'price' => 5.00,
        'cost' => 2.00,
        'stock' => 10,
        'status' => true,
    ]);

    $response = $this->actingAs($user)
        ->withoutMiddleware()
        ->post('/pos', [
            'subtotal' => 5.00,
            'discount' => 0,
            'tax' => 0.50,
            'total' => 5.50,
            'payment_method' => 'cash',
            'items' => [
                [
                    'id' => $product->id,
                    'quantity' => 2,
                    'price' => 5.00,
                    'total' => 10.00,
                ],
            ],
        ]);

    $response->assertStatus(302);
    $this->assertDatabaseHas('orders', [
        'total' => 5.50,
        'payment_method' => 'cash',
    ]);

    $this->assertEquals(8, $product->fresh()->stock);
});

test('pos checkout handles modifiers correctly', function () {
    $user = User::factory()->create();
    $category = Category::create(['name' => 'Coffee']);
    $product = Product::create([
        'category_id' => $category->id,
        'name' => 'Latte',
        'price' => 5.00,
        'cost' => 2.00,
        'stock' => 10,
        'status' => true,
    ]);
    
    $modifier = \App\Models\Modifier::create([
        'name' => 'Extra Shot',
        'price' => 1.50,
    ]);

    $response = $this->actingAs($user)
        ->withoutMiddleware()
        ->post('/pos', [
            'subtotal' => 6.50,
            'discount' => 0,
            'tax' => 0,
            'total' => 6.50,
            'payment_method' => 'card',
            'items' => [
                [
                    'id' => $product->id,
                    'quantity' => 1,
                    'price' => 5.00,
                    'total' => 6.50,
                    'modifiers' => [$modifier->id]
                ],
            ],
        ]);

    $response->assertStatus(302);
    
    $order = \App\Models\Order::first();
    $this->assertNotNull($order);
    
    $orderItem = $order->orderItems()->first();
    $this->assertNotNull($orderItem);
    
    $this->assertTrue($orderItem->modifiers->contains($modifier));
    $this->assertEquals(1.50, $orderItem->modifiers->first()->pivot->price);
});
