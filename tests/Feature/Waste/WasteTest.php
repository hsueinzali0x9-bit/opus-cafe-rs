<?php

use App\Models\Ingredient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use function Pest\Laravel\actingAs;
use function Pest\Laravel\post;

uses(RefreshDatabase::class);

test('it stores waste and decrements ingredient stock', function () {
    $user = User::factory()->create();
    $ingredient = Ingredient::factory()->create(['stock' => 10]);

    $response = actingAs($user)->post(route('waste.store'), [
        'ingredient_id' => $ingredient->id,
        'amount' => 2,
        'reason' => 'Expired',
    ]);

    $response->assertStatus(302);
    $response->assertRedirect(route('dashboard'));

    $this->assertDatabaseHas('wastes', [
        'ingredient_id' => $ingredient->id,
        'amount' => 2,
        'reason' => 'Expired',
        'user_id' => $user->id,
    ]);

    $this->assertEquals(8, $ingredient->fresh()->stock);
});
