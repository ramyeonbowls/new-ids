<?php

namespace App\Http\Controllers\GeneralMaster\AR;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\AR\ARPayment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ARPaymentController extends ServerMasterController
{
    protected string $modelClass = ARPayment::class;

    protected array $searchable = ['ar_type', 'pay_id', 'description'];

    protected array $sortable = ['ar_type', 'pay_id', 'description', 'created_at'];

    protected array $uniqueKey = ['pay_id'];

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate($this->paymentRules());

        return response()->json(['data' => $this->save(new ARPayment, $validated, $request->user()->id)], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $payment = ARPayment::query()->findOrFail($id);
        $validated = $request->validate($this->paymentRules($payment));

        return response()->json(['data' => $this->save($payment, $validated, $request->user()->id)]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $payment = ARPayment::query()->findOrFail($id);

        DB::transaction(function () use ($payment): void {
            $payment->details()->delete();
            $payment->delete();
        });

        return response()->json(['message' => 'Record deleted successfully.']);
    }

    /** Upsert by pay_id. Rows without a "details" key keep their existing details. */
    public function import(Request $request): JsonResponse
    {
        $rows = $request->validate(['rows' => ['required', 'array', 'min:1']])['rows'];

        return DB::transaction(function () use ($request, $rows): JsonResponse {
            foreach ($rows as $row) {
                $payment = ARPayment::query()->firstWhere('pay_id', $row['pay_id'] ?? null) ?? new ARPayment;
                $rules = $this->paymentRules($payment->exists ? $payment : null);
                $rules['details'] = ['sometimes', 'array'];
                $this->save($payment, Validator::make($row, $rules)->validate(), $request->user()->id);
            }

            return response()->json(['imported' => count($rows)]);
        });
    }

    public function export(Request $request): JsonResponse
    {
        return response()->json(['data' => ARPayment::query()->orderBy('pay_id')->get()]);
    }

    protected function applySearch(Builder $query, string $search): void
    {
        $query->whereAny($this->searchable, 'like', "%{$search}%");
    }

    private function save(ARPayment $payment, array $validated, int $userId): ARPayment
    {
        return DB::transaction(function () use ($payment, $validated, $userId): ARPayment {
            $details = $validated['details'] ?? null;
            unset($validated['details']);

            // Details are removed first so that pay_id can change without violating their foreign key.
            if ($payment->exists) {
                $details ??= $payment->details()->get()->toArray();
                $payment->details()->delete();
            }

            $payment->fill([...$validated, $payment->exists ? 'updated_by' : 'created_by' => $userId])->save();

            foreach ($details ?? [] as $detail) {
                $payment->details()->create([...$detail, 'pay_id' => $payment->pay_id, 'created_by' => $userId]);
            }

            return $payment->load('details');
        });
    }

    private function paymentRules(?ARPayment $payment = null): array
    {
        return [
            'ar_type' => ['required', 'string', 'max:10'],
            'pay_id' => ['required', 'string', 'max:10', Rule::unique('gm_ar_payment_h', 'pay_id')->ignore($payment?->id)],
            'description' => ['nullable', 'string', 'max:100'],
            'pay_default' => ['nullable', 'in:Y,N'],
            'pref_hc' => ['nullable', 'string', 'max:5'],
            'from_collection' => ['nullable', 'in:Y,N'],
            'details' => ['present', 'array'],
            'details.*.filter_id' => ['required', 'string', 'distinct', Rule::exists('gm_ar_payment', 'filter_id')],
            'details.*.type' => ['nullable', 'string', 'max:10'],
            'details.*.title' => ['nullable', 'string', 'max:100'],
            'details.*.input_id' => ['nullable', 'string', 'max:100'],
            'details.*.seq' => ['nullable', 'integer', 'min:0'],
            'details.*.required' => ['nullable', 'in:Y,N'],
            'details.*.show' => ['nullable', 'in:Y,N'],
            'details.*.readonly' => ['nullable', 'in:Y,N'],
            'details.*.search' => ['nullable', 'in:Y,N'],
            'details.*.parameter_1' => ['nullable', 'string', 'max:255'],
            'details.*.parameter_2' => ['nullable', 'string', 'max:255'],
            'details.*.parameter_3' => ['nullable', 'string', 'max:255'],
        ];
    }
}
