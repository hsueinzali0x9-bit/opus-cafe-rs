<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Ingredient extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'unit',
        'cost',
        'stock',
        'alert_level',
    ];

    protected function casts(): array
    {
        return [
            'cost' => 'decimal:4',
            'stock' => 'decimal:2',
            'alert_level' => 'decimal:2',
        ];
    }

    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'product_ingredient')
            ->withPivot('amount')
            ->withTimestamps();
    }
}