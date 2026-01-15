<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateReservationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|max:255',
            'phone' => 'sometimes|required|string|max:20',
            'reservation_date' => 'sometimes|required|date',
            'reservation_time' => 'sometimes|required',
            'party_size' => 'sometimes|required|integer|min:1|max:50',
            'status' => ['sometimes', 'required', Rule::in(['pending', 'confirmed', 'cancelled', 'completed'])],
            'notes' => 'nullable|string|max:1000',
        ];
    }
}