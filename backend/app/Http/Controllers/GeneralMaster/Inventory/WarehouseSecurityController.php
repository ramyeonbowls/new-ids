<?php

namespace App\Http\Controllers\GeneralMaster\Inventory;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\Inventory\WarehouseSecurity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class WarehouseSecurityController extends Controller
{
    public function users(): JsonResponse
    {
        $users = DB::table('users')->select('id', 'name', 'email')->orderBy('name')->limit(500)->get();

        return response()->json(['data' => $users]);
    }

    public function warehouses(): JsonResponse
    {
        $rows = DB::table('im_wh_loc')
            ->select('wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2', 'wh_loc_name')
            ->orderBy('wh_loc_id1')
            ->limit(500)
            ->get();

        return response()->json(['data' => $rows]);
    }

    public function index(Request $request): JsonResponse
    {
        $query = WarehouseSecurity::query()->with([]);
        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('ws_loc_id1', 'ilike', "%{$search}%")
                    ->orWhere('ws_loc_id2', 'ilike', "%{$search}%")
                    ->orWhere('ws_loc_branch', 'ilike', "%{$search}%");
            });
        }
        $sort = $request->input('sort');
        $sortable = ['ws_user_id', 'ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2', 'created_at'];
        $query->orderBy(in_array($sort, $sortable, true) ? $sort : 'created_at', $request->input('direction') === 'asc' ? 'asc' : 'desc');
        $pageSize = min(max((int) $request->input('per_page', 10), 1), 100);

        return response()->json($query->paginate($pageSize));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->storeRules());
        $this->assertUniqueWarehouses($validated['warehouses']);
        $records = [];

        DB::transaction(function () use (&$records, $validated, $request): void {
            foreach ($validated['warehouses'] as $warehouse) {
                $records[] = WarehouseSecurity::updateOrCreate([
                    'ws_user_id' => $validated['ws_user_id'],
                    'ws_loc_region' => $warehouse['ws_loc_region'],
                    'ws_loc_entity' => $warehouse['ws_loc_entity'],
                    'ws_loc_branch' => $warehouse['ws_loc_branch'],
                    'ws_loc_id1' => $warehouse['ws_loc_id1'],
                    'ws_loc_id2' => $warehouse['ws_loc_id2'],
                ], [
                    ...$warehouse,
                    'ws_user_id' => $validated['ws_user_id'],
                    'created_by' => $request->user()->id,
                    'updated_by' => $request->user()->id,
                ]);
            }
        });

        return response()->json(['data' => $records], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $record = WarehouseSecurity::query()->findOrFail($id);
        $validated = $request->validate($this->storeRules());
        $this->assertUniqueWarehouses($validated['warehouses']);

        DB::transaction(function () use ($record, $validated, $request): void {
            foreach ($validated['warehouses'] as $warehouse) {
                WarehouseSecurity::updateOrCreate([
                    'ws_user_id' => $validated['ws_user_id'],
                    'ws_loc_region' => $warehouse['ws_loc_region'],
                    'ws_loc_entity' => $warehouse['ws_loc_entity'],
                    'ws_loc_branch' => $warehouse['ws_loc_branch'],
                    'ws_loc_id1' => $warehouse['ws_loc_id1'],
                    'ws_loc_id2' => $warehouse['ws_loc_id2'],
                ], [
                    ...$warehouse,
                    'ws_user_id' => $validated['ws_user_id'],
                    'created_by' => $request->user()->id,
                    'updated_by' => $request->user()->id,
                ]);
            }

            $record->delete();
        });

        return response()->json(['data' => $record->fresh()], 200);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        WarehouseSecurity::query()->findOrFail($id)->delete();

        return response()->json(['message' => 'Record deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;
        foreach ($payload['rows'] as $index => $row) {
            $warehouse = [
                'ws_loc_region' => $row['ws_loc_region'] ?? '',
                'ws_loc_entity' => $row['ws_loc_entity'] ?? '',
                'ws_loc_branch' => $row['ws_loc_branch'] ?? '',
                'ws_loc_id1' => $row['ws_loc_id1'] ?? '',
                'ws_loc_id2' => $row['ws_loc_id2'] ?? '',
                'ws_input_txn_allow' => $row['ws_input_txn_allow'] ?? 'N',
                'ws_transfer_txn_allow' => $row['ws_transfer_txn_allow'] ?? 'N',
                'ws_initial_physical' => $row['ws_initial_physical'] ?? 'Y',
                'ws_release_physical' => $row['ws_release_physical'] ?? 'N',
                'ws_shipment_entry' => $row['ws_shipment_entry'] ?? 'N',
                'ws_receipt_entry' => $row['ws_receipt_entry'] ?? 'N',
            ];
            if (! ($row['ws_user_id'] ?? null)) {
                return response()->json(['message' => 'Invalid data in row '.($index + 2), 'errors' => ['ws_user_id' => ['The ws user id field is required.']]], 422);
            }
            WarehouseSecurity::updateOrCreate([
                'ws_user_id' => $row['ws_user_id'],
                ...array_combine(['ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2'], array_values(array_intersect_key($warehouse, array_flip(['ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2'])))),
            ], [...$warehouse, 'ws_user_id' => $row['ws_user_id'], 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]);
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        $rows = WarehouseSecurity::query()->orderBy('ws_loc_id1')->get([
            'ws_user_id', 'ws_loc_region', 'ws_loc_entity', 'ws_loc_branch', 'ws_loc_id1', 'ws_loc_id2',
            'ws_input_txn_allow', 'ws_transfer_txn_allow', 'ws_initial_physical', 'ws_release_physical',
            'ws_shipment_entry', 'ws_receipt_entry',
        ]);

        return response()->json(['data' => $rows]);
    }

    private function assertUniqueWarehouses(array $warehouses): void
    {
        $keys = array_map(
            fn (array $warehouse): string => implode('|', [
                $warehouse['ws_loc_region'],
                $warehouse['ws_loc_entity'],
                $warehouse['ws_loc_branch'],
                $warehouse['ws_loc_id1'],
                $warehouse['ws_loc_id2'],
            ]),
            $warehouses,
        );

        if (count($keys) !== count(array_unique($keys))) {
            throw ValidationException::withMessages([
                'warehouses' => ['Each warehouse can only be selected once.'],
            ]);
        }
    }

    private function storeRules(): array
    {
        return [
            'ws_user_id' => ['required', 'integer', 'exists:users,id'],
            'warehouses' => ['required', 'array', 'min:1'],
            'warehouses.*.ws_loc_region' => ['required', 'string', 'max:20'],
            'warehouses.*.ws_loc_entity' => ['required', 'string', 'max:20'],
            'warehouses.*.ws_loc_branch' => ['required', 'string', 'max:20'],
            'warehouses.*.ws_loc_id1' => ['required', 'string', 'max:20'],
            'warehouses.*.ws_loc_id2' => ['required', 'string', 'max:20'],
            'warehouses.*.ws_input_txn_allow' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'warehouses.*.ws_transfer_txn_allow' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'warehouses.*.ws_initial_physical' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'warehouses.*.ws_release_physical' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'warehouses.*.ws_shipment_entry' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'warehouses.*.ws_receipt_entry' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        ];
    }
}
