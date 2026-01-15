<?php

namespace Database\Factories;

use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Ingredient>
 */
class IngredientFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->word,
            'stock' => $this->faker->randomFloat(2, 1, 100),
            'unit' => 'kg',
            'cost' => $this->faker->randomFloat(2, 1, 100),
            'supplier_id' => Supplier::factory(),
        ];
    }
}
