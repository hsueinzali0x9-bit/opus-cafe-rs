<?php

namespace App\Http\Controllers;

use App\Models\Ingredient;
use Illuminate\Http\Request;
use Inertia\Inertia;

class IngredientController extends Controller
{
    public function index()
    {
        return Inertia::render('Ingredients/Index', [
            'ingredients' => Ingredient::query()
                ->when(request('search'), function ($query, $search) {
                    $query->where('name', 'like', "%{$search}%");
                })
                ->paginate(10)
                ->withQueryString(),
            'filters' => request()->only(['search']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'unit' => 'required|string|max:50',
            'cost' => 'required|numeric|min:0',
            'stock' => 'required|numeric|min:0',
            'alert_level' => 'required|numeric|min:0',
        ]);

        Ingredient::create($validated);

        return redirect()->back()->with('success', 'Ingredient created successfully.');
    }

    public function update(Request $request, Ingredient $ingredient)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'unit' => 'required|string|max:50',
            'cost' => 'required|numeric|min:0',
            'stock' => 'required|numeric|min:0',
            'alert_level' => 'required|numeric|min:0',
        ]);

        $ingredient->update($validated);

        return redirect()->back()->with('success', 'Ingredient updated successfully.');
    }

    public function destroy(Ingredient $ingredient)
    {
        $ingredient->delete();

        return redirect()->back()->with('success', 'Ingredient deleted successfully.');
    }
}