<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\ProductMaster\PriceType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PriceTypeController extends Controller
{
    private const SORTABLE = ['ipc_code', 'ipc_desc', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);
        $query = PriceType::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('ipc_code', 'ilike', "%{$search}%")
                    ->orWhere('ipc_desc', 'ilike', "%{$search}%");
            });
        }
        $sort = in_array($validated['sort'] ?? '', self::SORTABLE, true) ? $validated['sort'] : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        return response()->json(
            $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ipc_code' => ['required', 'string', 'max:20', 'unique:im_price_code,ipc_code'],
            'ipc_desc' => ['nullable', 'string', 'max:30'],
        ]);
        $record = PriceType::create([...$validated, 'created_by' => $request->user()->id]);

        return response()->json(['data' => $record], 201);
    }

    public function update(Request $request, PriceType $priceType): JsonResponse
    {
        $validated = $request->validate([
            'ipc_code' => ['required', 'string', 'max:20', 'unique:im_price_code,ipc_code,'.$priceType->id.',id'],
            'ipc_desc' => ['nullable', 'string', 'max:30'],
        ]);
        $priceType->update([...$validated, 'updated_by' => $request->user()->id]);

        return response()->json(['data' => $priceType->fresh()]);
    }

    public function destroy(PriceType $priceType): JsonResponse
    {
        $priceType->delete();

        return response()->json(['message' => 'Price type deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;
        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, [
                'ipc_code' => ['required', 'string', 'max:20'],
                'ipc_desc' => ['nullable', 'string', 'max:30'],
            ]);
            if ($validator->fails()) {
                return response()->json(['message' => 'Invalid data in row '.($index + 2), 'errors' => $validator->errors()], 422);
            }
            $data = $validator->validated();
            PriceType::updateOrCreate(
                ['ipc_code' => $data['ipc_code']],
                [...$data, 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]
            );
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        $rows = PriceType::query()->orderBy('ipc_code')->get(['ipc_code', 'ipc_desc']);

        return response()->json(['data' => $rows]);
    }
}
