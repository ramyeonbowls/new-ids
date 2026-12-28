<?php

namespace App\Models\GeneralMaster\AR;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Materai extends Model
{
    use HasUuids;

    protected $table = 'gm_materai';

    protected $fillable = [
        'mat_materai_val',
        'mat_amt_from',
        'mat_amt_to',
        'mat_flag',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'mat_materai_val' => 'float',
            'mat_amt_from' => 'float',
            'mat_amt_to' => 'float',
        ];
    }
}
