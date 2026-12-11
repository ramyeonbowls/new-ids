<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\ModelProduct;

class ModelProductController extends ServerMasterController
{
    protected string $modelClass = ModelProduct::class;

    protected array $fields = ['ipm_model_code', 'ipm_model_short_desc', 'ipm_model_long_desc'];

    protected array $searchable = ['ipm_model_code', 'ipm_model_short_desc', 'ipm_model_long_desc'];

    protected array $sortable = ['ipm_model_code', 'ipm_model_short_desc', 'ipm_model_long_desc', 'created_at'];

    protected array $uniqueKey = ['ipm_model_code'];

    protected array $rules = [
        'ipm_model_code' => ['required', 'string', 'max:5'],
        'ipm_model_short_desc' => ['nullable', 'string', 'max:40'],
        'ipm_model_long_desc' => ['nullable', 'string', 'max:40'],
    ];
}
