<?php

namespace App\Http\Controllers;

use App\Models\Ingredient;
use App\Models\Modifier;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ModifierController extends Controller
{
    public function index()
    {
        return Inertia::render('Modifiers/Index', [
            'modifiers' => Modifier::with('ingredient')
                ->when(request('search'), function ($query, $search) {
                    $query->where('name', 'like', "%{$search}%");
                })
                ->paginate(10)
                ->withQueryString(),
            'ingredients' => Ingredient::all(['id', 'name', 'unit']),
            'filters' => request()->only(['search']),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'ingredient_id' => 'nullable|exists:ingredients,id',
            'ingredient_amount' => 'nullable|required_with:ingredient_id|numeric|min:0',
        ]);

        Modifier::create($validated);

        return redirect()->back()->with('success', 'Modifier created successfully.');
    }

    public function update(Request $request, Modifier $modifier)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'ingredient_id' => 'nullable|exists:ingredients,id',
            'ingredient_amount' => 'nullable|required_with:ingredient_id|numeric|min:0',
        ]);

        $modifier->update($validated);

        return redirect()->back()->with('success', 'Modifier updated successfully.');
    }

    public function destroy(Modifier $modifier)
    {
        $modifier->delete();

        return redirect()->back()->with('success', 'Modifier deleted successfully.');
    }
}