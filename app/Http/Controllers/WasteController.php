<?php

namespace App\Http\Controllers;

use App\Models\Ingredient;
use App\Models\Waste;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WasteController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'ingredient_id' => 'required|exists:ingredients,id',
            'amount' => 'required|numeric|min:0.01',
            'reason' => 'required|string|max:255',
        ]);

        DB::transaction(function () use ($validated) {
            Waste::create([
                'ingredient_id' => $validated['ingredient_id'],
                'amount' => $validated['amount'],
                'reason' => $validated['reason'],
                'user_id' => auth()->id(),
            ]);

            $ingredient = Ingredient::find($validated['ingredient_id']);
            $ingredient->decrement('stock', $validated['amount']);
        });

        return redirect()->route('dashboard')->with('success', 'Waste reported and stock updated.');
    }
}
