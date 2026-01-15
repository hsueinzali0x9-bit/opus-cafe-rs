<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductFactory extends Factory
{
    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'name' => $this->faker->words(3, true),
            'description' => $this->faker->paragraph(),
            'price' => $this->faker->randomFloat(2, 5, 100),
            'cost' => $this->faker->randomFloat(2, 1, 50),
            'stock' => $this->faker->numberBetween(0, 100),
            'barcode' => $this->faker->unique()->ean13(),
            'status' => true,
        ];
    }
}