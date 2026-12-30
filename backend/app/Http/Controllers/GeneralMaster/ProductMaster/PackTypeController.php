<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\PackType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PackTypeController extends ServerMasterController
{
    protected string $modelClass = PackType::class;

    protected array $fields = ['ipt_type_code', 'ipt_type_short_desc', 'ipt_type_long_desc'];

    protected array $searchable = ['ipt_type_code', 'ipt_type_short_desc', 'ipt_type_long_desc'];

    protected array $sortable = ['ipt_type_code', 'ipt_type_short_desc', 'ipt_type_long_desc', 'created_at'];

    protected array $uniqueKey = ['ipt_type_code'];

    protected array $rules = [
        'ipt_type_code' => ['required', 'string', 'max:5'],
        'ipt_type_short_desc' => ['nullable', 'string', 'max:40'],
        'ipt_type_long_desc' => ['nullable', 'string', 'max:30'],
    ];

    public function store(Request $request): JsonResponse
    {
        $this->rules['ipt_type_code'][] = Rule::unique('im_prd_pack_type', 'ipt_type_code');

        return parent::store($request);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $this->rules['ipt_type_code'][] = Rule::unique('im_prd_pack_type', 'ipt_type_code')->ignore($id);

        return parent::update($request, $id);
    }
}
