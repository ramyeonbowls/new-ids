<?php

namespace App\Http\Controllers\GeneralMaster\SalesOrganization;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\SalesOrganization\Branch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class BranchController extends Controller
{
    private const FILLABLE = [
        'br_region', 'br_entity', 'br_branch_id', 'br_branch_desc', 'br_branch_short', 'br_branch_add_1',
        'br_branch_add_2', 'br_branch_add_3', 'br_city', 'br_postal_code', 'br_branch_phone', 'br_branch_fax',
        'br_branch_email', 'br_branch_manager', 'br_branch_admin_head', 'br_branch_contact_person1',
        'br_branch_cp1_title', 'br_branch_contact_person2', 'br_branch_cp2_title1', 'br_pkp', 'br_branch_npwp',
        'br_branch_no_pengukuhan_pkp', 'br_branch_date_pengukuhan_pkp', 'br_branch_user_define1',
        'br_branch_user_define2', 'br_last_sequence1', 'br_last_sequence2', 'br_min_seq_no', 'br_max_seq_no',
        'br_gl_entity_initial', 'br_branch_initial', 'br_branch_tax_invoice_no', 'br_remarks', 'br_pin',
        'br_lat', 'br_lng', 'br_branch_txt', 'br_email_alert', 'br_main_branch_flag', 'br_depo_flag',
        'br_branch_user_define3', 'br_branch_user_define4', 'br_branch_user_define5', 'br_branch_user_define6',
        'br_branch_xap_sp', 'br_branch_xap_bp', 'br_branch_xap_py', 'br_branch_xap_sh', 'br_active_flag',
        'br_nitku', 'br_rekening1', 'br_rekening1_desc', 'br_rekening2', 'br_rekening2_desc',
        'br_rekening3', 'br_rekening3_desc',
    ];

