<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->foreignId('order_id')->constrained()->cascadeOnDelete();
            $blueprint->foreignId('product_id')->constrained()->cascadeOnDelete();
            $blueprint->integer('quantity');
            $blueprint->decimal('price', 10, 2);
            $blueprint->decimal('discount', 10, 2)->default(0);
            $blueprint->decimal('total', 10, 2);
            $blueprint->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
