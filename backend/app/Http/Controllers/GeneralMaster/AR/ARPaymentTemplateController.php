<?php

namespace App\Http\Controllers\GeneralMaster\AR;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AR\ARPaymentDetail;
use App\Models\GeneralMaster\AR\ARPaymentTemplate;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ARPaymentTemplateController extends ServerMasterController
{
    protected string $modelClass = ARPaymentTemplate::class;

    protected array $fields = ['filter_id', 'type', 'title', 'input_id', 'seq', 'required', 'show', 'readonly', 'search', 'parameter_1', 'parameter_2'];

    protected array $searchable = ['filter_id', 'title', 'input_id'];

    protected array $sortable = ['filter_id', 'type', 'title', 'seq', 'created_at'];

    protected array $uniqueKey = ['filter_id'];

    protected array $rules = [
        'filter_id' => ['required', 'string', 'max:20'],
        'type' => ['nullable', 'string', 'max:10'],
        'title' => ['nullable', 'string', 'max:100'],
        'input_id' => ['nullable', 'string', 'max:100'],
        'seq' => ['nullable', 'integer', 'min:0'],
        'required' => ['nullable', 'in:Y,N'],
        'show' => ['nullable', 'in:Y,N'],
        'readonly' => ['nullable', 'in:Y,N'],
        'search' => ['nullable', 'in:Y,N'],
        'parameter_1' => ['nullable', 'string', 'max:255'],
        'parameter_2' => ['nullable', 'string', 'max:255'],
    ];

    public function store(Request $request): JsonResponse
    {
        $this->rules['filter_id'][] = Rule::unique('gm_ar_payment', 'filter_id');

        return parent::store($request);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $record = ARPaymentTemplate::query()->findOrFail($id);
        if ($request->input('filter_id') !== $record->filter_id) {
            $this->ensureUnused($record);
        }
        $this->rules['filter_id'][] = Rule::unique('gm_ar_payment', 'filter_id')->ignore($id);

        return parent::update($request, $id);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->ensureUnused(ARPaymentTemplate::query()->findOrFail($id));

        return parent::destroy($request, $id);
    }

    /** Ordered by seq: the AR Payment form loads its default rows from here. */
    public function export(Request $request): JsonResponse
    {
        return response()->json([
            'data' => ARPaymentTemplate::query()->orderBy('seq')->orderBy('filter_id')->get($this->fields),
        ]);
    }

    protected function applySearch(Builder $query, string $search): void
    {
        $query->whereAny($this->searchable, 'like', "%{$search}%");
    }

    private function ensureUnused(ARPaymentTemplate $template): void
    {
        if (ARPaymentDetail::query()->where('filter_id', $template->filter_id)->exists()) {
            throw ValidationException::withMessages(['filter_id' => 'Filter ID is already used by an AR Payment.']);
        }
    }
}
