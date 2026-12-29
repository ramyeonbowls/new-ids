<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CustomerMaster extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_master';

    /** Only validated input reaches mass assignment, see CustomerMasterController::rules(). */
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return array_fill_keys([
            'cm_cust_birth_date', 'cm_cust_first_txn_date', 'cm_cust_last_txn_date',
            'cm_cust_open_date', 'cm_cust_register_date', 'cm_pbf_date', 'cm_tgl_pkp',
        ], 'date:Y-m-d');
    }

    public function routes(): HasMany
    {
        return $this->hasMany(CustomerRoute::class, 'custno', 'cm_cust_code1')->orderByRaw('CAST(norute AS INT)');
    }
}
