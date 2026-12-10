<?php

namespace App\Http\Controllers\GeneralMaster\UserMaster;

use App\Http\Controllers\Controller;
use App\Models\GeneralMaster\UserMaster\UserGroup;
use App\Models\GeneralMaster\UserMaster\UserGroupAcl;
use App\Models\GeneralMaster\UserMaster\WebMenu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserMasterGroupController extends Controller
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

        $query = UserGroup::query();
        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('groupid', 'ilike', "%{$search}%")
                    ->orWhere('groupname', 'ilike', "%{$search}%");
            });
        }

        $sort = in_array($validated['sort'] ?? '', ['groupid', 'groupname', 'created_at'], true)
            ? $validated['sort']
            : 'created_at';
        $query->orderBy($sort, ($validated['direction'] ?? 'desc') === 'asc' ? 'asc' : 'desc');

        $groups = $query->paginate(
            (int) ($validated['per_page'] ?? 10),
            ['*'],
            'page',
            (int) ($validated['page'] ?? 1),
        );

        $groupIds = collect($groups->items())->pluck('groupid');
        $aclByGroup = UserGroupAcl::query()
            ->whereIn('groupid', $groupIds)
            ->get(['groupid', 'menuid'])
            ->groupBy('groupid');

        $groups->getCollection()->transform(function (UserGroup $group) use ($aclByGroup): array {
            return [
                'id' => $group->id,
                'groupid' => $group->groupid,
                'groupname' => $group->groupname,
                'menuids' => $aclByGroup->get($group->groupid, collect())
                    ->pluck('menuid')
                    ->map(fn ($menuId) => (int) $menuId)
                    ->values()
                    ->all(),
            ];
        });

        return response()->json($groups);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'groupid' => ['required', 'string', 'max:16', 'unique:web_usr_group,groupid'],
            'groupname' => ['required', 'string', 'max:100'],
            'menuids' => ['required', 'array', 'min:1'],
            'menuids.*' => ['required', 'integer', 'distinct', 'exists:web_menu,menuid'],
        ]);

        $group = null;

        DB::transaction(function () use (&$group, $validated, $request): void {
            $group = UserGroup::create([
                'groupid' => $validated['groupid'],
                'groupname' => $validated['groupname'],
                'created_by' => $request->user()->id,
            ]);

            foreach ($validated['menuids'] as $menuId) {
                UserGroupAcl::create([
                    'menuid' => (int) $menuId,
                    'groupid' => $group->groupid,
                    'created_by' => $request->user()->id,
                ]);
            }
        });

        return response()->json(['data' => $group], 201);
    }

    public function menus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $query = WebMenu::query()
            ->orderBy('level')
            ->orderBy('menuseq')
            ->orderBy('menu');

        if ($search = $validated['search'] ?? null) {
            $query->where(function ($builder) use ($search): void {
                $builder->where('menu', 'ilike', "%{$search}%")
                    ->orWhere('tcode', 'ilike', "%{$search}%")
                    ->orWhere('mlink', 'ilike', "%{$search}%");
            });
        }

        return response()->json([
            'data' => $query->get(['menuid', 'previd', 'level', 'menu', 'mlink', 'menuseq', 'tcode']),
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'groupid' => ['required', 'string', 'max:16', 'unique:web_usr_group,groupid,'.$id.',id'],
            'groupname' => ['required', 'string', 'max:100'],
            'menuids' => ['required', 'array', 'min:1'],
            'menuids.*' => ['required', 'integer', 'distinct', 'exists:web_menu,menuid'],
        ]);

        $group = UserGroup::query()->findOrFail($id);

        DB::transaction(function () use ($group, $validated, $request): void {
            $oldGroupId = $group->groupid;

            $group->update([
                'groupid' => $validated['groupid'],
                'groupname' => $validated['groupname'],
                'updated_by' => $request->user()->id,
            ]);

            UserGroupAcl::query()->where('groupid', $oldGroupId)->delete();

            foreach ($validated['menuids'] as $menuId) {
                UserGroupAcl::create([
                    'menuid' => (int) $menuId,
                    'groupid' => $validated['groupid'],
                    'created_by' => $request->user()->id,
                ]);
            }
        });

        return response()->json([
            'data' => [
                'id' => $group->id,
                'groupid' => $group->groupid,
                'groupname' => $group->groupname,
                'menuids' => $validated['menuids'],
            ],
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        $group = UserGroup::query()->findOrFail($id);

        DB::transaction(function () use ($group): void {
            UserGroupAcl::query()->where('groupid', $group->groupid)->delete();
            $group->delete();
        });

        return response()->json(['message' => 'User master group deleted successfully.']);
    }

    public function import(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'rows' => ['required', 'array', 'min:1'],
        ]);

        $imported = 0;

        DB::transaction(function () use ($payload, $request, &$imported): void {
            foreach ($payload['rows'] as $index => $row) {
                $groupId = trim((string) ($row['groupid'] ?? ''));
                $groupName = trim((string) ($row['groupname'] ?? ''));
                $menuIds = $row['menuids'] ?? $row['menuid'] ?? [];

                if (is_string($menuIds)) {
                    $menuIds = array_values(array_filter(array_map('intval', preg_split('/[,;|]/', $menuIds) ?: [])));
                }
                if (! is_array($menuIds)) {
                    $menuIds = [];
                }
                $menuIds = array_values(array_unique(array_filter(array_map('intval', $menuIds))));

                if ($groupId === '' || $groupName === '' || count($menuIds) === 0) {
                    abort(422, 'Invalid data in row '.($index + 2));
                }

                $group = UserGroup::updateOrCreate(
                    ['groupid' => $groupId],
                    [
                        'groupname' => $groupName,
                        'created_by' => $request->user()->id,
                        'updated_by' => $request->user()->id,
                    ],
                );

                UserGroupAcl::query()->where('groupid', $group->groupid)->delete();
                foreach ($menuIds as $menuId) {
                    if (! WebMenu::query()->where('menuid', $menuId)->exists()) {
                        abort(422, 'Invalid menu ID in row '.($index + 2));
                    }
                    UserGroupAcl::create([
                        'menuid' => $menuId,
                        'groupid' => $group->groupid,
                        'created_by' => $request->user()->id,
                    ]);
                }

                $imported++;
            }
        });

        return response()->json(['imported' => $imported]);
    }

    public function export(): JsonResponse
    {
        $rows = UserGroup::query()->orderBy('groupid')->get(['groupid', 'groupname'])->map(function (UserGroup $group): array {
            $menuIds = UserGroupAcl::query()
                ->where('groupid', $group->groupid)
                ->orderBy('menuid')
                ->pluck('menuid')
                ->implode(',');

            return [
                'groupid' => $group->groupid,
                'groupname' => $group->groupname,
                'menuids' => $menuIds,
            ];
        });

        return response()->json(['data' => $rows]);
    }
}
