<?php

namespace App\Models\GeneralMaster\SalesOrder\Customer;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerClassification extends Model
{
    use HasUuids;

    protected $table = 'gm_cust_class';

    protected $fillable = ['cc_cust_class_code', 'cc_cust_class_desc', 'cc_cust_class_short', 'cc_class_limt', 'cc_def_price_code', 'cc_def_disc_code', 'created_by', 'updated_by'];

    protected function casts(): array
    {
        return ['cc_class_limt' => 'float'];
    }
}
