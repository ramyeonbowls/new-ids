<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Vendor;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SalesOrder\Vendor\LeadTimeMaster;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class LeadTimeMasterController extends ServerMasterController
{
    private const KEY_FIELDS = ['ltm_region', 'ltm_entity', 'ltm_branch', 'ltm_vendor_code1', 'ltm_vendor_code2'];

    private const VALUE_RULES = [
        'ltm_leadtime1' => ['required', 'integer', 'min:0', 'max:2147483647'],
        'ltm_leadtime2' => ['required', 'integer', 'min:0', 'max:2147483647'],
        'ltm_exp_pr_doc' => ['required', 'integer', 'min:0', 'max:2147483647'],
    ];

    protected string $modelClass = LeadTimeMaster::class;

    protected array $fields = [...self::KEY_FIELDS, 'ltm_leadtime1', 'ltm_leadtime2', 'ltm_exp_pr_doc'];

    protected array $searchable = self::KEY_FIELDS;

    protected array $sortable = [...self::KEY_FIELDS, 'ltm_leadtime1', 'ltm_leadtime2', 'ltm_exp_pr_doc', 'created_at'];

    protected array $uniqueKey = self::KEY_FIELDS;

    public function index(Request $request): JsonResponse
    {
        $page = parent::index($request)->getData(true);
        $rows = collect($page['data']);

        $vendors = DB::table('gm_vendor_master')
            ->whereIn('gvm_vendor_code1', $rows->pluck('ltm_vendor_code1'))
            ->pluck('gvm_vendor_name', 'gvm_vendor_code1');
        $branches = DB::table('gm_org_branch')
            ->whereIn('br_branch_id', $rows->pluck('ltm_branch'))
            ->get(['br_region', 'br_entity', 'br_branch_id', 'br_branch_desc'])
            ->keyBy(fn (object $branch): string => "{$branch->br_region}|{$branch->br_entity}|{$branch->br_branch_id}");

        $page['data'] = $rows->map(fn (array $row): array => [
            ...$row,
            'branch_desc' => $branches->get("{$row['ltm_region']}|{$row['ltm_entity']}|{$row['ltm_branch']}")?->br_branch_desc,
            'vendor_name' => $vendors->get($row['ltm_vendor_code1']),
        ])->all();

        return response()->json($page);
    }

    public function options(Request $request): JsonResponse
    {
        $region = $request->string('region')->trim()->toString();
        $entity = $request->string('entity')->trim()->toString();

        return response()->json([
            'regions' => DB::table('gm_org_region')->orderBy('rg_region_code')->get(['rg_region_code', 'rg_region_desc']),
            'entities' => $region !== '' ? DB::table('gm_org_entity')->where('ge_region_id', $region)->orderBy('ge_entity_id')->get(['ge_entity_id', 'ge_entity_desc']) : [],
            'branches' => $region !== '' && $entity !== '' ? DB::table('gm_org_branch')->where('br_region', $region)->where('br_entity', $entity)->orderBy('br_branch_id')->get(['br_branch_id', 'br_branch_desc']) : [],
            // Vendors without a second code cannot be referenced by the foreign key.
            'vendors' => DB::table('gm_vendor_master')->whereNotNull('gvm_vendor_code2')->orderBy('gvm_vendor_code1')->get(['gvm_vendor_code1', 'gvm_vendor_code2', 'gvm_vendor_name']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $this->rules = $this->createRules($request->all());

        return parent::store($request);
    }

    /** As in the legacy module, only the values can be edited; the business key is fixed. */
    public function update(Request $request, string $id): JsonResponse
    {
        $this->rules = self::VALUE_RULES;

        return parent::update($request, $id);
    }

    /** Upserts by business key; rules depend on each row, so the parent import cannot be reused. */
    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1'], 'rows.*' => ['array']]);

        return DB::transaction(function () use ($request, $payload): JsonResponse {
            foreach ($payload['rows'] as $index => $row) {
                $validator = Validator::make($row, $this->createRules($row, unique: false));
                if ($validator->fails()) {
                    DB::rollBack();

                    return response()->json([
                        'message' => 'Invalid data in row '.($index + 2),
                        'errors' => $validator->errors(),
                    ], 422);
                }

                $data = $validator->validated();
                $record = LeadTimeMaster::query()->firstOrNew(collect($data)->only(self::KEY_FIELDS)->all());
                $record->fill([...$data, $record->exists ? 'updated_by' : 'created_by' => $request->user()->id])->save();
            }

            return response()->json(['imported' => count($payload['rows'])]);
        });
    }

    private function createRules(array $data, bool $unique = true): array
    {
        $value = fn (string $field): ?string => is_scalar($data[$field] ?? null) ? (string) $data[$field] : null;

        $rules = [
            'ltm_region' => ['bail', 'required', 'string', 'max:20', Rule::exists('gm_org_region', 'rg_region_code')],
            'ltm_entity' => ['bail', 'required', 'string', 'max:20', Rule::exists('gm_org_entity', 'ge_entity_id')
                ->where('ge_region_id', $value('ltm_region'))],
            'ltm_branch' => ['bail', 'required', 'string', 'max:20', Rule::exists('gm_org_branch', 'br_branch_id')
                ->where('br_region', $value('ltm_region'))
                ->where('br_entity', $value('ltm_entity'))],
            'ltm_vendor_code1' => ['bail', 'required', 'string', 'max:7', Rule::exists('gm_vendor_master', 'gvm_vendor_code1')],
            'ltm_vendor_code2' => ['bail', 'required', 'string', 'max:7', Rule::exists('gm_vendor_master', 'gvm_vendor_code2')
                ->where('gvm_vendor_code1', $value('ltm_vendor_code1'))],
            ...self::VALUE_RULES,
        ];

        if ($unique) {
            $duplicate = Rule::unique('gm_leadtime_master', 'ltm_vendor_code2');
            foreach (['ltm_region', 'ltm_entity', 'ltm_branch', 'ltm_vendor_code1'] as $field) {
                $duplicate->where($field, $value($field));
            }
            $rules['ltm_vendor_code2'][] = $duplicate;
        }

        return $rules;
    }
}
