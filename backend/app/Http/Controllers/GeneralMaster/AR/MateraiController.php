<?php

namespace App\Http\Controllers\GeneralMaster\AR;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AR\Materai;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MateraiController extends ServerMasterController
{
    protected string $modelClass = Materai::class;

    protected array $fields = ['mat_materai_val', 'mat_amt_from', 'mat_amt_to', 'mat_flag'];

    protected array $searchable = ['mat_flag'];

    protected array $sortable = ['mat_materai_val', 'mat_amt_from', 'mat_amt_to', 'mat_flag', 'created_at'];

    protected array $uniqueKey = ['mat_materai_val'];

    protected array $rules = [
        'mat_materai_val' => ['required', 'numeric', 'min:0'],
        'mat_amt_from' => ['nullable', 'numeric', 'min:0'],
        'mat_amt_to' => ['nullable', 'numeric', 'min:0'],
        'mat_flag' => ['nullable', 'string', 'max:1'],
    ];

    public function store(Request $request): JsonResponse
    {
        $this->rules['mat_materai_val'][] = Rule::unique('gm_materai', 'mat_materai_val');

        return parent::store($request);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $this->rules['mat_materai_val'][] = Rule::unique('gm_materai', 'mat_materai_val')->ignore($id);

        return parent::update($request, $id);
    }

    /** LIKE is not valid on numeric columns, so numbers are matched exactly. */
    protected function applySearch(Builder $query, string $search): void
    {
        if (! is_numeric($search)) {
            parent::applySearch($query, $search);

            return;
        }

        $query->where(function (Builder $builder) use ($search): void {
            $builder->where('mat_materai_val', (float) $search)
                ->orWhere('mat_amt_from', (float) $search)
                ->orWhere('mat_amt_to', (float) $search);
        });
    }
}
