<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Ingredient;
use App\Models\Modifier;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Supplier;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_database_seeder_populates_data_correctly()
    {
        // Run the seeder
        $this->seed(DatabaseSeeder::class);

        // Verify Admin User
        $this->assertDatabaseHas('users', ['email' => 'admin@example.com']);

        // Verify Ingredients
        $this->assertDatabaseHas('ingredients', ['name' => 'Espresso Beans']);
        $this->assertDatabaseHas('ingredients', ['name' => 'Whole Milk']);
        $this->assertDatabaseHas('ingredients', ['name' => 'Oat Milk']);

        // Verify Modifiers
        $this->assertDatabaseHas('modifiers', ['name' => 'Extra Shot']);
        $this->assertDatabaseHas('modifiers', ['name' => 'Oat Milk']);

        // Verify Categories
        $this->assertDatabaseHas('categories', ['name' => 'Espresso Bar']);
        $this->assertDatabaseHas('categories', ['name' => 'Brewed Coffee']);

        // Verify Products
        $espresso = Product::where('name', 'Espresso (Double)')->first();
        $this->assertNotNull($espresso);
        $this->assertEquals(3.00, $espresso->price);
        
        // Verify Product Recipe (Ingredients)
        $this->assertTrue($espresso->ingredients->contains('name', 'Espresso Beans'));
        $this->assertEquals(18, $espresso->ingredients->first()->pivot->amount);

        // Verify Latte Recipe
        $latte = Product::where('name', 'Caffè Latte')->first();
        $this->assertNotNull($latte);
        $this->assertTrue($latte->ingredients->contains('name', 'Whole Milk'));
        
        // Verify Suppliers
        $this->assertDatabaseHas('suppliers', ['name' => 'Artisan Roasters Co.']);

        // Verify Settings
        $this->assertDatabaseHas('settings', ['key' => 'store_name', 'value' => 'Opus Café & Roastery']);
        $this->assertDatabaseHas('settings', ['key' => 'tax_rate', 'value' => '8.50']);
    }
}