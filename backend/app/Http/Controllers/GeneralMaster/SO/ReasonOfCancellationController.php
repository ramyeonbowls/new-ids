<?php

namespace App\Http\Controllers\GeneralMaster\SO;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\SO\ReasonOfCancellation;

class ReasonOfCancellationController extends ServerMasterController
{
    protected string $modelClass = ReasonOfCancellation::class;

    protected array $fields = ['kode', 'ket', 'remark_flag'];

    protected array $searchable = ['kode', 'ket', 'remark_flag'];

    protected array $sortable = ['kode', 'ket', 'remark_flag', 'created_at'];

    protected array $uniqueKey = ['kode'];

    protected array $rules = [
        'kode' => ['required', 'string', 'max:5'],
        'ket' => ['nullable', 'string', 'max:50'],
        'remark_flag' => ['nullable', 'string', 'size:1', 'in:Y,N'],
    ];
}
