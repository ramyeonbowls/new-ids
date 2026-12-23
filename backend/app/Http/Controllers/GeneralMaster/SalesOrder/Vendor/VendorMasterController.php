<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Vendor;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorBank;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorBankGuarantee;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorMaster;
use App\Models\GeneralMaster\SalesOrder\Vendor\VendorProduct;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class VendorMasterController extends Controller
{
    private const MASTER_FIELDS = [
        'gvm_region_id', 'gvm_entity_id', 'gvm_branch_id', 'gvm_vendor_code1', 'gvm_vendor_code2',
        'gvm_vendor_namekey', 'gvm_vendor_short_desc', 'gvm_vendor_name', 'gvm_vendor_address1',
        'gvm_vendor_address2', 'gvm_vendor_address3', 'gvm_city', 'gvm_zip_code', 'gvm_country',
        'gvm_phone', 'gvm_fax', 'gvm_email', 'gvm_contact_person', 'gvm_languange', 'gvm_category_code',
        'gvm_classification_code', 'gvm_vendor_type', 'gvm_buyer_code', 'gvm_ship_via', 'gvm_terms_code',
        'gvm_hold_payment', 'gvm_pay_to_vendor_code1', 'gvm_pay_to_vendor_code2', 'gvm_buy_pay_code',
        'gvm_bank_code', 'gvm_fob', 'gvm_payment_method', 'gvm_currency', 'gvm_remark', 'gvm_vendor_status',
        'gvm_class', 'gvm_tax_id', 'gvm_disc_pct', 'gvm_disc_amount', 'gvm_lead_time', 'gvm_no_tipe_pjk',
        'gvm_tax_number', 'gvm_po_type', 'gvm_po_retur_type_good', 'gvm_po_retur_type_hold',
        'gvm_po_retur_type_bad', 'gvm_return_term', 'gvm_dmg_allow', 'gvm_claim_promo', 'gvm_oth_tax_code',
        'gvm_target_doi', 'gvm_standard_doi', 'gvm_tax_name', 'gvm_tax_address1', 'gvm_tax_address2',
        'gvm_tax_address3', 'gvm_tax_address4', 'gvm_tax_zip_code', 'gvm_tax_city', 'gvm_tax_proviency',
        'gvm_tax_country', 'gvm_tax_phone', 'gvm_tax_fax', 'gvm_no_pkp', 'gvm_tgl_pkp', 'gvm_tax_email',
        'gvm_contract_due_fr', 'gvm_contract_due_to', 'gvm_bank_gurantee_date', 'gvm_val_gurantee',
        'gvm_one_active_pr', 'gvm_dnp_base_disc', 'gvm_credit_limit_flag', 'gvm_credit_limit_amt',
        'gvm_credit_limit_use', 'gvm_credit_limit_outstanding',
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

        $query = VendorMaster::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('gvm_vendor_code1', 'like', "%{$search}%")
                    ->orWhere('gvm_vendor_code2', 'like', "%{$search}%")
                    ->orWhere('gvm_vendor_name', 'like', "%{$search}%")
                    ->orWhere('gvm_city', 'like', "%{$search}%")
                    ->orWhere('gvm_region_id', 'like', "%{$search}%")
                    ->orWhere('gvm_entity_id', 'like', "%{$search}%")
                    ->orWhere('gvm_branch_id', 'like', "%{$search}%");
            });
        }

        $sortable = [...self::MASTER_FIELDS, 'created_at'];
        $sort = in_array($validated['sort'] ?? '', $sortable, true) ? $validated['sort'] : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        $paginated = $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1));
        $paginated->getCollection()->transform(function (VendorMaster $vendor): VendorMaster {
            $vendor->setRelation('banks', $vendor->banks()->get());
            $vendor->setRelation('products', $vendor->products()->get());
            $vendor->setRelation('guarantees', $vendor->guarantees()->get());

            return $vendor;
        });

        return response()->json($paginated);
    }

    public function options(Request $request): JsonResponse
    {
        $region = $request->string('region')->trim()->toString();
        $entity = $request->string('entity')->trim()->toString();

        return response()->json([
            'regions' => DB::table('gm_org_region')->orderBy('rg_region_code')->get(['rg_region_code', 'rg_region_desc']),
            'entities' => $region !== '' ? DB::table('gm_org_entity')->where('ge_region_id', $region)->orderBy('ge_entity_id')->get(['ge_region_id', 'ge_entity_id', 'ge_entity_desc']) : collect(),
            'branches' => $region !== '' && $entity !== '' ? DB::table('gm_org_branch')->where('br_region', $region)->where('br_entity', $entity)->orderBy('br_branch_id')->get(['br_region', 'br_entity', 'br_branch_id', 'br_branch_desc']) : collect(),
            'terms' => DB::table('gm_term')->orderBy('gmt_term_id')->get(['gmt_term_id', 'gmt_description']),
            'categories' => DB::table('gm_vendor_category')->orderBy('gvo_vendor_category_code')->get(['gvo_vendor_category_code', 'gvo_category_desc']),
            'classifications' => DB::table('gm_vendor_classification')->orderBy('gvc_vendor_class_code')->get(['gvc_vendor_class_code', 'gvc_class_desc']),
            'vendor_types' => DB::table('gm_vendor_type')->orderBy('gvt_vendor_type_code')->get(['gvt_vendor_type_code', 'gvt_type_desc']),
            'taxes' => DB::table('gs_tax')->orderBy('gt_tax_id')->get(['gt_tax_id', 'gt_tax_desc']),
            'tax_types' => DB::table('gm_tipe_pajak')->orderBy('gmp_kode')->get(['gmp_kode', 'gmp_desc']),
            'po_types' => DB::table('po_gen_param')->orderBy('po_pt_po_type_code')->get(['po_pt_po_type_code', 'po_pt_description']),
            'po_return_types' => DB::table('po_po_return_type')->orderBy('po_prt_po_type_code')->get(['po_prt_po_type_code', 'po_prt_description']),
            'currencies' => DB::table('gm_currency')->orderBy('cc_currency_code')->get(['cc_currency_code', 'cc_currency_desc']),
            'bank_groups' => DB::table('cb_bank_group')->orderBy('bg_group_id')->get(['bg_group_id', 'bg_group']),
            'product_lines' => DB::table('im_prd_line')->orderBy('pl_prd_line_code')->get(['pl_prd_line_code', 'pl_prd_line_desc']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);

        return DB::transaction(function () use ($request, $validated): JsonResponse {
            $vendor = VendorMaster::create([...$validated['master'], 'created_by' => $request->user()->id]);
            $this->replaceDetails($vendor, $validated, $request->user()->id);

            return response()->json(['data' => $vendor->fresh(['banks', 'products', 'guarantees'])], 201);
        });
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $vendor = VendorMaster::query()->findOrFail($id);
        $oldCode = $vendor->gvm_vendor_code1;
        $validated = $this->validatePayload($request, $vendor);

        return DB::transaction(function () use ($request, $vendor, $validated, $oldCode): JsonResponse {
            VendorBank::query()->where('gvm_vendor_code1', $oldCode)->delete();
            VendorProduct::query()->where('gvp_vendor_code1', $oldCode)->delete();
            VendorBankGuarantee::query()->where('vbg_vendor_code1', $oldCode)->delete();

            $vendor->update([...$validated['master'], 'updated_by' => $request->user()->id]);
            $this->replaceDetails($vendor, $validated, $request->user()->id);

            return response()->json(['data' => $vendor->fresh(['banks', 'products', 'guarantees'])]);
        });
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $vendor = VendorMaster::query()->findOrFail($id);

        DB::transaction(function () use ($vendor): void {
            VendorBankGuarantee::query()->where('vbg_vendor_code1', $vendor->gvm_vendor_code1)->delete();
            VendorProduct::query()->where('gvp_vendor_code1', $vendor->gvm_vendor_code1)->delete();
            VendorBank::query()->where('gvm_vendor_code1', $vendor->gvm_vendor_code1)->delete();
            $vendor->delete();
        });

        return response()->json(['message' => 'Vendor master deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;
        foreach ($payload['rows'] as $row) {
            $requestRow = new Request($row);
            $validated = $this->validatePayload($requestRow);
            $vendor = VendorMaster::query()->updateOrCreate(
                ['gvm_vendor_code1' => $validated['master']['gvm_vendor_code1']],
                [...$validated['master'], 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id],
            );
            VendorBank::query()->where('gvm_vendor_code1', $vendor->gvm_vendor_code1)->delete();
            VendorProduct::query()->where('gvp_vendor_code1', $vendor->gvm_vendor_code1)->delete();
            VendorBankGuarantee::query()->where('vbg_vendor_code1', $vendor->gvm_vendor_code1)->delete();
            $this->replaceDetails($vendor, $validated, $request->user()->id);
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(Request $request): JsonResponse
    {
        $rows = VendorMaster::query()->orderBy('gvm_vendor_code1')->get(self::MASTER_FIELDS);

        return response()->json(['data' => $rows]);
    }

    private function validatePayload(Request $request, ?VendorMaster $vendor = null): array
    {
        $masterRules = [
            'gvm_region_id' => ['nullable', 'string', 'max:20'], 'gvm_entity_id' => ['nullable', 'string', 'max:20'],
            'gvm_branch_id' => ['nullable', 'string', 'max:20'], 'gvm_vendor_code1' => ['required', 'string', 'max:7'],
            'gvm_vendor_code2' => ['nullable', 'string', 'max:7'], 'gvm_vendor_namekey' => ['nullable', 'string', 'max:8'],
            'gvm_vendor_short_desc' => ['nullable', 'string', 'max:10'], 'gvm_vendor_name' => ['nullable', 'string', 'max:100'],
            'gvm_category_code' => ['nullable', 'string', 'max:5'], 'gvm_classification_code' => ['nullable', 'string', 'max:5'],
            'gvm_vendor_type' => ['nullable', 'string', 'max:3'], 'gvm_terms_code' => ['nullable', 'string', 'max:10'],
            'gvm_currency' => ['nullable', 'string', 'max:3'], 'gvm_no_tipe_pjk' => ['nullable', 'string', 'max:20'],
            'gvm_po_type' => ['nullable', 'string', 'max:5'], 'gvm_po_retur_type_good' => ['nullable', 'string', 'max:5'],
            'gvm_po_retur_type_hold' => ['nullable', 'string', 'max:5'], 'gvm_po_retur_type_bad' => ['nullable', 'string', 'max:5'],
        ];

        $legacyMasterRules = [
            'gvm_vendor_address1' => ['nullable', 'string', 'max:100'],
            'gvm_vendor_address2' => ['nullable', 'string', 'max:100'],
            'gvm_vendor_address3' => ['nullable', 'string', 'max:100'],
            'gvm_city' => ['nullable', 'string', 'max:30'],
            'gvm_zip_code' => ['nullable', 'string', 'max:10'],
            'gvm_country' => ['nullable', 'string', 'max:30'],
            'gvm_phone' => ['nullable', 'string', 'max:20'],
            'gvm_fax' => ['nullable', 'string', 'max:20'],
            'gvm_email' => ['nullable', 'email', 'max:30'],
            'gvm_contact_person' => ['nullable', 'string', 'max:50'],
            'gvm_languange' => ['nullable', 'string', 'max:20'],
            'gvm_buyer_code' => ['nullable', 'string', 'max:5'],
            'gvm_ship_via' => ['nullable', 'string', 'max:10'],
            'gvm_hold_payment' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gvm_pay_to_vendor_code1' => ['nullable', 'string', 'max:7'],
            'gvm_pay_to_vendor_code2' => ['nullable', 'string', 'max:3'],
            'gvm_buy_pay_code' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gvm_bank_code' => ['nullable', 'string', 'max:5'],
            'gvm_fob' => ['nullable', 'string', 'max:10'],
            'gvm_payment_method' => ['nullable', 'string', 'max:6'],
            'gvm_remark' => ['nullable', 'string', 'max:100'],
            'gvm_vendor_status' => ['nullable', 'string', 'size:1'],
            'gvm_class' => ['nullable', 'string', 'size:1'],
            'gvm_tax_id' => ['nullable', 'string', 'max:15'],
            'gvm_disc_pct' => ['nullable', 'numeric'],
            'gvm_disc_amount' => ['nullable', 'numeric'],
            'gvm_lead_time' => ['nullable', 'integer'],
            'gvm_tax_number' => ['nullable', 'string', 'max:50'],
            'gvm_return_term' => ['nullable', 'string', 'max:20'],
            'gvm_dmg_allow' => ['nullable', 'numeric'],
            'gvm_claim_promo' => ['nullable', 'string', 'max:20'],
            'gvm_oth_tax_code' => ['nullable', 'string', 'max:5'],
            'gvm_target_doi' => ['nullable', 'integer'],
            'gvm_standard_doi' => ['nullable', 'integer'],
            'gvm_tax_name' => ['nullable', 'string', 'max:100'],
            'gvm_tax_address1' => ['nullable', 'string', 'max:100'],
            'gvm_tax_address2' => ['nullable', 'string', 'max:100'],
            'gvm_tax_address3' => ['nullable', 'string', 'max:100'],
            'gvm_tax_address4' => ['nullable', 'string', 'max:100'],
            'gvm_tax_zip_code' => ['nullable', 'string', 'max:7'],
            'gvm_tax_city' => ['nullable', 'string', 'max:50'],
            'gvm_tax_proviency' => ['nullable', 'string', 'max:50'],
            'gvm_tax_country' => ['nullable', 'string', 'max:50'],
            'gvm_tax_phone' => ['nullable', 'string', 'max:50'],
            'gvm_tax_fax' => ['nullable', 'string', 'max:50'],
            'gvm_no_pkp' => ['nullable', 'string', 'max:30'],
            'gvm_tgl_pkp' => ['nullable', 'date'],
            'gvm_tax_email' => ['nullable', 'email', 'max:50'],
            'gvm_contract_due_fr' => ['nullable', 'date'],
            'gvm_contract_due_to' => ['nullable', 'date'],
            'gvm_bank_gurantee_date' => ['nullable', 'date'],
            'gvm_val_gurantee' => ['nullable', 'numeric'],
            'gvm_one_active_pr' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gvm_dnp_base_disc' => ['nullable', 'string', 'max:2'],
            'gvm_credit_limit_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gvm_credit_limit_amt' => ['nullable', 'numeric'],
            'gvm_credit_limit_use' => ['nullable', 'numeric'],
            'gvm_credit_limit_outstanding' => ['nullable', 'numeric'],
        ];

        $masterRules = array_merge($masterRules, $legacyMasterRules);

        $validated = $request->validate(array_merge($masterRules, [
            'gvm_vendor_code1' => ['required', 'string', 'max:7', Rule::unique('gm_vendor_master', 'gvm_vendor_code1')->ignore($vendor?->id)],
            'banks' => ['nullable', 'array'],
            'banks.*.gvm_region_id' => ['nullable', 'string', 'max:20'],
            'banks.*.gvm_entity_id' => ['nullable', 'string', 'max:20'],
            'banks.*.gvm_branch_id' => ['nullable', 'string', 'max:20'],
            'banks.*.gvm_vendor_code2' => ['nullable', 'string', 'max:7'],
            'banks.*.gvm_index' => ['required', 'integer', 'distinct'],
            'banks.*.gvm_bank_account_no' => ['nullable', 'string', 'max:30'],
            'banks.*.gvm_bank_name' => ['nullable', 'string', 'max:30'],
            'banks.*.gvm_bank_address' => ['nullable', 'string', 'max:50'],
            'banks.*.gvm_bank_currency' => ['nullable', 'string', 'max:5'],
            'products' => ['nullable', 'array'],
            'products.*.gvp_region_id' => ['nullable', 'string', 'max:20'],
            'products.*.gvp_entity_id' => ['nullable', 'string', 'max:20'],
            'products.*.gvp_branch_id' => ['nullable', 'string', 'max:20'],
            'products.*.gvp_vendor_code2' => ['nullable', 'string', 'max:3'],
            'products.*.gvp_prd_master_code' => ['required', 'string', 'max:16', 'distinct', 'exists:im_prd_line,pl_prd_line_code'],
            'products.*.gvp_disc_pct' => ['nullable', 'numeric'],
            'products.*.gvp_disc_amt' => ['nullable', 'numeric'],
            'guarantees' => ['nullable', 'array'],
            'guarantees.*.vbg_vendor_code2' => ['nullable', 'string', 'max:7'],
            'guarantees.*.vbg_bank_id' => ['required', 'string', 'max:7', 'distinct', 'exists:cb_bank_group,bg_group_id'],
            'guarantees.*.vbg_account_no' => ['nullable', 'string', 'max:30'],
            'guarantees.*.vbg_account_name' => ['nullable', 'string', 'max:100'],
            'guarantees.*.vbg_desc' => ['nullable', 'string', 'max:255'],
            'guarantees.*.vbg_guarantee_date' => ['nullable', 'date'],
            'guarantees.*.vbg_guarantee_due_date' => ['nullable', 'date'],
            'guarantees.*.vbg_guarantee_amt' => ['nullable', 'numeric'],
            'guarantees.*.vbg_active_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        ]));

        $master = collect($validated)->only(self::MASTER_FIELDS)->all();

        return ['master' => $master, 'banks' => $validated['banks'] ?? [], 'products' => $validated['products'] ?? [], 'guarantees' => $validated['guarantees'] ?? []];
    }

    private function replaceDetails(VendorMaster $vendor, array $validated, int $userId): void
    {
        foreach (array_values($validated['banks']) as $index => $bank) {
            VendorBank::create([
                'gvm_region_id' => $bank['gvm_region_id'] ?? $vendor->gvm_region_id,
                'gvm_entity_id' => $bank['gvm_entity_id'] ?? $vendor->gvm_entity_id,
                'gvm_branch_id' => $bank['gvm_branch_id'] ?? $vendor->gvm_branch_id,
                'gvm_vendor_code1' => $vendor->gvm_vendor_code1,
                'gvm_vendor_code2' => $bank['gvm_vendor_code2'] ?? $vendor->gvm_vendor_code2,
                'gvm_index' => $bank['gvm_index'] ?? $index + 1,
                'gvm_bank_group' => $bank['gvm_bank_group'] ?? null,
                'gvm_bank_account_no' => $bank['gvm_bank_account_no'] ?? null,
                'gvm_bank_name' => $bank['gvm_bank_name'] ?? null,
                'gvm_bank_address' => $bank['gvm_bank_address'] ?? null,
                'gvm_bank_currency' => $bank['gvm_bank_currency'] ?? null,
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);
        }

        foreach (array_values($validated['products']) as $product) {
            VendorProduct::create([
                'gvp_region_id' => $product['gvp_region_id'] ?? $vendor->gvm_region_id,
                'gvp_entity_id' => $product['gvp_entity_id'] ?? $vendor->gvm_entity_id,
                'gvp_branch_id' => $product['gvp_branch_id'] ?? $vendor->gvm_branch_id,
                'gvp_vendor_code1' => $vendor->gvm_vendor_code1,
                'gvp_vendor_code2' => $product['gvp_vendor_code2'] ?? $vendor->gvm_vendor_code2,
                'gvp_prd_master_code' => $product['gvp_prd_master_code'],
                'gvp_prd_grade' => $product['gvp_prd_grade'] ?? null,
                'gvp_prd_size' => $product['gvp_prd_size'] ?? null,
                'gvp_vendor_item_code' => $product['gvp_vendor_item_code'] ?? null,
                'gvp_vendor_item_description' => $product['gvp_vendor_item_description'] ?? null,
                'gvp_disc_pct' => $product['gvp_disc_pct'] ?? null,
                'gvp_disc_amt' => $product['gvp_disc_amt'] ?? null,
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);
        }

        foreach (array_values($validated['guarantees']) as $guarantee) {
            VendorBankGuarantee::create([
                'vbg_vendor_code1' => $vendor->gvm_vendor_code1,
                'vbg_vendor_code2' => $guarantee['vbg_vendor_code2'] ?? $vendor->gvm_vendor_code2,
                'vbg_bank_id' => $guarantee['vbg_bank_id'],
                'vbg_account_no' => $guarantee['vbg_account_no'] ?? null,
                'vbg_account_name' => $guarantee['vbg_account_name'] ?? null,
                'vbg_desc' => $guarantee['vbg_desc'] ?? null,
                'vbg_guarantee_date' => $guarantee['vbg_guarantee_date'] ?? null,
                'vbg_guarantee_due_date' => $guarantee['vbg_guarantee_due_date'] ?? null,
                'vbg_guarantee_amt' => $guarantee['vbg_guarantee_amt'] ?? null,
                'vbg_active_flag' => $guarantee['vbg_active_flag'] ?? 'Y',
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);
        }
    }
}
