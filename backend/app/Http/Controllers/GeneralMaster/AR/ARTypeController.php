<?php

namespace App\Http\Controllers\GeneralMaster\AR;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AR\ARType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ARTypeController extends ServerMasterController
{
    protected string $modelClass = ARType::class;

    protected array $fields = ['ar_type_code', 'ar_type_desc'];

    protected array $searchable = ['ar_type_code', 'ar_type_desc'];

    protected array $sortable = ['ar_type_code', 'ar_type_desc', 'created_at'];

    protected array $uniqueKey = ['ar_type_code'];

    protected array $rules = [
        'ar_type_code' => ['required', 'string', 'max:5'],
        'ar_type_desc' => ['nullable', 'string', 'max:150'],
    ];

    public function store(Request $request): JsonResponse
    {
        $this->rules['ar_type_code'][] = Rule::unique('gm_ar_type', 'ar_type_code');

        return parent::store($request);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $this->rules['ar_type_code'][] = Rule::unique('gm_ar_type', 'ar_type_code')->ignore($id);

        return parent::update($request, $id);
    }
}
