<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'customer_id' => Customer::factory(),
            'invoice_number' => $this->faker->unique()->bothify('INV-####'),
            'subtotal' => $this->faker->randomFloat(2, 10, 100),
            'discount' => 0,
            'tax' => $this->faker->randomFloat(2, 1, 10),
            'total' => function (array $attributes) {
                return $attributes['subtotal'] + $attributes['tax'] - $attributes['discount'];
            },
            'payment_method' => $this->faker->randomElement(['cash', 'card']),
            'status' => 'completed',
            'prep_status' => 'pending',
            'notes' => $this->faker->optional()->sentence(),
        ];
    }
}