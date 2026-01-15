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
        Schema::create('purchase_items', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->foreignId('purchase_id')->constrained()->cascadeOnDelete();
            $blueprint->foreignId('product_id')->constrained()->cascadeOnDelete();
            $blueprint->integer('quantity');
            $blueprint->decimal('cost', 10, 2);
            $blueprint->decimal('total', 10, 2);
            $blueprint->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('purchase_items');
    }
};
