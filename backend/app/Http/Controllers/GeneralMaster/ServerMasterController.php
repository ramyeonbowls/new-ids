<?php

namespace App\Http\Controllers\GeneralMaster;

use App\Http\Controllers\BaseController;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

abstract class ServerMasterController extends BaseController
{
    protected string $modelClass;

    protected array $fields;

    protected array $rules;

    protected array $searchable;

    protected array $sortable;

    protected array $uniqueKey;

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);

        $query = $this->modelClass::query();
        if ($search = $validated['search'] ?? null) {
            $this->applySearch($query, $search);
        }

        $sort = in_array($validated['sort'] ?? '', $this->sortable, true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        $perPage = (int) ($validated['per_page'] ?? 10);
        $page = (int) ($validated['page'] ?? 1);
        $paginated = $query->paginate($perPage, ['*'], 'page', $page);

        return $this->paginated(
            $paginated->items(),
            [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ]
        );
    }

    protected function applySearch(Builder $query, string $search): void
    {
        $query->where(function ($builder) use ($search): void {
            foreach ($this->searchable as $index => $field) {
                if ($index === 0) {
                    $builder->where($field, 'ilike', "%{$search}%");
                } else {
                    $builder->orWhere($field, 'ilike', "%{$search}%");
                }
            }
        });
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->rules);
        $record = $this->modelClass::create([...$validated, 'created_by' => $request->user()->id]);

        return response()->json([$record], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate($this->rules);
        $record = $this->modelClass::query()->findOrFail($id);
        $record->update([...$validated, 'updated_by' => $request->user()->id]);

        return $this->success($record->fresh());
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $record = $this->modelClass::query()->findOrFail($id);
        $record->delete();

        return $this->success(null, 'Record deleted successfully.');
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;

        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, $this->rules);
            if ($validator->fails()) {
                return $this->validationError(
                    $validator->errors()->toArray(),
                    'Invalid data in row '.($index + 2)
                );
            }

            $data = $validator->validated();
            $uniqueData = [];
            foreach ($this->uniqueKey as $field) {
                $uniqueData[$field] = $data[$field] ?? null;
            }

            $this->modelClass::updateOrCreate(
                $uniqueData,
                [...$data, 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]
            );
            $imported++;
        }

        return response()->json([\'data\' => ['imported' => $imported]);
    }

    public function export(Request $request): JsonResponse
    {
        $rows = $this->modelClass::query()
            ->orderBy($this->uniqueKey[0])
            ->get($this->fields);

        return $this->success($rows);
    }
}
