<?php

use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;

test('guests are redirected to the login page', function () {
    $this->get(route('reports.index'))->assertRedirect(route('login'));
});

test('authenticated users can visit the reports page', function () {
    $this->actingAs($user = User::factory()->create());

    // Create some sample data to trigger the queries
    $product = Product::factory()->create(['cost' => 10.00]);
    $order = Order::factory()->create(['status' => 'completed', 'total' => 25.00]);
    OrderItem::create([
        'order_id' => $order->id,
        'product_id' => $product->id,
        'quantity' => 2,
        'price' => 12.50,
        'total' => 25.00,
    ]);

    $response = $this->get(route('reports.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Reports/Index')
        ->has('topItems')
        ->has('peakHours')
        ->has('revenueData')
        ->has('financials')
    );
});
