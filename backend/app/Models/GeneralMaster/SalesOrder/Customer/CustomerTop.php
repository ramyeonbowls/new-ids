<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerTop extends Model
{
    use HasUuids;

    protected $table = 'gm_term';

    protected $fillable = [
        'gmt_term_id',
        'gmt_term_days',
        'gmt_description',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return ['gmt_term_days' => 'integer'];
    }
}
