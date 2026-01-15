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
        Schema::create('products', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->foreignId('category_id')->constrained()->cascadeOnDelete();
            $blueprint->string('name');
            $blueprint->text('description')->nullable();
            $blueprint->decimal('price', 10, 2);
            $blueprint->decimal('cost', 10, 2)->default(0);
            $blueprint->integer('stock')->default(0);
            $blueprint->string('image')->nullable();
            $blueprint->string('barcode')->nullable()->unique();
            $blueprint->boolean('status')->default(true);
            $blueprint->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
