<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ProductMaster;
use App\Models\GeneralMaster\ProductMaster\ProductMasterBundling;
use App\Models\GeneralMaster\ProductMaster\ProductMasterHierarchy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductMasterController extends ServerMasterController
{
    /** Master columns entered in the form, with the value used when left empty. */
    private const MASTER_DEFAULTS = [
        'prm_prd_master_code' => null, 'prm_vendor_code1' => null, 'prm_vendor_code2' => null,
        'prm_prd_short_desc' => null, 'prm_prd_long_desc' => null, 'prm_prd_grade' => '0', 'prm_prd_size' => '0',
        'prm_min_item' => '0', 'prm_prd_collor_code' => null, 'prm_prd_model_code' => null, 'prm_prd_status' => null,
        'prm_prd_tax_code' => null, 'prm_prd_oth_tax_code' => null,
        'prm_prd_um_1' => null, 'prm_prd_um_2' => null, 'prm_prd_um_3' => null, 'prm_prd_um_4' => null, 'prm_prd_um_5' => null,
        'prm_conversion_2' => '1', 'prm_conversion_3' => '1', 'prm_conversion_4' => '1', 'prm_conversion_5' => '1',
        'prm_fillable_um1_flag' => 'N', 'prm_fillable_um2_flag' => 'Y', 'prm_fillable_um3_flag' => 'N',
        'prm_fillable_um4_flag' => 'N', 'prm_fillable_um5_flag' => 'N',
        'prm_unit_weight_gr' => 0, 'prm_unit_volume_cm3' => 0, 'prm_unit_volume_lt' => 0,
        'prm_pack_size' => null, 'prm_pack_type' => null, 'prm_season' => null, 'prm_top' => null,
        'prm_timely_payment' => 'N', 'prm_flag_bundling' => 'N', 'prm_flag_relaunch' => 'N', 'prm_parent_code' => null,
        'prm_report_name1' => null, 'prm_report_name2' => null, 'prm_report_name3' => null,
        'prm_report_name4' => null, 'prm_report_name5' => null,
        'prm_barcode' => '0', 'prm_safety_stock_qty' => '0', 'prm_max_stock_qty' => '0', 'prm_min_stock_qty' => '0',
        'prm_min_rem_sled' => '0', 'prm_period_ind' => null, 'prm_ob_formula' => null, 'prm_ob_round_flag' => 'N',
        'prm_prd_cust_flag' => 'N', 'prm_prd_promo_flag' => 'N', 'prm_batch_flaq' => 'N', 'prm_non_stock_flag' => 'N',
        'prm_prd_active_flag' => 'N',
    ];

    private const HIERARCHY_FIELDS = [
        'prmd1_line', 'prmd1_level2', 'prmd1_level3', 'prmd1_level4', 'prmd1_level5', 'prmd1_level6',
        'prmd1_level7', 'prmd1_level8', 'prmd1_level9', 'prmd1_level10', 'prmd1_level11', 'prmd1_level12',
    ];

    protected string $modelClass = ProductMaster::class;

    protected array $searchable = ['prm_prd_master_code', 'prm_prd_short_desc', 'prm_prd_long_desc'];

    protected array $sortable = ['prm_prd_master_code', 'prm_prd_short_desc', 'prm_prd_line_code', 'prm_prd_active_flag', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $page = parent::index($request)->getData(true);
        $page['data'] = $this->withDetails(collect($page['data']))->all();

        return response()->json($page);
    }

    public function options(Request $request): JsonResponse
    {
        $list = fn (string $table, string $value, string $label) => DB::table($table)->orderBy($value)
            ->get(["{$value} as value", "{$label} as label"]);

        // Each level is listed only once all of its parents are chosen.
        $levels = [];
        $parents = ['line_code' => $request->string('prmd1_line')->toString()];
        foreach (range(2, 12) as $level) {
            $query = DB::table("im_prd_level{$level}")->orderBy("pl{$level}_level{$level}_code");
            foreach ($parents as $column => $value) {
                $query->where("pl{$level}_{$column}", $value);
            }
            $levels["level{$level}"] = in_array('', $parents, true) ? [] : $query->get([
                "pl{$level}_level{$level}_code as value",
                "pl{$level}_desc as label",
            ]);
            $parents["level{$level}_code"] = $request->string("prmd1_level{$level}")->toString();
        }

        return response()->json([
            // Vendors without a second code cannot be referenced by the foreign key.
            'vendors' => DB::table('gm_vendor_master')->whereNotNull('gvm_vendor_code2')->orderBy('gvm_vendor_code1')
                ->get(['gvm_vendor_code1 as value', 'gvm_vendor_name as label', 'gvm_vendor_code2 as code2']),
            'lines' => $list('im_prd_line', 'pl_prd_line_code', 'pl_prd_line_desc'),
            ...$levels,
            'taxes' => $list('gs_tax', 'gt_tax_id', 'gt_tax_desc'),
            'uoms' => $list('im_prd_measure', 'pmc_uom_code', 'pmc_uom_description'),
            'models' => $list('im_prd_model', 'ipm_model_code', 'ipm_model_short_desc'),
            'terms' => $list('gm_term', 'gmt_term_id', 'gmt_description'),
            'packSizes' => $list('im_prd_pack_size', 'ips_size_code', 'ips_size_short_desc'),
            'packTypes' => $list('im_prd_pack_type', 'ipt_type_code', 'ipt_type_short_desc'),
            'seasons' => $list('im_prd_season', 'ipn_season_code', 'ipn_season_short_desc'),
            'products' => $list('im_prd_master', 'prm_prd_master_code', 'prm_prd_short_desc'),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = Validator::make($request->all(), [
            ...$this->productRules($request->all()),
            ...$this->bundlingRules($request->all()),
        ])->validate();

        $record = DB::transaction(fn (): ProductMaster => $this->save(new ProductMaster, $data, $request->user()->id));

        return response()->json(['data' => $record], 201);
    }

    /** The product code is the business key and cannot be changed. */
    public function update(Request $request, string $id): JsonResponse
    {
        $record = ProductMaster::query()->findOrFail($id);
        $input = [...$request->all(), 'prm_prd_master_code' => $record->prm_prd_master_code];
        $data = Validator::make($input, [
            ...$this->productRules($input, $record->id),
            ...$this->bundlingRules($input),
        ])->validate();

        DB::transaction(fn (): ProductMaster => $this->save($record, $data, $request->user()->id));

        return response()->json(['data' => $record->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $record = ProductMaster::query()->findOrFail($id);
        $code = $record->prm_prd_master_code;

        if (ProductMasterBundling::query()->where('prmb_product_code', $code)->exists()) {
            throw ValidationException::withMessages(['prm_prd_master_code' => 'This product is an item of a product bundling.']);
        }

        DB::transaction(function () use ($record, $code): void {
            ProductMasterBundling::query()->where('prmb_prd_bundling_code', $code)->delete();
            ProductMasterHierarchy::query()->where('prmd1_prd_code', $code)->delete();
            $record->delete();
        });

        return response()->json(['message' => 'Record deleted successfully.']);
    }

    /** Upserts by product code. Bundling items are not part of the spreadsheet and are left as they are. */
    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1'], 'rows.*' => ['array']]);

        return DB::transaction(function () use ($request, $payload): JsonResponse {
            foreach ($payload['rows'] as $index => $row) {
                // Spreadsheet cells arrive as numbers; the columns are text.
                $row = array_map(fn (mixed $value): mixed => is_int($value) || is_float($value) ? (string) $value : $value, $row);
                $record = ProductMaster::query()->firstOrNew(['prm_prd_master_code' => $row['prm_prd_master_code'] ?? null]);
                $validator = Validator::make($row, $this->productRules($row, $record->id));
                if ($validator->fails()) {
                    DB::rollBack();

                    return response()->json([
                        'message' => 'Invalid data in row '.($index + 2),
                        'errors' => $validator->errors(),
                    ], 422);
                }

                $this->save($record, $validator->validated(), $request->user()->id);
            }

            return response()->json(['imported' => count($payload['rows'])]);
        });
    }

    public function export(Request $request): JsonResponse
    {
        $rows = ProductMaster::query()->orderBy('prm_prd_master_code')->get()->toArray();
        $columns = [...array_keys(self::MASTER_DEFAULTS), ...self::HIERARCHY_FIELDS];

        return response()->json(['data' => $this->withDetails(collect($rows))
            ->map(fn (array $row): array => array_replace(array_fill_keys($columns, null), array_intersect_key($row, array_flip($columns))))
            ->all()]);
    }

    /** Adds the hierarchy, bundling items, and vendor name to master rows. */
    private function withDetails($rows)
    {
        $codes = $rows->pluck('prm_prd_master_code');
        $hierarchies = ProductMasterHierarchy::query()->whereIn('prmd1_prd_code', $codes)->get()->keyBy('prmd1_prd_code');
        $items = ProductMasterBundling::query()->whereIn('prmb_prd_bundling_code', $codes)->orderBy('prmb_seq')->get()
            ->groupBy('prmb_prd_bundling_code');
        $vendors = DB::table('gm_vendor_master')->whereIn('gvm_vendor_code1', $rows->pluck('prm_vendor_code1'))
            ->pluck('gvm_vendor_name', 'gvm_vendor_code1');

        return $rows->map(fn (array $row): array => [
            ...$row,
            ...($hierarchies->get($row['prm_prd_master_code'])?->only(self::HIERARCHY_FIELDS) ?? []),
            'vendor_name' => $vendors->get($row['prm_vendor_code1']),
            'items' => $items->get($row['prm_prd_master_code'])?->map->only(['prmb_product_code', 'prmb_prd_bundling_qty'])->values()->all() ?? [],
        ]);
    }

    private function save(ProductMaster $record, array $data, int $userId): ProductMaster
    {
        $master = [];
        foreach (self::MASTER_DEFAULTS as $field => $default) {
            $master[$field] = $data[$field] ?? $default;
        }
        $master['prm_prd_line_code'] = $data['prmd1_line'];
        if ($master['prm_flag_relaunch'] !== 'C') {
            $master['prm_parent_code'] = null;
        }
        if (! $record->exists) {
            $master['prm_serial_number_flag'] = 'N';
            $master['prm_med_exist_flag'] = 'N';
        }
        $record->fill([...$master, $record->exists ? 'updated_by' : 'created_by' => $userId])->save();
        $code = $record->prm_prd_master_code;

        $hierarchy = ProductMasterHierarchy::query()->firstOrNew(['prmd1_prd_code' => $code]);
        foreach (self::HIERARCHY_FIELDS as $field) {
            $hierarchy->{$field} = $data[$field] ?? null;
        }
        $hierarchy->prmd1_vendor_code1 = $master['prm_vendor_code1'];
        $hierarchy->prmd1_vendor_code2 = $master['prm_vendor_code2'];
        $hierarchy->{$hierarchy->exists ? 'updated_by' : 'created_by'} = $userId;
        $hierarchy->save();

        // `items` is absent on spreadsheet import, which must not touch existing bundling.
        if (array_key_exists('items', $data) || $master['prm_flag_bundling'] !== 'Y') {
            ProductMasterBundling::query()->where('prmb_prd_bundling_code', $code)->delete();
            foreach ($master['prm_flag_bundling'] === 'Y' ? array_values($data['items']) : [] as $index => $item) {
                ProductMasterBundling::query()->create([
                    ...$item,
                    'prmb_prd_bundling_code' => $code,
                    'prmb_seq' => $index + 1,
                    'created_by' => $userId,
                ]);
            }
        }

        return $record;
    }

    private function productRules(array $data, ?string $ignoreId = null): array
    {
        $value = fn (string $field): ?string => is_scalar($data[$field] ?? null) ? (string) $data[$field] : null;
        $text = fn (int $max): array => ['nullable', 'string', "max:{$max}"];
        $exists = fn (string $table, string $column, int $max): array => [...$text($max), Rule::exists($table, $column)];
        $flag = ['nullable', 'in:Y,N'];
        $amount = ['nullable', 'numeric', 'min:0', 'max:9999999999999999'];

        $rules = [
            'prm_prd_master_code' => ['bail', 'required', 'string', 'max:20', 'regex:/^[A-Za-z0-9_-]+$/',
                Rule::unique('im_prd_master', 'prm_prd_master_code')->ignore($ignoreId)],
            'prm_vendor_code1' => ['bail', 'required', 'string', 'max:7', Rule::exists('gm_vendor_master', 'gvm_vendor_code1')],
            'prm_vendor_code2' => ['bail', 'required', 'string', 'max:7', Rule::exists('gm_vendor_master', 'gvm_vendor_code2')
                ->where('gvm_vendor_code1', $value('prm_vendor_code1'))],
            'prm_prd_short_desc' => ['required', 'string', 'max:50'],
            'prm_prd_long_desc' => ['required', 'string', 'max:100'],
            'prm_prd_grade' => $text(5),
            'prm_prd_size' => [...$text(5), 'regex:/^\d+(\.\d+)?$/'],
            'prm_min_item' => [...$text(3), 'regex:/^\d+$/'],
            'prm_prd_collor_code' => $text(5),
            'prm_prd_model_code' => $exists('im_prd_model', 'ipm_model_code', 5),
            'prm_prd_status' => $text(1),
            'prm_prd_tax_code' => ['required', 'string', 'max:5', Rule::exists('gs_tax', 'gt_tax_id')],
            'prm_prd_oth_tax_code' => $exists('gs_tax', 'gt_tax_id', 5),
            'prm_prd_um_1' => ['required', 'string', 'max:6', Rule::exists('im_prd_measure', 'pmc_uom_code')],
            'prm_unit_weight_gr' => $amount,
            'prm_unit_volume_cm3' => $amount,
            'prm_unit_volume_lt' => $amount,
            'prm_pack_size' => $exists('im_prd_pack_size', 'ips_size_code', 5),
            'prm_pack_type' => $exists('im_prd_pack_type', 'ipt_type_code', 5),
            'prm_season' => $exists('im_prd_season', 'ipn_season_code', 5),
            'prm_top' => $exists('gm_term', 'gmt_term_id', 5),
            'prm_flag_relaunch' => ['nullable', 'in:N,P,C'],
            'prm_parent_code' => ['required_if:prm_flag_relaunch,C', ...$text(20)],
            'prm_barcode' => $text(20),
            'prm_safety_stock_qty' => [...$text(9), 'regex:/^\d+$/'],
            'prm_max_stock_qty' => [...$text(9), 'regex:/^\d+$/'],
            'prm_min_stock_qty' => [...$text(9), 'regex:/^\d+$/'],
            'prm_min_rem_sled' => $text(3),
            'prm_period_ind' => ['nullable', 'in:D,M'],
            'prm_ob_formula' => $text(1),
            'prmd1_line' => ['bail', 'required', 'string', 'max:16', Rule::exists('im_prd_line', 'pl_prd_line_code')],
        ];

        foreach (range(1, 5) as $unit) {
            $rules["prm_fillable_um{$unit}_flag"] = $flag;
        }
        foreach (range(2, 5) as $unit) {
            $rules["prm_prd_um_{$unit}"] = $exists('im_prd_measure', 'pmc_uom_code', 6);
            $rules["prm_conversion_{$unit}"] = ["required_with:prm_prd_um_{$unit}", ...$text($unit < 4 ? 6 : 3), 'regex:/^\d+(\.\d+)?$/'];
        }
        foreach (['prm_timely_payment', 'prm_flag_bundling', 'prm_ob_round_flag', 'prm_prd_cust_flag', 'prm_prd_promo_flag', 'prm_batch_flaq', 'prm_non_stock_flag', 'prm_prd_active_flag'] as $field) {
            $rules[$field] = $flag;
        }
        foreach (range(1, 5) as $number) {
            $rules["prm_report_name{$number}"] = $text(50);
        }

        // A level must belong to the chosen line and parents, so it cannot be set while a parent is empty.
        foreach (range(2, 12) as $level) {
            $rule = Rule::exists("im_prd_level{$level}", "pl{$level}_level{$level}_code")
                ->where("pl{$level}_line_code", $value('prmd1_line'));
            foreach ($level > 2 ? range(2, $level - 1) : [] as $parent) {
                $rule->where("pl{$level}_level{$parent}_code", $value("prmd1_level{$parent}"));
            }
            $rules["prmd1_level{$level}"] = [...$text(16), $rule];
        }

        return $rules;
    }

    private function bundlingRules(array $data): array
    {
        if (($data['prm_flag_bundling'] ?? null) !== 'Y') {
            return [];
        }

        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.prmb_product_code' => ['bail', 'required', 'string', 'distinct', 'different:prm_prd_master_code',
                Rule::exists('im_prd_master', 'prm_prd_master_code')],
            'items.*.prmb_prd_bundling_qty' => ['required', 'numeric', 'gt:0', 'max:9999999999999999'],
        ];
    }
}
