<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerMaster;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerRoute;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Exists;
use Illuminate\Validation\ValidationException;

class CustomerMasterController extends Controller
{
    private const EXPORT_FIELDS = [
        'cm_cust_code1', 'cm_region', 'cm_entity', 'cm_branch', 'cm_cust_name', 'cm_cust_short_name',
        'cm_cust_type', 'cm_cust_group', 'cm_cust_top_id', 'cm_cust_currency', 'cm_cust_active_flag',
        'cm_ship_address1', 'cm_ship_city', 'cm_ship_phone',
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

        $query = CustomerMaster::query()->with('routes');
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                foreach (['cm_cust_code1', 'cm_cust_name', 'cm_cust_short_name', 'cm_region', 'cm_entity', 'cm_branch'] as $column) {
                    $builder->orWhereLike($column, "%{$search}%");
                }
            });
        }

        $sort = in_array($validated['sort'] ?? '', [...self::EXPORT_FIELDS, 'created_at'], true) ? $validated['sort'] : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        return response()->json($query->paginate((int) ($validated['per_page'] ?? 10)));
    }

    public function options(): JsonResponse
    {
        $list = fn (string $table, array $columns) => DB::table($table)->orderBy($columns[0])->get($columns);

        return response()->json([
            'regions' => $list('gm_org_region', ['rg_region_code', 'rg_region_desc']),
            'entities' => $list('gm_org_entity', ['ge_entity_id', 'ge_entity_desc', 'ge_region_id']),
            'branches' => $list('gm_org_branch', ['br_branch_id', 'br_branch_desc', 'br_region', 'br_entity']),
            'areas' => $list('gm_cust_area', ['ac_area_id', 'ac_area_desc']),
            'wilayahs' => $list('gm_cust_wilayah', ['wc_wilayah_id', 'wc_wilayah_desc', 'wc_area_id']),
            'rayons' => $list('gm_cust_rayon', ['rc_rayon_id', 'rc_rayon_desc', 'rc_area_id', 'rc_wilayah_id']),
            'groups' => $list('gm_cust_group', ['cg_cust_group', 'cg_cust_group_desc']),
            'types' => $list('gm_cust_type', ['ct_cust_type', 'ct_cust_desc']),
            'types2' => $list('gm_cust_type_level2', ['ct2_cust_type_2', 'ct2_cust_desc', 'ct2_cust_type_1']),
            'types3' => $list('gm_cust_type_level3', ['ct3_cust_type_3', 'ct3_cust_desc', 'ct3_cust_type_1', 'ct3_cust_type_2']),
            'types4' => $list('gm_cust_type_level4', ['ct4_cust_type_4', 'ct4_cust_desc', 'ct4_cust_type_1', 'ct4_cust_type_2', 'ct4_cust_type_3']),
            'types5' => $list('gm_cust_type_level5', ['ct5_cust_type_5', 'ct5_cust_desc', 'ct5_cust_type_1', 'ct5_cust_type_2', 'ct5_cust_type_3', 'ct5_cust_type_4']),
            'counter_types' => $list('gm_cust_counter_type', ['cct_cust_counter_type', 'cct_cust_counter_type_desc']),
            'classes' => $list('gm_cust_class', ['cc_cust_class_code', 'cc_cust_class_desc']),
            'categories' => $list('gm_cust_cat', ['ctg_cust_type', 'ctg_cust_desc']),
            'zones' => $list('gm_zone_master', ['zm_zone_id', 'zm_zone_desc', 'zm_region', 'zm_entity', 'zm_branch']),
            'warehouses' => $list('im_wh_loc', ['wh_loc_id1', 'wh_loc_name', 'wh_loc_id2', 'wh_region', 'wh_entity', 'wh_branch_id']),
            'terms' => $list('gm_term', ['gmt_term_id', 'gmt_description']),
            'locations' => $list('gm_cust_location', ['cl_cust_location', 'cl_cust_location_desc']),
            'industries' => $list('gm_cust_industry', ['ci_cust_industry', 'ci_cust_industry_desc']),
            'markets' => $list('gm_cust_market', ['psr_pasar_id', 'psr_long_desc']),
            'titles' => $list('gm_cust_title', ['ct_cust_title_code', 'ct_cust_title']),
            'salesmen' => $list('gm_spgm_master', ['gms_salesman_id', 'gms_salesman_name', 'gms_region', 'gms_entity', 'gms_branch']),
            'currencies' => $list('gm_currency', ['cc_currency_code', 'cc_currency_desc']),
            'price_codes' => $list('im_price_code', ['ipc_code', 'ipc_desc']),
            'taxes' => $list('gs_tax', ['gt_tax_id', 'gt_tax_desc']),
            'tax_types' => $list('gm_tipe_pajak', ['gmp_kode', 'gmp_desc']),
            'expeditions' => $list('gm_expedisi_master', ['em_expedisi_code', 'em_expedisi_name']),
            'customers' => $list('gm_cust_master', ['cm_cust_code1', 'cm_cust_name']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->save($request->all(), $request->user()->id)], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $customer = CustomerMaster::query()->findOrFail($id);

        return response()->json(['data' => $this->save($request->all(), $request->user()->id, $customer)]);
    }

    public function destroy(string $id): JsonResponse
    {
        $customer = CustomerMaster::query()->findOrFail($id);
        $code = $customer->cm_cust_code1;
        $isReferenced = CustomerMaster::query()
            ->whereKeyNot($customer->id)
            ->where(fn ($query) => $query
                ->where('cm_bill_to_code1', $code)
                ->orWhere('cm_ship_to_code1', $code)
                ->orWhere('cm_cust_ho1', $code))
            ->exists();

        if ($isReferenced) {
            throw ValidationException::withMessages(['id' => 'Customer is used as Bill To, Ship To, or HO by another customer.']);
        }

        DB::transaction(function () use ($customer): void {
            $customer->routes()->delete();
            $customer->delete();
        });

        return response()->json(['message' => 'Customer deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1'], 'rows.*' => ['array']]);

        DB::transaction(function () use ($request, $payload): void {
            foreach ($payload['rows'] as $row) {
                $row = array_map(fn ($value) => is_int($value) || is_float($value) ? (string) $value : $value, $row);
                $customer = filled($row['cm_cust_code1'] ?? null)
                    ? CustomerMaster::query()->where('cm_cust_code1', $row['cm_cust_code1'])->first()
                    : null;

                $this->save([...($customer?->toArray() ?? []), ...$row], $request->user()->id, $customer);
            }
        });

        return response()->json(['imported' => count($payload['rows'])]);
    }

    public function export(): JsonResponse
    {
        return response()->json(['data' => CustomerMaster::query()->orderBy('cm_cust_code1')->get(self::EXPORT_FIELDS)]);
    }

    /**
     * @param  array<string, mixed>  $input
     */
    private function save(array $input, int $userId, ?CustomerMaster $customer = null): CustomerMaster
    {
        // The route list is only replaced when it is sent.
        if (! array_key_exists('routes', $input)) {
            unset($input['routes']);
        }

        $data = validator($input, $this->rules($input, $customer))->validate();
        $routes = $data['routes'] ?? null;
        unset($data['routes']);

        return DB::transaction(function () use ($data, $routes, $userId, $customer): CustomerMaster {
            $code = $customer?->cm_cust_code1 ?? ($data['cm_cust_code1'] ?? null) ?: $this->nextCode();
            $data = $this->normalize($data, $code, $customer);

            if ($customer) {
                // Routes follow the customer's organisation, so the old rows are moved before saving.
                $routes ??= $customer->routes()->get()->toArray();
                $customer->routes()->delete();
                $customer->update([...$data, 'updated_by' => $userId]);
            } else {
                $customer = CustomerMaster::create([...$data, 'created_by' => $userId]);
            }

            foreach (array_values($routes ?? []) as $index => $route) {
                CustomerRoute::create([
                    'koderegion' => $customer->cm_region,
                    'kodeentity' => $customer->cm_entity,
                    'kodecabang' => $customer->cm_branch,
                    'custno' => $code,
                    'slsno' => $route['slsno'],
                    'norute' => (string) ($index + 1),
                    ...collect(CustomerRoute::DAYS)->mapWithKeys(fn (string $day) => [$day => $route[$day] ?? 'N'])->all(),
                    ...collect(CustomerRoute::WEEKS)->mapWithKeys(fn (string $week) => [$week => $route[$week] ?? 'T'])->all(),
                    'created_by' => $userId,
                    'updated_by' => $userId,
                ]);
            }

            return $customer->refresh()->load('routes');
        });
    }

    private function nextCode(): string
    {
        $last = CustomerMaster::query()
            ->whereLike('cm_cust_code1', 'C_______')
            ->lockForUpdate()
            ->orderByDesc('cm_cust_code1')
            ->value('cm_cust_code1');

        return 'C'.str_pad((string) ((int) substr((string) $last, 1) + 1), 7, '0', STR_PAD_LEFT);
    }

    /**
     * Business rules carried over from the legacy csm_save module.
     *
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalize(array $data, string $code, ?CustomerMaster $customer): array
    {
        $data['cm_cust_code1'] = $code;
        $data['cm_cust_code2'] = $customer?->cm_cust_code2 ?? '00';
        $data['cm_cust_currency'] ??= 'IDR';

        // Columns with a database default must not be overwritten with null.
        foreach ([
            'cm_cust_active_flag' => 'Y', 'cm_cust_sts' => 'REG', 'cm_flag_ho' => 'N', 'cm_blacklist_flag' => 'N',
            'cm_pp_flag' => 'N', 'cm_downpayment_use' => 'Y', 'cm_flg_additional_disc' => 'N',
            'cm_collected_receipt' => '1', 'cm_days_collected' => 1,
        ] as $column => $default) {
            if (array_key_exists($column, $data) || ! $customer) {
                $data[$column] ??= $default;
            }
        }

        if (! $customer) {
            $data['cm_cust_open_date'] ??= now()->toDateString();
            $data['cm_cust_register_date'] ??= now()->toDateString();
        }

        if (($data['cm_cust_with_wh_flag'] ?? null) === 'N') {
            $data['cm_cust_with_wh_code1'] = $data['cm_cust_with_wh_code2'] = null;
        }
        if (($data['cm_flg_pkp'] ?? '') !== 'Y' && array_key_exists('cm_flg_pkp', $data)) {
            $data['cm_no_pkp'] = $data['cm_tgl_pkp'] = null;
        }

        // Ship/Bill: 0 = bill to another customer, 1 = ship to another customer, 2 = both to itself.
        $mode = $data['cm_cust_ship_and_bill_flag'] ?? null;
        if ($mode !== null) {
            if ($mode !== '0') {
                $data['cm_bill_to_code1'] = $code;
            }
            if ($mode !== '1') {
                $data['cm_ship_to_code1'] = $code;
            }
        }

        foreach (['cm_bill_to_code1' => 'cm_bill_to_code2', 'cm_ship_to_code1' => 'cm_ship_to_code2', 'cm_cust_ho1' => 'cm_cust_ho2'] as $first => $second) {
            if (array_key_exists($first, $data)) {
                $data[$second] = match ($data[$first]) {
                    null => null,
                    $code => $data['cm_cust_code2'],
                    default => CustomerMaster::query()->where('cm_cust_code1', $data[$first])->value('cm_cust_code2'),
                };
            }
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $input
     * @return array<string, mixed>
     */
    private function rules(array $input, ?CustomerMaster $customer): array
    {
        $value = fn (string $key): mixed => $input[$key] ?? null;
        $text = fn (int $max): array => ['nullable', 'string', "max:{$max}"];
        $flag = ['nullable', 'in:Y,N'];
        $date = ['nullable', 'date'];
        $amount = ['nullable', 'numeric', 'min:0', 'max:9999999999999999'];
        $number = ['nullable', 'integer', 'min:0', 'max:999999'];
        $master = fn (int $max, string $table, string $column): array => [...$text($max), Rule::exists($table, $column)];
        // Exists rule restricted to the parent codes selected on the same payload.
        $within = fn (string $table, string $column, array $parents): Exists => Rule::exists($table, $column)->where(function (Builder $query) use ($parents, $value): void {
            foreach ($parents as $parentColumn => $inputKey) {
                $query->where($parentColumn, $value($inputKey));
            }
        });
        $organisation = fn (string $prefix, string $branch = 'branch'): array => [
            "{$prefix}region" => 'cm_region', "{$prefix}entity" => 'cm_entity', "{$prefix}{$branch}" => 'cm_branch',
        ];
        $typeParents = fn (int $level): array => collect(range(1, $level - 1))
            ->mapWithKeys(fn (int $i) => ["ct{$level}_cust_type_{$i}" => $i === 1 ? 'cm_cust_type' : "cm_cust_type_{$i}"])
            ->all();
        $otherCustomer = [...$text(30), Rule::exists('gm_cust_master', 'cm_cust_code1')];

        $rules = [
            'cm_cust_code1' => ['nullable', 'string', 'max:30', Rule::unique('gm_cust_master', 'cm_cust_code1')->ignore($customer?->id)],
            'cm_region' => ['required', 'string', 'max:20', 'exists:gm_org_region,rg_region_code'],
            'cm_entity' => ['required', 'string', 'max:20', $within('gm_org_entity', 'ge_entity_id', ['ge_region_id' => 'cm_region'])],
            'cm_branch' => ['required', 'string', 'max:20', $within('gm_org_branch', 'br_branch_id', ['br_region' => 'cm_region', 'br_entity' => 'cm_entity'])],
            'cm_cust_name' => ['required', 'string', 'max:100'],
            'cm_cust_short_name' => $text(100),
            'cm_cust_type' => ['required', 'string', 'max:12', 'exists:gm_cust_type,ct_cust_type'],
            'cm_cust_top_id' => ['required', 'string', 'max:5', 'exists:gm_term,gmt_term_id'],
            'cm_cust_currency' => $master(5, 'gm_currency', 'cc_currency_code'),
            'cm_area' => $master(255, 'gm_cust_area', 'ac_area_id'),
            'cm_wilayah' => [...$text(255), 'required_with:cm_rayon', $within('gm_cust_wilayah', 'wc_wilayah_id', ['wc_area_id' => 'cm_area'])],
            'cm_rayon' => [...$text(255), $within('gm_cust_rayon', 'rc_rayon_id', ['rc_area_id' => 'cm_area', 'rc_wilayah_id' => 'cm_wilayah'])],
            'cm_cust_group' => $master(10, 'gm_cust_group', 'cg_cust_group'),
            'cm_cust_counter_type' => $master(10, 'gm_cust_counter_type', 'cct_cust_counter_type'),
            'cm_cust_class' => $master(10, 'gm_cust_class', 'cc_cust_class_code'),
            'cm_cust_catg_code' => $master(10, 'gm_cust_cat', 'ctg_cust_type'),
            'cm_cust_type_2' => [...$text(30), $within('gm_cust_type_level2', 'ct2_cust_type_2', $typeParents(2))],
            'cm_cust_type_3' => [...$text(30), $within('gm_cust_type_level3', 'ct3_cust_type_3', $typeParents(3))],
            'cm_cust_type_4' => [...$text(30), $within('gm_cust_type_level4', 'ct4_cust_type_4', $typeParents(4))],
            'cm_cust_type_5' => [...$text(30), $within('gm_cust_type_level5', 'ct5_cust_type_5', $typeParents(5))],
            'cm_zone_id' => [...$text(20), $within('gm_zone_master', 'zm_zone_id', $organisation('zm_'))],
            'cm_cust_with_wh_flag' => $flag,
            'cm_cust_with_wh_code1' => [...$text(20), 'required_if:cm_cust_with_wh_flag,Y', $within('im_wh_loc', 'wh_loc_id1', [
                'wh_region' => 'cm_region', 'wh_entity' => 'cm_entity', 'wh_branch_id' => 'cm_branch', 'wh_loc_id2' => 'cm_cust_with_wh_code2',
            ])],
            'cm_cust_with_wh_code2' => [...$text(20), 'required_with:cm_cust_with_wh_code1'],
            'cm_cust_location' => $master(5, 'gm_cust_location', 'cl_cust_location'),
            'cm_cust_industry' => $master(10, 'gm_cust_industry', 'ci_cust_industry'),
            'cm_cust_market_code' => $master(5, 'gm_cust_market', 'psr_pasar_id'),
            'cm_title' => $master(20, 'gm_cust_title', 'ct_cust_title_code'),
            'cm_collector_id' => [...$text(20), $within('gm_spgm_master', 'gms_salesman_id', $organisation('gms_'))],
            'cm_cust_tax_code' => $master(5, 'gs_tax', 'gt_tax_id'),
            'cm_no_tipe_pjk' => $master(20, 'gm_tipe_pajak', 'gmp_kode'),
            'cm_def_price_code' => $text(15),
            'cm_def_disc_code' => $text(10),
            'cm_cust_ship_and_bill_flag' => ['nullable', 'in:0,1,2'],
            'cm_bill_to_code1' => [...$otherCustomer, 'required_if:cm_cust_ship_and_bill_flag,0'],
            'cm_ship_to_code1' => [...$otherCustomer, 'required_if:cm_cust_ship_and_bill_flag,1'],
            'cm_flag_ho' => $flag,
            'cm_cust_ho1' => [...$text(20), 'required_if:cm_flag_ho,Y', Rule::exists('gm_cust_master', 'cm_cust_code1')],
            'cm_cust_credit_limit_flag' => $flag,
            'cm_cust_credit_limit_amt' => [...$amount, 'required_if:cm_cust_credit_limit_flag,Y', Rule::when($value('cm_cust_credit_limit_flag') === 'Y', 'gt:0')],
            'cm_cust_pay_type' => $text(2),
            'cm_rek_bank' => [...$text(30), 'required_if:cm_cust_pay_type,2'],
            'cm_flg_pkp' => ['nullable', 'in:Y,N'],
            'cm_no_pkp' => [...$text(30), 'required_if:cm_flg_pkp,Y'],
            'cm_tgl_pkp' => [...$date, 'required_if:cm_flg_pkp,Y'],
            'cm_pp_flag' => $flag,
            'cm_cust_pp_top' => [...$master(5, 'gm_term', 'gmt_term_id'), 'required_if:cm_pp_flag,Y'],
            'cm_pp_disc' => [...$amount, 'required_if:cm_pp_flag,Y'],
            'routes' => ['sometimes', 'array'],
            'routes.*.slsno' => ['required', 'string', 'max:20', $within('gm_spgm_master', 'gms_salesman_id', $organisation('gms_'))],
        ];

        foreach (['', '_2', '_3', '_4', '_5'] as $suffix) {
            $rules["cm_expedisi_code{$suffix}"] = $master(25, 'gm_expedisi_master', 'em_expedisi_code');
        }
        foreach (CustomerRoute::DAYS as $day) {
            $rules["routes.*.{$day}"] = ['nullable', 'in:Y,N'];
        }
        foreach (CustomerRoute::WEEKS as $week) {
            $rules["routes.*.{$week}"] = ['nullable', 'in:Y,T'];
        }
        foreach ([
            'cm_cust_active_flag', 'cm_spc_flag', 'cm_materai', 'cm_cust_reseler_flag', 'cm_flg_additional_disc',
            'cm_downpayment_use', 'cm_cust_tax_flaq', 'cm_blacklist_flag',
        ] as $column) {
            $rules[$column] = $flag;
        }
        foreach (['cm_cust_birth_date', 'cm_cust_open_date', 'cm_cust_register_date', 'cm_pbf_date'] as $column) {
            $rules[$column] = $date;
        }
        foreach (['cm_cust_lead_time', 'cm_tolerance', 'cm_days_collected'] as $column) {
            $rules[$column] = $number;
        }
        $rules['cm_cash_disc'] = $amount;

        foreach ([
            1 => ['cm_collected_receipt'],
            5 => ['cm_bank_code', 'cm_bank_group'],
            10 => ['cm_ship_zip_code', 'cm_bill_zip_code', 'cm_cust_tax_zip_code', 'cm_receiving_time'],
            20 => ['cm_cust_sts', 'cm_cust_barcode_code', 'cm_cust_po_cust_code', 'cm_bank_account', 'cm_sika', 'cm_pbf'],
            25 => ['cm_id_card_number'],
            30 => ['cm_rek_bank2', 'cm_rek_bank3'],
            50 => [
                'cm_ship_email_name', 'cm_ship_city', 'cm_ship_proviency', 'cm_ship_country', 'cm_ship_phone', 'cm_ship_fax',
                'cm_ship_contact_person', 'cm_bill_email_name', 'cm_bill_city', 'cm_bill_proviency', 'cm_bill_country',
                'cm_bill_phone', 'cm_bill_fax', 'cm_cust_tax_number', 'cm_cust_tax_city', 'cm_cust_tax_proviency',
                'cm_cust_tax_country', 'cm_cust_tax_phone', 'cm_cust_tax_fax',
            ],
            100 => [
                'cm_ship_name', 'cm_ship_address1', 'cm_ship_address2', 'cm_ship_address3', 'cm_ship_address4',
                'cm_bill_name', 'cm_bill_adrress1', 'cm_bill_adrress2', 'cm_bill_adrress3', 'cm_bill_adrress4',
                'cm_bill_contact_person', 'cm_cust_tax_name', 'cm_pharmacist', 'cm_remark1', 'cm_remark2',
                'cm_remark3', 'cm_additional_product_desc',
            ],
            200 => ['cm_cust_tax_address1', 'cm_cust_tax_address2', 'cm_cust_tax_address3', 'cm_cust_tax_address4'],
            255 => ['cm_cito'],
        ] as $max => $columns) {
            foreach ($columns as $column) {
                $rules[$column] = $text($max);
            }
        }

        return $rules;
    }
}
