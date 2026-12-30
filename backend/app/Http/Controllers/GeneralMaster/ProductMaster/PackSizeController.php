<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\PackSize;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PackSizeController extends ServerMasterController
{
    protected string $modelClass = PackSize::class;

    protected array $fields = ['ips_size_code', 'ips_size_short_desc', 'ips_size_long_desc'];

    protected array $searchable = ['ips_size_code', 'ips_size_short_desc', 'ips_size_long_desc'];

    protected array $sortable = ['ips_size_code', 'ips_size_short_desc', 'ips_size_long_desc', 'created_at'];

    protected array $uniqueKey = ['ips_size_code'];

    protected array $rules = [
        'ips_size_code' => ['required', 'string', 'max:5'],
        'ips_size_short_desc' => ['nullable', 'string', 'max:40'],
        'ips_size_long_desc' => ['nullable', 'string', 'max:30'],
    ];

    public function store(Request $request): JsonResponse
    {
        $this->rules['ips_size_code'][] = Rule::unique('im_prd_pack_size', 'ips_size_code');

        return parent::store($request);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $this->rules['ips_size_code'][] = Rule::unique('im_prd_pack_size', 'ips_size_code')->ignore($id);

        return parent::update($request, $id);
    }
}
