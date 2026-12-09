<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrder\Customer;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrder\Customer\CustomerTitle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CustomerTitleController extends Controller
{
    private const SORTABLE = ['ct_cust_title_code', 'ct_cust_title', 'ct_cust_title_desc', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);

        $query = CustomerTitle::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('ct_cust_title_code', 'ilike', "%{$search}%")
                    ->orWhere('ct_cust_title', 'ilike', "%{$search}%")
                    ->orWhere('ct_cust_title_desc', 'ilike', "%{$search}%");
            });
        }
        $sort = in_array($validated['sort'] ?? '', self::SORTABLE, true) ? $validated['sort'] : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        return response()->json(
            $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ct_cust_title_code' => ['nullable', 'string', 'max:20', 'unique:gm_cust_title,ct_cust_title_code'],
            'ct_cust_title' => ['nullable', 'string', 'max:20'],
            'ct_cust_title_desc' => ['nullable', 'string', 'max:100'],
        ]);
        $record = CustomerTitle::create([...$validated, 'created_by' => $request->user()->id]);

        return response()->json(['data' => $record], 201);
    }

    public function update(Request $request, CustomerTitle $customerTitle): JsonResponse
    {
        $validated = $request->validate([
            'ct_cust_title_code' => ['nullable', 'string', 'max:20', 'unique:gm_cust_title,ct_cust_title_code,'.$customerTitle->id.',id'],
            'ct_cust_title' => ['nullable', 'string', 'max:20'],
            'ct_cust_title_desc' => ['nullable', 'string', 'max:100'],
        ]);
        $customerTitle->update([...$validated, 'updated_by' => $request->user()->id]);

        return response()->json(['data' => $customerTitle->fresh()]);
    }

    public function destroy(CustomerTitle $customerTitle): JsonResponse
    {
        $customerTitle->delete();

        return response()->json(['message' => 'Customer title deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;
        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, [
                'ct_cust_title_code' => ['nullable', 'string', 'max:20'],
                'ct_cust_title' => ['nullable', 'string', 'max:20'],
                'ct_cust_title_desc' => ['nullable', 'string', 'max:100'],
            ]);
            if ($validator->fails()) {
                return response()->json(['message' => 'Invalid data in row '.($index + 2), 'errors' => $validator->errors()], 422);
            }
            $data = $validator->validated();
            if (! empty($data['ct_cust_title_code'])) {
                CustomerTitle::updateOrCreate(
                    ['ct_cust_title_code' => $data['ct_cust_title_code']],
                    [...$data, 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]
                );
            } else {
                CustomerTitle::create([...$data, 'created_by' => $request->user()->id]);
            }
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        $rows = CustomerTitle::query()->orderBy('ct_cust_title_code')->get([
            'ct_cust_title_code', 'ct_cust_title', 'ct_cust_title_desc',
        ]);

        return response()->json(['data' => $rows]);
    }
}
