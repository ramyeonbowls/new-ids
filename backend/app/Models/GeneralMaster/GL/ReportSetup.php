<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ReportSetup extends Model
{
    use HasUuids;

    protected $table = 'gl_report_setup';

    protected $fillable = [
        'bs_seq',
        'bs_prog_id',
        'bs_entity',
        'bs_group',
        'bs_category',
        'bs_alias',
        'bs_description',
        'bs_whereMajMinLike1',
        'bs_whereMajMinLike2',
        'bs_whereMajMinLike3',
        'bs_whereMajMinLike4',
        'bs_whereMajMinLike5',
        'bs_whereMajMinLike6',
        'bs_whereMajMinLike7',
        'bs_whereMajMinLike8',
        'bs_whereMajMinLike9',
        'bs_whereMajMinLike10',
        'bs_edition',
        'bs_remark',
        'bs_plus_min',
        'bs_prev_month',
        'bs_base_on_budget',
        'created_by',
        'updated_by',
    ];
}
