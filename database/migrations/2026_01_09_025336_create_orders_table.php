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
        Schema::create('orders', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $blueprint->foreignId('user_id')->constrained()->cascadeOnDelete();
            $blueprint->string('invoice_number')->unique();
            $blueprint->decimal('subtotal', 10, 2);
            $blueprint->decimal('discount', 10, 2)->default(0);
            $blueprint->decimal('tax', 10, 2)->default(0);
            $blueprint->decimal('total', 10, 2);
            $blueprint->string('payment_method');
            $blueprint->string('status')->default('completed');
            $blueprint->text('notes')->nullable();
            $blueprint->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
