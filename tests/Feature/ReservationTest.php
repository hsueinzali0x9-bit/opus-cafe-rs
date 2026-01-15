<?php

use App\Models\Reservation;
use App\Models\User;
use Carbon\Carbon;

test('guest can view reservation create page', function () {
    $this->get(route('reservations.create'))
        ->assertOk();
});

test('guest can store a reservation', function () {
    $data = [
        'name' => 'John Doe',
        'email' => 'john@example.com',
        'phone' => '1234567890',
        'reservation_date' => Carbon::tomorrow()->format('Y-m-d'),
        'reservation_time' => '18:00',
        'party_size' => 4,
        'notes' => 'Near window please',
    ];

    $this->withoutMiddleware()
        ->post(route('reservations.store'), $data)
        ->assertRedirect(route('home'));

    $this->assertDatabaseHas('reservations', [
        'name' => 'John Doe',
        'email' => 'john@example.com',
        'party_size' => 4,
    ]);
});

test('unauthenticated user cannot view reservations list', function () {
    $this->get(route('reservations.index'))
        ->assertRedirect(route('login'));
});

test('authenticated user can view reservations list', function () {
    $user = User::factory()->create();
    Reservation::factory()->count(3)->create();

    $this->actingAs($user)
        ->get(route('reservations.index'))
        ->assertOk();
});

test('authenticated user can update reservation status', function () {
    $user = User::factory()->create();
    $reservation = Reservation::factory()->create(['status' => 'pending']);

    $this->actingAs($user)
        ->withoutMiddleware()
        ->put(route('reservations.update', $reservation->id), [
            'status' => 'confirmed',
        ])
        ->assertRedirect();

    $this->assertEquals('confirmed', $reservation->fresh()->status);
});

test('authenticated user can delete reservation', function () {
    $user = User::factory()->create();
    $reservation = Reservation::factory()->create();

    $this->actingAs($user)
        ->withoutMiddleware()
        ->delete(route('reservations.destroy', $reservation->id))
        ->assertRedirect();

    $this->assertDatabaseMissing('reservations', ['id' => $reservation->id]);
});
