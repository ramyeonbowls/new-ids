<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrganization;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrganization\Region;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class RegionController extends Controller
{
    private const SORTABLE = [
        'rg_region_code',
        'rg_region_desc',
        'rg_region_short',
        'rg_pin',
        'created_at',
    ];

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);

        $query = Region::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('rg_region_code', 'ilike', "%{$search}%")
                    ->orWhere('rg_region_desc', 'ilike', "%{$search}%")
                    ->orWhere('rg_region_short', 'ilike', "%{$search}%");
            });
        }

        $sort = in_array($validated['sort'] ?? '', self::SORTABLE, true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        return response()->json(
            $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'rg_region_code' => ['required', 'string', 'max:20', 'unique:gm_org_region,rg_region_code'],
            'rg_region_desc' => ['nullable', 'string', 'max:30'],
            'rg_region_short' => ['nullable', 'string', 'max:50'],
            'rg_pin' => ['nullable', 'string', 'max:25'],
        ]);

        $region = Region::create([...$validated, 'created_by' => $request->user()->id]);

        return response()->json(['data' => $region], 201);
    }

    public function update(Request $request, Region $region): JsonResponse
    {
        $validated = $request->validate([
            'rg_region_code' => ['required', 'string', 'max:20', 'unique:gm_org_region,rg_region_code,'.$region->id.',id'],
            'rg_region_desc' => ['nullable', 'string', 'max:30'],
            'rg_region_short' => ['nullable', 'string', 'max:50'],
            'rg_pin' => ['nullable', 'string', 'max:25'],
        ]);

        $region->update([...$validated, 'updated_by' => $request->user()->id]);

        return response()->json(['data' => $region->fresh()]);
    }

    public function destroy(Region $region): JsonResponse
    {
        $region->delete();

        return response()->json(['message' => 'Region deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;

        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, [
                'rg_region_code' => ['required', 'string', 'max:20'],
                'rg_region_desc' => ['nullable', 'string', 'max:30'],
                'rg_region_short' => ['nullable', 'string', 'max:50'],
                'rg_pin' => ['nullable', 'string', 'max:25'],
            ]);
            if ($validator->fails()) {
                return response()->json([
                    'message' => "Invalid data in row ".($index + 2),
                    'errors' => $validator->errors(),
                ], 422);
            }

            $data = $validator->validated();
            Region::updateOrCreate(
                ['rg_region_code' => $data['rg_region_code']],
                [...$data, 'updated_by' => $request->user()->id, 'created_by' => $request->user()->id]
            );
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        $rows = Region::query()
            ->orderBy('rg_region_code')
            ->get(['rg_region_code', 'rg_region_desc', 'rg_region_short', 'rg_pin']);

        return response()->json(['data' => $rows]);
    }
}
