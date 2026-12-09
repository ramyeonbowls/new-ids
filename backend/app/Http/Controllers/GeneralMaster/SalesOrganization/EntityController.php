<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrganization;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrganization\Entity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class EntityController extends Controller
{
    private const FILLABLE = [
        'ge_region_id', 'ge_entity_id', 'ge_entity_desc', 'ge_address_1', 'ge_address_2', 'ge_address_3',
        'ge_city', 'ge_postal_code', 'ge_phone', 'ge_fax', 'ge_email', 'ge_ptc1', 'ge_title1', 'ge_ptc2',
        'ge_title2', 'ge_npwp', 'ge_user_defined1', 'ge_user_defined2', 'ge_user_defined3', 'ge_user_defined4',
        'ge_no_pengukuhan', 'ge_tgl_pengukuhan', 'ge_tax_invoice_no', 'ge_remark', 'ge_branch_flag',
        'ge_division_flag', 'ge_department_flag', 'ge_filler_flag', 'ge_entity_default', 'ge_analisys_flag',
        'ge_presdir', 'ge_manager_name', 'ge_pin', 'ge_lat', 'ge_lng',
    ];

    private const RULES = [
        'ge_region_id' => ['required', 'string', 'max:20'],
        'ge_entity_id' => ['required', 'string', 'max:20'],
        'ge_entity_desc' => ['nullable', 'string', 'max:30'],
        'ge_address_1' => ['nullable', 'string', 'max:50'],
        'ge_address_2' => ['nullable', 'string', 'max:50'],
        'ge_address_3' => ['nullable', 'string', 'max:50'],
        'ge_city' => ['nullable', 'string', 'max:50'],
        'ge_postal_code' => ['nullable', 'string', 'max:5'],
        'ge_phone' => ['nullable', 'string', 'max:10'],
        'ge_fax' => ['nullable', 'string', 'max:10'],
        'ge_email' => ['nullable', 'email', 'max:30'],
        'ge_ptc1' => ['nullable', 'string', 'max:50'],
        'ge_title1' => ['nullable', 'string', 'max:50'],
        'ge_ptc2' => ['nullable', 'string', 'max:50'],
        'ge_title2' => ['nullable', 'string', 'max:50'],
        'ge_npwp' => ['nullable', 'string', 'max:20'],
        'ge_user_defined1' => ['nullable', 'string', 'max:50'],
        'ge_user_defined2' => ['nullable', 'string', 'max:50'],
        'ge_user_defined3' => ['nullable', 'string', 'max:50'],
        'ge_user_defined4' => ['nullable', 'string', 'max:50'],
        'ge_no_pengukuhan' => ['nullable', 'string', 'max:20'],
        'ge_tgl_pengukuhan' => ['nullable', 'date'],
        'ge_tax_invoice_no' => ['nullable', 'string', 'max:10'],
        'ge_remark' => ['nullable', 'string', 'max:255'],
        'ge_branch_flag' => ['nullable', 'string', 'size:1'],
        'ge_division_flag' => ['nullable', 'string', 'size:1'],
        'ge_department_flag' => ['nullable', 'string', 'size:1'],
        'ge_filler_flag' => ['nullable', 'string', 'size:1'],
        'ge_entity_default' => ['nullable', 'string', 'size:1'],
        'ge_analisys_flag' => ['nullable', 'string', 'size:1'],
        'ge_presdir' => ['nullable', 'string', 'max:30'],
        'ge_manager_name' => ['nullable', 'string', 'max:30'],
        'ge_pin' => ['nullable', 'string', 'max:25'],
        'ge_lat' => ['nullable', 'string', 'max:24'],
        'ge_lng' => ['nullable', 'string', 'max:25'],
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
        $query = Entity::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('ge_region_id', 'ilike', "%{$search}%")
                    ->orWhere('ge_entity_id', 'ilike', "%{$search}%")
                    ->orWhere('ge_entity_desc', 'ilike', "%{$search}%");
            });
        }
        $sort = in_array($validated['sort'] ?? '', [...self::FILLABLE, 'created_at'], true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        return response()->json(
            $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(self::RULES);
        $entity = Entity::create([...$validated, 'created_by' => $request->user()->id]);

        return response()->json(['data' => $entity], 201);
    }

    public function update(Request $request, Entity $entity): JsonResponse
    {
        $validated = $request->validate(self::RULES);
        $entity->update([...$validated, 'updated_by' => $request->user()->id]);

        return response()->json(['data' => $entity->fresh()]);
    }

    public function destroy(Entity $entity): JsonResponse
    {
        $entity->delete();

        return response()->json(['message' => 'Entity deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;

        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, self::RULES);
            if ($validator->fails()) {
                return response()->json([
                    'message' => "Invalid data in row ".($index + 2),
                    'errors' => $validator->errors(),
                ], 422);
            }
            $data = $validator->validated();
            Entity::updateOrCreate(
                ['ge_region_id' => $data['ge_region_id'], 'ge_entity_id' => $data['ge_entity_id']],
                [...$data, 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]
            );
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        return response()->json(['data' => Entity::query()->orderBy('ge_region_id')->orderBy('ge_entity_id')->get(self::FILLABLE)]);
    }
}
