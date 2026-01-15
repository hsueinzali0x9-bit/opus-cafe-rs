<?php

use App\Models\Order;
use App\Models\User;

test('kds page can be rendered', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('kds.index'));

    $response->assertStatus(200);
});

test('kds lists active orders', function () {
    $user = User::factory()->create();
    
    // Create orders with different statuses
    Order::factory()->create(['prep_status' => 'pending', 'user_id' => $user->id]);
    Order::factory()->create(['prep_status' => 'in_progress', 'user_id' => $user->id]);
    Order::factory()->create(['prep_status' => 'ready', 'user_id' => $user->id]);
    Order::factory()->create(['prep_status' => 'completed', 'user_id' => $user->id]);

    $response = $this->actingAs($user)->get(route('kds.index'));

    $orders = $response->inertiaProps('orders');

    expect($orders)->toHaveCount(3); // pending, in_progress, ready
});

test('can update order status', function () {
    $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    $user = User::factory()->create();
    $order = Order::factory()->create(['prep_status' => 'pending', 'user_id' => $user->id]);

    $response = $this->actingAs($user)->patch(route('kds.update-status', $order), [
        'status' => 'in_progress',
    ]);

    $response->assertRedirect();
    expect($order->refresh()->prep_status)->toBe('in_progress');
});

test('completed orders are removed from the list', function () {
    $this->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class);
    $user = User::factory()->create();
    $order = Order::factory()->create(['prep_status' => 'ready', 'user_id' => $user->id]);

    // Mark as completed
    $this->actingAs($user)->patch(route('kds.update-status', $order), [
        'status' => 'completed',
    ]);

    expect($order->refresh()->prep_status)->toBe('completed');

    // Check list
    $response = $this->actingAs($user)->get(route('kds.index'));
    $orders = collect($response->inertiaProps('orders'));

    expect($orders->where('id', $order->id))->toBeEmpty();
});