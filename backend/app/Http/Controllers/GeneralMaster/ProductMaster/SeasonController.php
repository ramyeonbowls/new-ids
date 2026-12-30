<?php

namespace App\Http\Controllers\GeneralMaster\ProductMaster;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\ProductMaster\Season;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SeasonController extends ServerMasterController
{
    protected string $modelClass = Season::class;

    protected array $fields = ['ipn_season_code', 'ipn_season_short_desc', 'ipn_season_long_desc'];

    protected array $searchable = ['ipn_season_code', 'ipn_season_short_desc', 'ipn_season_long_desc'];

    protected array $sortable = ['ipn_season_code', 'ipn_season_short_desc', 'ipn_season_long_desc', 'created_at'];

    protected array $uniqueKey = ['ipn_season_code'];

    protected array $rules = [
        'ipn_season_code' => ['required', 'string', 'max:5'],
        'ipn_season_short_desc' => ['nullable', 'string', 'max:40'],
        'ipn_season_long_desc' => ['nullable', 'string', 'max:30'],
    ];

    public function store(Request $request): JsonResponse
    {
        $this->rules['ipn_season_code'][] = Rule::unique('im_prd_season', 'ipn_season_code');

        return parent::store($request);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $this->rules['ipn_season_code'][] = Rule::unique('im_prd_season', 'ipn_season_code')->ignore($id);

        return parent::update($request, $id);
    }
}
