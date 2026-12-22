<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Salesman;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrder\Salesman\SalesmanArea;
use App\Models\GeneralMaster\SalesOrder\Salesman\SalesmanMaster;
use App\Models\GeneralMaster\SalesOrder\Salesman\SalesmanProductLine;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SalesmanMasterController extends Controller
{
    private const MASTER_FIELDS = [
        'gms_region', 'gms_entity', 'gms_branch', 'gms_employee', 'gms_salesman_id',
        'gms_salesman_name', 'gms_salesman_long_name', 'gms_upper_level', 'gms_group',
        'gms_category', 'gms_operation_type', 'gms_txn_date', 'gms_wh_loc1', 'gms_wh_loc2',
        'gms_active_flag', 'gms_sfa', 'gms_pass', 'gms_siklus', 'gms_salesman_area',
        'gms_license_plate', 'gms_license_type', 'gms_license_id', 'gms_license_start',
        'gms_license_end', 'gms_work_time', 'gms_zona_id', 'gms_notif_flag', 'gms_non_route_flag',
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

        $query = SalesmanMaster::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('gms_region', 'ilike', "%{$search}%")
                    ->orWhere('gms_entity', 'ilike', "%{$search}%")
                    ->orWhere('gms_branch', 'ilike', "%{$search}%")
                    ->orWhere('gms_salesman_id', 'ilike', "%{$search}%")
                    ->orWhere('gms_salesman_name', 'ilike', "%{$search}%")
                    ->orWhere('gms_salesman_area', 'ilike', "%{$search}%");
            });
        }

        $sortable = [...self::MASTER_FIELDS, 'created_at'];
        $sort = in_array($validated['sort'] ?? '', $sortable, true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        $paginated = $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1));
        $paginated->getCollection()->transform(function (SalesmanMaster $master): SalesmanMaster {
            $master->setRelation('areas', $master->areas()->get());
            $master->setRelation('productLines', $master->productLines()->get());

            return $master;
        });

        return response()->json($paginated);
    }

    public function options(Request $request): JsonResponse
    {
        $region = $request->string('region')->trim()->toString();
        $entity = $request->string('entity')->trim()->toString();

        $entities = $region !== ''
            ? DB::table('gm_org_entity')->where('ge_region_id', $region)->orderBy('ge_entity_id')->get(['ge_region_id', 'ge_entity_id', 'ge_entity_desc'])
            : collect();

        $branches = $region !== '' && $entity !== ''
            ? DB::table('gm_org_branch')->where('br_region', $region)->where('br_entity', $entity)->orderBy('br_branch_id')->get(['br_region', 'br_entity', 'br_branch_id', 'br_branch_desc'])
            : collect();

        $warehouses = $region !== '' && $entity !== ''
            ? DB::table('im_wh_loc')
                ->where('wh_region', $region)
                ->where('wh_entity', $entity)
                ->when($request->filled('branch'), fn ($query) => $query->where('wh_branch_id', $request->string('branch')->toString()))
                ->orderBy('wh_loc_id1')
                ->orderBy('wh_loc_id2')
                ->get(['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2', 'wh_loc_name'])
            : collect();

        return response()->json([
            'regions' => DB::table('gm_org_region')->orderBy('rg_region_code')->get(['rg_region_code', 'rg_region_desc']),
            'entities' => $entities,
            'branches' => $branches,
            'employees' => DB::table('gm_employee')->orderBy('ge_employee_id')->get(['ge_employee_id', 'ge_employee_name']),
            'groups' => DB::table('gm_spgm_grp')->orderBy('sg_code')->get(['sg_code', 'sg_desc']),
            'categories' => DB::table('gm_spgm_cat')->orderBy('sc_code')->get(['sc_code', 'sc_desc']),
            'operation_types' => DB::table('gm_spgm_opt_type')->orderBy('sopt_code')->get(['sopt_code', 'sopt_desc']),
            'warehouses' => $warehouses,
            'product_lines' => DB::table('im_prd_line')->orderBy('pl_prd_line_code')->get(['pl_prd_line_code', 'pl_prd_line_desc', 'pl_prd_line_short']),
            'areas' => DB::table('gm_cust_area')->orderBy('ac_area_id')->get(['ac_area_id', 'ac_area_desc']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);

        return DB::transaction(function () use ($request, $validated): JsonResponse {
            $master = SalesmanMaster::create([
                ...$validated['master'],
                'created_by' => $request->user()->id,
            ]);

            $this->replaceProductLines($master, $validated['product_lines'], $request->user()->id, false);
            $this->replaceAreas($master, $validated['areas'] ?? [], $request->user()->id);

            return response()->json(['data' => $master->fresh(['productLines', 'areas'])], 201);
        });
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $master = SalesmanMaster::query()->findOrFail($id);
        $validated = $this->validatePayload($request, $master);

        $oldKeys = [
            'salesman_id' => $master->gms_salesman_id,
            'region' => $master->gms_region,
            'entity' => $master->gms_entity,
            'branch' => $master->gms_branch,
        ];

        return DB::transaction(function () use ($request, $master, $validated, $oldKeys): JsonResponse {
            SalesmanArea::query()
                ->where('sa_salesman_id', $oldKeys['salesman_id'])
                ->where('sa_region', $oldKeys['region'])
                ->where('sa_entity', $oldKeys['entity'])
                ->where('sa_branch', $oldKeys['branch'])
                ->delete();

            SalesmanProductLine::query()
                ->where('ssp_salesman_id', $oldKeys['salesman_id'])
                ->where('koderegion', $oldKeys['region'])
                ->where('kodeentity', $oldKeys['entity'])
                ->where('kodebranch', $oldKeys['branch'])
                ->delete();

            $master->update([
                ...$validated['master'],
                'updated_by' => $request->user()->id,
            ]);

            $this->replaceProductLines($master, $validated['product_lines'], $request->user()->id, true);
            $this->replaceAreas($master, $validated['areas'] ?? [], $request->user()->id);

            return response()->json(['data' => $master->fresh(['productLines', 'areas'])]);
        });
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $master = SalesmanMaster::query()->findOrFail($id);

        DB::transaction(function () use ($master): void {
            SalesmanArea::query()
                ->where('sa_salesman_id', $master->gms_salesman_id)
                ->where('sa_region', $master->gms_region)
                ->where('sa_entity', $master->gms_entity)
                ->where('sa_branch', $master->gms_branch)
                ->delete();

            SalesmanProductLine::query()
                ->where('ssp_salesman_id', $master->gms_salesman_id)
                ->where('koderegion', $master->gms_region)
                ->where('kodeentity', $master->gms_entity)
                ->where('kodebranch', $master->gms_branch)
                ->delete();
            $master->delete();
        });

        return response()->json(['message' => 'Salesman master deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;

        foreach ($payload['rows'] as $row) {
            $masterData = collect($row)->only(self::MASTER_FIELDS)->all();
            $requestRow = new Request($masterData);
            $validated = $this->validatePayload($requestRow);

            DB::transaction(function () use ($request, $validated, &$imported): void {
                $master = SalesmanMaster::query()->updateOrCreate([
                    'gms_region' => $validated['master']['gms_region'],
                    'gms_entity' => $validated['master']['gms_entity'],
                    'gms_branch' => $validated['master']['gms_branch'],
                    'gms_salesman_id' => $validated['master']['gms_salesman_id'],
                ], [...$validated['master'], 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]);

                $this->replaceProductLines($master, $validated['product_lines'], $request->user()->id, true);
                $this->replaceAreas($master, $validated['areas'] ?? [], $request->user()->id);
                $imported++;
            });
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(Request $request): JsonResponse
    {
        $rows = SalesmanMaster::query()
            ->orderBy('gms_region')
            ->orderBy('gms_entity')
            ->orderBy('gms_branch')
            ->orderBy('gms_salesman_id')
            ->get(self::MASTER_FIELDS);

        return response()->json(['data' => $rows]);
    }

    private function validatePayload(Request $request, ?SalesmanMaster $master = null): array
    {
        $masterRules = [
            'gms_region' => ['required', 'string', 'max:20', 'exists:gm_org_region,rg_region_code'],
            'gms_entity' => ['required', 'string', 'max:20'],
            'gms_branch' => ['required', 'string', 'max:20'],
            'gms_employee' => ['required', 'string', 'max:20', 'exists:gm_employee,ge_employee_id'],
            'gms_salesman_id' => ['required', 'string', 'max:20'],
            'gms_salesman_name' => ['nullable', 'string', 'max:30'],
            'gms_salesman_long_name' => ['nullable', 'string', 'max:100'],
            'gms_upper_level' => ['nullable', 'string', 'max:20'],
            'gms_group' => ['nullable', 'string', 'max:5', 'exists:gm_spgm_grp,sg_code'],
            'gms_category' => ['nullable', 'string', 'max:5', 'exists:gm_spgm_cat,sc_code'],
            'gms_operation_type' => ['nullable', 'string', 'max:5', 'exists:gm_spgm_opt_type,sopt_code'],
            'gms_txn_date' => ['nullable', 'date'],
            'gms_wh_loc1' => ['nullable', 'string', 'max:20'],
            'gms_wh_loc2' => ['nullable', 'string', 'max:20'],
            'gms_active_flag' => ['nullable', 'in:Y,N'],
            'gms_sfa' => ['nullable', 'in:Y,N'],
            'gms_pass' => ['nullable', 'string', 'max:20'],
            'gms_siklus' => ['nullable', 'integer', 'in:3,4,5'],
            'gms_salesman_area' => ['nullable', 'string', 'max:20'],
            'gms_license_plate' => ['nullable', 'string', 'max:20'],
            'gms_license_type' => ['nullable', 'string', 'max:5'],
            'gms_license_id' => ['nullable', 'string', 'max:20'],
            'gms_license_start' => ['nullable', 'date'],
            'gms_license_end' => ['nullable', 'date'],
            'gms_work_time' => ['nullable', 'integer'],
            'gms_zona_id' => ['nullable', 'string', 'max:20'],
            'gms_notif_flag' => ['nullable', 'in:Y,N'],
            'gms_non_route_flag' => ['nullable', 'in:Y,N'],
        ];

        $validated = $request->validate([
            ...$masterRules,
            'gms_salesman_id' => [
                'required',
                'string',
                'max:20',
                Rule::unique('gm_spgm_master', 'gms_salesman_id')
                    ->where(fn ($query) => $query
                        ->where('gms_region', $request->input('gms_region'))
                        ->where('gms_entity', $request->input('gms_entity'))
                        ->where('gms_branch', $request->input('gms_branch')))
                    ->ignore($master?->id),
            ],
            'product_lines' => ['nullable', 'array'],
            'product_lines.*.ssp_product_line' => ['required', 'string', 'max:16', 'distinct', 'exists:im_prd_line,pl_prd_line_code'],
            'product_lines.*.ssp_spgm_group' => ['nullable', 'string', 'max:5', 'exists:gm_spgm_grp,sg_code'],
            'product_lines.*.ssp_min_value' => ['nullable', 'numeric'],
            'product_lines.*.ssp_user_id' => ['nullable', 'string', 'max:10'],
            'areas' => ['nullable', 'array'],
            'areas.*' => ['required', 'string', 'max:20', 'distinct', 'exists:gm_cust_area,ac_area_id'],
        ]);

        $masterData = collect($validated)->only(self::MASTER_FIELDS)->all();
        $productLines = $validated['product_lines'] ?? [];
        $areas = $validated['areas'] ?? [];

        return ['master' => $masterData, 'product_lines' => $productLines, 'areas' => $areas];
    }

    private function replaceAreas(SalesmanMaster $master, array $areas, int $userId): void
    {
        SalesmanArea::query()
            ->where('sa_salesman_id', $master->gms_salesman_id)
            ->where('sa_region', $master->gms_region)
            ->where('sa_entity', $master->gms_entity)
            ->where('sa_branch', $master->gms_branch)
            ->delete();

        foreach (array_unique(array_filter(array_map('strval', $areas))) as $areaId) {
            SalesmanArea::create([
                'sa_region' => $master->gms_region,
                'sa_entity' => $master->gms_entity,
                'sa_branch' => $master->gms_branch,
                'sa_salesman_id' => $master->gms_salesman_id,
                'sa_area_id' => $areaId,
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);
        }
    }

    private function replaceProductLines(SalesmanMaster $master, array $productLines, int $userId, bool $deleteExisting): void
    {
        if ($deleteExisting) {
            SalesmanProductLine::query()
                ->where('ssp_salesman_id', $master->gms_salesman_id)
                ->where('koderegion', $master->gms_region)
                ->where('kodeentity', $master->gms_entity)
                ->where('kodebranch', $master->gms_branch)
                ->delete();
        }

        foreach (array_values($productLines) as $index => $line) {
            SalesmanProductLine::create([
                'ssp_salesman_id' => $master->gms_salesman_id,
                'ssp_spgm_group' => $line['ssp_spgm_group'] ?? $master->gms_group,
                'ssp_product_line' => $line['ssp_product_line'],
                'ssp_baris_no' => $index,
                'ssp_min_value' => $line['ssp_min_value'] ?? null,
                'ssp_user_id' => $line['ssp_user_id'] ?? null,
                'koderegion' => $master->gms_region,
                'kodeentity' => $master->gms_entity,
                'kodebranch' => $master->gms_branch,
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);
        }
    }
}