    private const RULES = [
        'br_region' => ['required', 'string', 'max:20'],
        'br_entity' => ['required', 'string', 'max:20'],
        'br_branch_id' => ['required', 'string', 'max:20'],
        'br_branch_desc' => ['nullable', 'string', 'max:30'],
        'br_branch_short' => ['nullable', 'string', 'max:50'],
        'br_branch_add_1' => ['nullable', 'string', 'max:225'],
        'br_branch_add_2' => ['nullable', 'string', 'max:100'],
        'br_branch_add_3' => ['nullable', 'string', 'max:100'],
        'br_city' => ['nullable', 'string', 'max:50'],
        'br_postal_code' => ['nullable', 'string', 'max:5'],
        'br_branch_phone' => ['nullable', 'string', 'max:20'],
        'br_branch_fax' => ['nullable', 'string', 'max:20'],
        'br_branch_email' => ['nullable', 'email', 'max:50'],
        'br_branch_manager' => ['nullable', 'string', 'max:20'],
        'br_branch_admin_head' => ['nullable', 'string', 'max:20'],
        'br_branch_contact_person1' => ['nullable', 'string', 'max:20'],
        'br_branch_cp1_title' => ['nullable', 'string', 'max:15'],
        'br_branch_contact_person2' => ['nullable', 'string', 'max:20'],
        'br_branch_cp2_title1' => ['nullable', 'string', 'max:15'],
        'br_pkp' => ['nullable', 'string', 'size:1'],
        'br_branch_npwp' => ['nullable', 'string', 'max:30'],
        'br_branch_no_pengukuhan_pkp' => ['nullable', 'string', 'max:30'],
        'br_branch_date_pengukuhan_pkp' => ['nullable', 'date'],
        'br_branch_user_define1' => ['nullable', 'string', 'max:100'],
        'br_branch_user_define2' => ['nullable', 'string', 'max:100'],
        'br_last_sequence1' => ['nullable', 'integer'],
        'br_last_sequence2' => ['nullable', 'integer'],
        'br_min_seq_no' => ['nullable', 'string', 'max:9'],
        'br_max_seq_no' => ['nullable', 'string', 'max:9'],
        'br_gl_entity_initial' => ['nullable', 'string', 'max:5'],
        'br_branch_initial' => ['nullable', 'string', 'max:5'],
        'br_branch_tax_invoice_no' => ['nullable', 'string', 'max:50'],
        'br_remarks' => ['nullable', 'string', 'max:255'],
        'br_pin' => ['nullable', 'string', 'max:25'],
        'br_lat' => ['nullable', 'string', 'max:25'],
        'br_lng' => ['nullable', 'string', 'max:25'],
        'br_branch_txt' => ['nullable', 'string', 'max:10'],
        'br_email_alert' => ['nullable', 'email', 'max:50'],
        'br_main_branch_flag' => ['nullable', 'string', 'size:1'],
        'br_depo_flag' => ['nullable', 'string', 'size:1'],
        'br_branch_user_define3' => ['nullable', 'string', 'max:100'],
        'br_branch_user_define4' => ['nullable', 'string', 'max:100'],
        'br_branch_user_define5' => ['nullable', 'string', 'max:100'],
        'br_branch_user_define6' => ['nullable', 'string', 'max:100'],
        'br_branch_xap_sp' => ['nullable', 'string', 'max:30'],
        'br_branch_xap_bp' => ['nullable', 'string', 'max:30'],
        'br_branch_xap_py' => ['nullable', 'string', 'max:30'],
        'br_branch_xap_sh' => ['nullable', 'string', 'max:30'],
        'br_active_flag' => ['nullable', 'string', 'size:1'],
        'br_nitku' => ['nullable', 'string', 'max:30'],
        'br_rekening1' => ['nullable', 'string', 'max:30'],
        'br_rekening1_desc' => ['nullable', 'string', 'max:100'],
        'br_rekening2' => ['nullable', 'string', 'max:30'],
        'br_rekening2_desc' => ['nullable', 'string', 'max:100'],
        'br_rekening3' => ['nullable', 'string', 'max:30'],
        'br_rekening3_desc' => ['nullable', 'string', 'max:100'],
    ];

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'search' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'string'],
            'direction' => ['nullable', 'in:asc,desc'],
        ]);
        $query = Branch::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('br_region', 'ilike', "%{$search}%")
                    ->orWhere('br_entity', 'ilike', "%{$search}%")
                    ->orWhere('br_branch_id', 'ilike', "%{$search}%")
                    ->orWhere('br_branch_desc', 'ilike', "%{$search}%");
            });
        }
        $sort = in_array($validated['sort'] ?? '', [...self::FILLABLE, 'created_at'], true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        return response()->json(
            $query->paginate((int) ($validated['per_page'] ?? 10), ['*'], 'page', (int) ($validated['page'] ?? 1))
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate(self::RULES);
        $branch = Branch::create([...$validated, 'created_by' => $request->user()->id]);

        return response()->json(['data' => $branch], 201);
    }

    public function update(Request $request, Branch $branch): JsonResponse
    {
        $validated = $request->validate(self::RULES);
        $branch->update([...$validated, 'updated_by' => $request->user()->id]);

        return response()->json(['data' => $branch->fresh()]);
    }

    public function destroy(Branch $branch): JsonResponse
    {
        $branch->delete();

        return response()->json(['message' => 'Branch deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate(['rows' => ['required', 'array', 'min:1']]);
        $imported = 0;

        foreach ($payload['rows'] as $index => $row) {
            $validator = Validator::make($row, self::RULES);
            if ($validator->fails()) {
                return response()->json([
                    'message' => 'Invalid data in row '.($index + 2),
                    'errors' => $validator->errors(),
                ], 422);
            }
            $data = $validator->validated();
            Branch::updateOrCreate(
                ['br_region' => $data['br_region'], 'br_entity' => $data['br_entity'], 'br_branch_id' => $data['br_branch_id']],
                [...$data, 'created_by' => $request->user()->id, 'updated_by' => $request->user()->id]
            );
            $imported++;
        }

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        return response()->json([
            'data' => Branch::query()
                ->orderBy('br_region')
                ->orderBy('br_entity')
                ->orderBy('br_branch_id')
                ->get(self::FILLABLE),
        ]);
    }
}
