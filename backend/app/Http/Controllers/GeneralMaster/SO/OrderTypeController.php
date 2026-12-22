<?php

namespace App\Http\Controllers\GeneralMaster\SO;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SO\OrderType;
use App\Models\GeneralMaster\SO\OrderTypeCf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderTypeController extends ServerMasterController
{
    protected string $modelClass = OrderType::class;

    protected array $fields = [
        'ot_order_type', 'ot_desc', 'ot_transaction_type', 'ot_edit_price_allowed', 'ot_edit_date_allowed',
        'ot_order_allowed', 'ot_sales_flaq', 'ot_edit_after_release_allowed', 'ot_default_price_list',
        'ot_non_inventory_txn_type', 'ot_inventory_txn_sls_type', 'ot_inventory_txn_sls_cancel_type',
        'ot_inventory_txn_pod_type', 'ot_bonus_txn_type', 'ot_invoice_type', 'ot_return_type',
        'ot_process_req', 'ot_sumordr_flag', 'ot_ship_flag', 'ot_pod_flag', 'ot_inv_flag',
        'ot_type_opr_sld', 'ot_oth_type_opr_sld', 'ot_counter_cust', 'ot_partial_shipment_allowed',
        'ot_appr_flag', 'ot_with_inv_ref', 'ot_coll_all_inv', 'ot_rn_fnfp', 'ot_ship_cancel_flag',
        'ot_pod_cancel_flag', 'ot_inv_cancel_flag', 'ot_req_delivery_day', 'ot_pod_date_type',
    ];

    protected array $searchable = [
        'ot_order_type', 'ot_desc', 'ot_transaction_type', 'ot_default_price_list', 'ot_invoice_type',
        'ot_type_opr_sld', 'ot_oth_type_opr_sld', 'ot_counter_cust', 'ot_pod_date_type',
    ];

    protected array $sortable = [
        'ot_order_type', 'ot_desc', 'ot_transaction_type', 'ot_default_price_list', 'ot_invoice_type', 'ot_pod_date_type', 'created_at',
    ];

    protected array $uniqueKey = ['ot_order_type'];

    protected array $rules = [
        'ot_order_type' => ['required', 'string', 'max:5'],
        'ot_desc' => ['nullable', 'string', 'max:15'],
        'ot_transaction_type' => ['nullable', 'string', 'max:5'],
        'ot_edit_price_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_edit_date_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_order_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_sales_flaq' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_edit_after_release_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_default_price_list' => ['nullable', 'string', 'max:10', 'exists:im_price_code,ipc_code'],
        'ot_non_inventory_txn_type' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'ot_inventory_txn_sls_type' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'ot_inventory_txn_sls_cancel_type' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'ot_inventory_txn_pod_type' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'ot_bonus_txn_type' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'ot_invoice_type' => ['nullable', 'string', 'max:5', 'exists:so_invoice_type,sit_invoice_type'],
        'ot_return_type' => ['nullable', 'string', 'max:5', 'exists:im_stock_txn_type,tt_txn_type_code'],
        'ot_process_req' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_sumordr_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_ship_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_pod_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_inv_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_type_opr_sld' => ['nullable', 'string', 'max:5', 'exists:gm_spgm_opt_type,sopt_code'],
        'ot_oth_type_opr_sld' => ['nullable', 'string', 'max:5', 'exists:gm_spgm_opt_type,sopt_code'],
        'ot_counter_cust' => ['nullable', 'string', 'max:5', 'exists:gm_cust_counter_type,cct_cust_counter_type'],
        'ot_partial_shipment_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_appr_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_with_inv_ref' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_coll_all_inv' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_rn_fnfp' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_ship_cancel_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_pod_cancel_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_inv_cancel_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ot_req_delivery_day' => ['nullable', 'integer', 'min:0'],
        'ot_pod_date_type' => ['nullable', 'string', 'size:1', 'in:0,1,2'],
    ];

    public function store(Request $request): JsonResponse
    {
        $payload = $request->validate(array_merge($this->rules, [
            'customer_mode' => ['required', 'string', 'in:CUSTOMER,CUSTOMER_LEVEL'],
            'customer_types' => ['nullable', 'array'],
            'customer_types.*' => ['string', 'distinct', 'exists:gm_cust_type,ct_cust_type'],
            'customer_flags' => ['nullable', 'array'],
            'customer_flags.*.appr' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'customer_flags.*.ship' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'customer_flags.*.pod' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'customer_flags.*.invoice' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        ]));

        $customerTypes = $payload['customer_types'] ?? [];
        $customerFlags = $payload['customer_flags'] ?? [];
        unset($payload['customer_mode'], $payload['customer_types'], $payload['customer_flags']);

        $record = $this->modelClass::create([...$payload, 'created_by' => $request->user()->id]);
        if ($request->input('customer_mode') === 'CUSTOMER_LEVEL') {
            foreach (array_unique($customerTypes) as $customerType) {
                $flags = $customerFlags[$customerType] ?? [];
                OrderTypeCf::create([
                    'otc_order_type' => $record->ot_order_type,
                    'otc_cust_type' => $customerType,
                    'otc_cust_level' => 'Y',
                    'otc_flag_appr' => $flags['appr'] ?? 'N',
                    'otc_flag_ship' => $flags['ship'] ?? 'N',
                    'otc_flag_pod' => $flags['pod'] ?? 'N',
                    'otc_flag_invoice' => $flags['invoice'] ?? 'N',
                    'created_by' => $request->user()->id,
                ]);
            }
        }

        return response()->json(['data' => $record], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $payload = $request->validate(array_merge($this->rules, [
            'customer_mode' => ['required', 'string', 'in:CUSTOMER,CUSTOMER_LEVEL'],
            'customer_types' => ['nullable', 'array'],
            'customer_types.*' => ['string', 'distinct', 'exists:gm_cust_type,ct_cust_type'],
            'customer_flags' => ['nullable', 'array'],
            'customer_flags.*.appr' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'customer_flags.*.ship' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'customer_flags.*.pod' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'customer_flags.*.invoice' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        ]));

        $customerTypes = $payload['customer_types'] ?? [];
        $customerFlags = $payload['customer_flags'] ?? [];
        unset($payload['customer_mode'], $payload['customer_types'], $payload['customer_flags']);

        $record = $this->modelClass::query()->findOrFail($id);
        $record->update([...$payload, 'updated_by' => $request->user()->id]);

        OrderTypeCf::query()->where('otc_order_type', $record->ot_order_type)->delete();
        if ($request->input('customer_mode') === 'CUSTOMER_LEVEL') {
            foreach (array_unique($customerTypes) as $customerType) {
                $flags = $customerFlags[$customerType] ?? [];
                OrderTypeCf::create([
                    'otc_order_type' => $record->ot_order_type,
                    'otc_cust_type' => $customerType,
                    'otc_cust_level' => 'Y',
                    'otc_flag_appr' => $flags['appr'] ?? 'N',
                    'otc_flag_ship' => $flags['ship'] ?? 'N',
                    'otc_flag_pod' => $flags['pod'] ?? 'N',
                    'otc_flag_invoice' => $flags['invoice'] ?? 'N',
                    'created_by' => $request->user()->id,
                    'updated_by' => $request->user()->id,
                ]);
            }
        }

        return response()->json(['data' => $record->fresh()]);
    }

    public function customerTypes(string $id): JsonResponse
    {
        $record = $this->modelClass::query()->findOrFail($id);
        $customerConfigurations = OrderTypeCf::query()
            ->where('otc_order_type', $record->ot_order_type)
            ->orderBy('otc_cust_type')
            ->get(['otc_cust_type', 'otc_flag_appr', 'otc_flag_ship', 'otc_flag_pod', 'otc_flag_invoice']);

        return response()->json([
            'data' => $customerConfigurations,
            'mode' => $customerConfigurations->isNotEmpty() ? 'CUSTOMER_LEVEL' : 'CUSTOMER',
        ]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $record = $this->modelClass::query()->findOrFail($id);
        OrderTypeCf::query()->where('otc_order_type', $record->ot_order_type)->delete();
        $record->delete();

        return response()->json(['message' => 'Record deleted successfully.']);
    }
}
