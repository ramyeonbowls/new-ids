<?php

namespace App\Http\Controllers\GeneralMaster\Tax;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\Tax\TaxType;
use App\Models\GeneralMaster\Tax\TaxTypeDetail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TaxTypeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);

        $query = TaxType::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('gmp_kode', 'like', "%{$search}%")
                    ->orWhere('gmp_desc', 'like', "%{$search}%");
            });
        }
        $sort = in_array($validated['sort'] ?? '', ['gmp_kode', 'gmp_desc', 'gmp_flag_use', 'created_at'], true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        $paginated = $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1));
        $paginated->getCollection()->transform(function (TaxType $taxType): TaxType {
            $taxType->setRelation('details', $taxType->details()->get());

            return $taxType;
        });

        return response()->json($paginated);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validatePayload($request);

        return DB::transaction(function () use ($request, $validated): JsonResponse {
            $taxType = TaxType::create([...$validated['master'], 'created_by' => $request->user()->id]);
            $this->replaceDetails($taxType, $validated['details'], $request->user()->id);

            return response()->json(['data' => $taxType->fresh('details')], 201);
        });
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $taxType = TaxType::query()->findOrFail($id);
        $validated = $this->validatePayload($request, $taxType);

        return DB::transaction(function () use ($request, $taxType, $validated): JsonResponse {
            $taxType->update([...$validated['master'], 'updated_by' => $request->user()->id]);
            $this->replaceDetails($taxType, $validated['details'], $request->user()->id);

            return response()->json(['data' => $taxType->fresh('details')]);
        });
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $taxType = TaxType::query()->findOrFail($id);

        DB::transaction(function () use ($taxType): void {
            $taxType->details()->delete();
            $taxType->delete();
        });

        return response()->json(['message' => 'Tax type deleted successfully.']);
    }

    private function validatePayload(Request $request, ?TaxType $taxType = null): array
    {
        $validated = $request->validate([
            'gmp_kode' => ['required', 'string', 'max:20', Rule::unique('gm_tipe_pajak', 'gmp_kode')->ignore($taxType?->id)],
            'gmp_desc' => ['nullable', 'string', 'max:50'],
            'gmp_flag_use' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gmp_flag_group_sls' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gmp_flag_group_cndn' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gmp_flag_group_sample' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'gmp_flag_exclude_ppn' => ['nullable', 'string', 'size:1', 'in:Y,N'],
            'details' => ['nullable', 'array'],
            'details.*.gmpd_seq_no' => ['required', 'string', 'max:30', 'distinct'],
            'details.*.gmpd_prefix' => ['nullable', 'string', 'max:20'],
            'details.*.gmpd_amt_to' => ['nullable', 'numeric', 'min:0'],
            'details.*.gmpd_amt_from' => ['nullable', 'numeric', 'min:0'],
        ]);

        $master = collect($validated)->only(['gmp_kode', 'gmp_desc', 'gmp_flag_use', 'gmp_flag_group_sls', 'gmp_flag_group_cndn', 'gmp_flag_group_sample', 'gmp_flag_exclude_ppn'])->all();

        return ['master' => $master, 'details' => $validated['details'] ?? []];
    }

    public function export(Request $request): JsonResponse
    {
        $rows = TaxType::query()->with('details')->orderBy('gmp_kode')->get();

        return response()->json(['data' => $rows]);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;
        foreach ($payload['rows'] as $row) {
            $requestRow = new Request($row);
            $validated = $this->validatePayload($requestRow);
            $taxType = TaxType::query()->updateOrCreate(
                ['gmp_kode' => $validated['master']['gmp_kode']],
                [...$validated['master'], 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id],
            );
            $this->replaceDetails($taxType, $validated['details'], $request->user()->id);
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    private function replaceDetails(TaxType $taxType, array $details, int $userId): void
    {
        TaxTypeDetail::query()->where('gmpd_kode', $taxType->gmp_kode)->delete();

        foreach (array_values($details) as $detail) {
            TaxTypeDetail::create([
                'gmpd_kode' => $taxType->gmp_kode,
                'gmpd_seq_no' => $detail['gmpd_seq_no'],
                'gmpd_prefix' => $detail['gmpd_prefix'] ?? null,
                'gmpd_amt_to' => $detail['gmpd_amt_to'] ?? null,
                'gmpd_amt_from' => $detail['gmpd_amt_from'] ?? null,
                'created_by' => $userId,
                'updated_by' => $userId,
            ]);
        }
    }
}
