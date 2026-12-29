<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerRoute extends Model
{
    use HasUuids;

    public const DAYS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7'];

    public const WEEKS = ['m1', 'm2', 'm3', 'm4'];

    protected $table = 'frute';

    protected $fillable = [
        'koderegion', 'kodeentity', 'kodecabang', 'slsno', 'norute', 'custno',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'm1', 'm2', 'm3', 'm4',
        'created_by', 'updated_by',
    ];
}
