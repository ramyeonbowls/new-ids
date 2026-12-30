<?php

namespace App\Models\GeneralMaster\SalesOrder\Vendor;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class LeadTimeMaster extends Model
{
    use HasUuids;

    protected $table = 'gm_leadtime_master';

    protected $fillable = [
        'ltm_region',
        'ltm_entity',
        'ltm_branch',
        'ltm_vendor_code1',
        'ltm_vendor_code2',
        'ltm_leadtime1',
        'ltm_leadtime2',
        'ltm_exp_pr_doc',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'ltm_leadtime1' => 'integer',
            'ltm_leadtime2' => 'integer',
            'ltm_exp_pr_doc' => 'integer',
        ];
    }
}
