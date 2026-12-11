<?php

namespace App\Http\Controllers\GeneralMaster\Tax;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\Tax\MasterTax;

class MasterTaxController extends ServerMasterController
{
    protected string $modelClass = MasterTax::class;

    protected array $fields = [
        'gt_region', 'gt_entity', 'gt_branch', 'gt_tax_id', 'gt_tax_desc',
        'gt_ppn_pct', 'gt_gl_accoungt_ppn', 'gt_gl_branch', 'gt_gl_div',
        'gt_gl_dept', 'gt_gl_mjr1', 'gt_gl_mjr2', 'gt_gl_mnr',
        'gt_gl_analisys', 'gt_gl_filler', 'gt_goverment_tax', 'gt_oth_dpp',
        'gt_ppn_hit',
    ];

    protected array $searchable = ['gt_region', 'gt_entity', 'gt_branch', 'gt_tax_id', 'gt_tax_desc'];

    protected array $sortable = ['gt_region', 'gt_entity', 'gt_branch', 'gt_tax_id', 'gt_tax_desc', 'gt_ppn_pct', 'gt_ppn_hit', 'created_at'];

    protected array $uniqueKey = ['gt_tax_id'];

    protected array $rules = [
        'gt_region' => ['nullable', 'string', 'max:20'],
        'gt_entity' => ['nullable', 'string', 'max:20'],
        'gt_branch' => ['nullable', 'string', 'max:20'],
        'gt_tax_id' => ['required', 'string', 'max:5'],
        'gt_tax_desc' => ['nullable', 'string', 'max:30'],
        'gt_ppn_pct' => ['nullable', 'numeric'],
        'gt_gl_accoungt_ppn' => ['nullable', 'string', 'max:5'],
        'gt_gl_branch' => ['nullable', 'string', 'max:5'],
        'gt_gl_div' => ['nullable', 'string', 'max:5'],
        'gt_gl_dept' => ['nullable', 'string', 'max:5'],
        'gt_gl_mjr1' => ['nullable', 'string', 'max:5'],
        'gt_gl_mjr2' => ['nullable', 'string', 'max:5'],
        'gt_gl_mnr' => ['nullable', 'string', 'max:5'],
        'gt_gl_analisys' => ['nullable', 'string', 'max:5'],
        'gt_gl_filler' => ['nullable', 'string', 'max:5'],
        'gt_goverment_tax' => ['nullable', 'string', 'max:1'],
        'gt_oth_dpp' => ['nullable', 'string', 'max:5', 'regex:/^[0-9]+\/[0-9]+$/'],
        'gt_ppn_hit' => ['nullable', 'integer'],
    ];
}
