<?php

namespace App\Models\GeneralMaster\Tax;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MasterTax extends Model
{
    use HasUuids;

    protected $table = 'gs_tax';

    protected $fillable = [
        'gt_region',
        'gt_entity',
        'gt_branch',
        'gt_tax_id',
        'gt_tax_desc',
        'gt_ppn_pct',
        'gt_gl_accoungt_ppn',
        'gt_gl_branch',
        'gt_gl_div',
        'gt_gl_dept',
        'gt_gl_mjr1',
        'gt_gl_mjr2',
        'gt_gl_mnr',
        'gt_gl_analisys',
        'gt_gl_filler',
        'gt_goverment_tax',
        'gt_oth_dpp',
        'gt_ppn_hit',
        'created_by',
        'updated_by',
    ];
}
