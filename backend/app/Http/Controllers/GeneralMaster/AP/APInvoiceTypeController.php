<?php

namespace App\Http\Controllers\GeneralMaster\AP;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AP\APInvoiceType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class APInvoiceTypeController extends ServerMasterController
{
    protected string $modelClass = APInvoiceType::class;

    protected array $fields = [
        'ait_type', 'ait_invoice_type', 'ait_description', 'ait_interface_to_gl', 'ait_edit_header_allowed',
        'ait_edit_detail_allowed', 'ait_manual_entry_allow', 'ait_allow_receipt_greater', 'ait_allow_receipt_less',
    ];

    protected array $searchable = ['ait_type', 'ait_invoice_type', 'ait_description', 'ait_interface_to_gl'];

    protected array $sortable = ['ait_type', 'ait_invoice_type', 'ait_description', 'created_at'];

    protected array $uniqueKey = ['ait_type', 'ait_invoice_type'];

    protected array $rules = [
        'ait_type' => ['required', 'string', 'max:5', 'exists:ap_type,aty_type'],
        'ait_invoice_type' => ['required', 'string', 'max:5'],
        'ait_description' => ['nullable', 'string', 'max:50'],
        'ait_interface_to_gl' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ait_edit_header_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ait_edit_detail_allowed' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ait_manual_entry_allow' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ait_ap_acc_division_id' => ['nullable', 'string', 'max:2'],
        'ait_ap_acc_department_id' => ['nullable', 'string', 'max:2'],
        'ait_ap_acc_region_id' => ['nullable', 'string', 'max:2'],
        'ait_allow_receipt_greater' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'ait_allow_receipt_less' => ['nullable', 'string', 'size:1', 'in:Y,N'],
    ];

    public function __construct()
    {
        $accountGroups = ['ait_ap_acc', 'ait_dist_acc', 'ait_ppn_acc', 'ait_disc_acc', 'ait_oth_ppn_acc', 'ait_var_acc'];
        foreach ($accountGroups as $prefix) {
            $this->rules[$prefix.'_major1'] = ['nullable', 'string', 'max:2'];
            $this->rules[$prefix.'_major2'] = ['nullable', 'string', 'max:4'];
            $this->rules[$prefix.'_minor'] = ['nullable', 'string', 'max:3'];
            $this->rules[$prefix.'_analisys'] = ['nullable', 'string', 'max:2'];
        }

        foreach (['ait_ap_acc_line_type', 'ait_dist_acc_line_type', 'ait_ap_ppn_acc_line_type', 'ait_ap_disc_acc_line_type', 'ait_ap_oth_ppn_acc_line_type'] as $field) {
            $this->rules[$field] = ['nullable', 'string', 'size:1', 'in:D,C'];
        }

        foreach (['ait_ap_acc_filler', 'ait_dist_acc_filler', 'ait_ppn_acc_filler', 'ait_disc_acc_filler', 'ait_oth_ppn_acc_filler'] as $field) {
            $this->rules[$field] = ['nullable', 'string', 'max:3'];
        }

        foreach (['ait_dist_acc_division_id', 'ait_dist_acc_department_id', 'ait_ppn_acc_division_id', 'ait_ppn_acc_department_id', 'ait_disc_acc_division_id', 'ait_disc_acc_department_id', 'ait_oth_ppn_acc_division_id', 'ait_oth_ppn_acc_department_id'] as $field) {
            $this->rules[$field] = ['nullable', 'string', 'max:2'];
        }
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules);
        $record = $this->modelClass::create([...$validated, 'ait_ap_acc_entity_id' => '', 'created_by' => $request->user()->id]);

        return response()->json(['data' => $record], 201);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;

        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, $this->rules);
            if ($validator->fails()) {
                return response()->json(['message' => 'Invalid data in row '.($index + 2), 'errors' => $validator->errors()], 422);
            }

            $data = $validator->validated();
            $uniqueData = [
                'ait_type' => $data['ait_type'] ?? null,
                'ait_invoice_type' => $data['ait_invoice_type'] ?? null,
                'ait_ap_acc_entity_id' => '',
            ];
            $this->modelClass::updateOrCreate($uniqueData, [...$data, 'ait_ap_acc_entity_id' => '', 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]);
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }
}
