<?php

namespace App\Http\Controllers\GeneralMaster\GL;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\GL\ReportSetup;

class ReportSetupController extends ServerMasterController
{
    protected string $modelClass = ReportSetup::class;

    protected array $fields = [
        'bs_seq', 'bs_prog_id', 'bs_entity', 'bs_group', 'bs_category',
        'bs_alias', 'bs_description',
        'bs_whereMajMinLike1', 'bs_whereMajMinLike2', 'bs_whereMajMinLike3',
        'bs_whereMajMinLike4', 'bs_whereMajMinLike5', 'bs_whereMajMinLike6',
        'bs_whereMajMinLike7', 'bs_whereMajMinLike8', 'bs_whereMajMinLike9',
        'bs_whereMajMinLike10', 'bs_edition', 'bs_remark', 'bs_plus_min',
        'bs_prev_month', 'bs_base_on_budget',
    ];

    protected array $searchable = [
        'bs_prog_id', 'bs_entity', 'bs_group', 'bs_category',
        'bs_alias', 'bs_description', 'bs_edition', 'bs_remark',
    ];

    protected array $sortable = [
        'bs_seq', 'bs_prog_id', 'bs_entity', 'bs_group', 'bs_category',
        'bs_alias', 'bs_description', 'bs_edition', 'created_at',
    ];

    protected array $uniqueKey = ['bs_prog_id', 'bs_seq'];

    protected array $rules = [
        'bs_seq' => ['required', 'integer', 'min:0', 'max:9999999999'],
        'bs_prog_id' => ['required', 'string', 'max:3', 'in:BS,E,IS'],
        'bs_entity' => ['nullable', 'string', 'max:2'],
        'bs_group' => ['nullable', 'string', 'max:500'],
        'bs_category' => ['nullable', 'string', 'max:500'],
        'bs_alias' => ['nullable', 'string', 'max:10'],
        'bs_description' => ['nullable', 'string', 'max:500'],
        'bs_whereMajMinLike1' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike2' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike3' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike4' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike5' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike6' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike7' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike8' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike9' => ['nullable', 'string', 'max:10'],
        'bs_whereMajMinLike10' => ['nullable', 'string', 'max:10'],
        'bs_edition' => ['nullable', 'string', 'max:1'],
        'bs_remark' => ['nullable', 'string', 'max:500'],
        'bs_plus_min' => ['nullable', 'string', 'max:2'],
        'bs_prev_month' => ['nullable', 'string', 'size:1', 'in:Y,N'],
        'bs_base_on_budget' => ['nullable', 'string', 'size:1', 'in:Y,N'],
    ];
}
