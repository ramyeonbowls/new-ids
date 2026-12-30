<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Passport\Passport;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $user = User::factory()->create();
    Passport::actingAs($user);

    $insert = fn (string $table, array $values) => DB::table($table)->insert(['id' => (string) Str::uuid(), 'created_by' => $user->id, ...$values]);
    $insert('gm_org_region', ['rg_region_code' => 'R1']);
    $insert('gm_org_entity', ['ge_region_id' => 'R1', 'ge_entity_id' => 'E1']);
    $insert('gm_org_branch', ['br_region' => 'R1', 'br_entity' => 'E1', 'br_branch_id' => 'B1', 'br_branch_desc' => 'Branch One']);
    $insert('gm_vendor_master', ['gvm_vendor_code1' => 'V001', 'gvm_vendor_code2' => '01', 'gvm_vendor_name' => 'Vendor One']);
});

$row = [
    'gvb_regioncode' => 'R1', 'gvb_entitycode' => 'E1', 'gvb_branchcode' => 'B1',
    'gvb_vendor_code1' => 'V001', 'gvb_vendor_code2' => '01',
];

test('vendor branch mapping supports CRUD, names, export, and import', function () use ($row) {
    $id = $this->postJson('/api/vendor-branch-mappings', $row)->assertCreated()->json('data.id');

    $this->getJson('/api/vendor-branch-mappings')->assertOk()
        ->assertJsonPath('data.0.branch_desc', 'Branch One')
        ->assertJsonPath('data.0.vendor_name', 'Vendor One');

    $this->putJson("/api/vendor-branch-mappings/{$id}", $row)->assertOk();
    $this->postJson('/api/vendor-branch-mappings/import', ['rows' => [$row]])->assertOk();
    $this->getJson('/api/vendor-branch-mappings/export')->assertOk()->assertJsonCount(1, 'data');
    $this->deleteJson("/api/vendor-branch-mappings/{$id}")->assertOk();
    $this->assertDatabaseCount('gm_vendor_maptobr', 0);
});

test('vendor branch mapping rejects duplicates and unknown references', function () use ($row) {
    $this->postJson('/api/vendor-branch-mappings', $row)->assertCreated();
    $this->postJson('/api/vendor-branch-mappings', $row)->assertUnprocessable()->assertJsonValidationErrors('gvb_vendor_code2');
    $this->postJson('/api/vendor-branch-mappings', [...$row, 'gvb_branchcode' => 'XX'])->assertUnprocessable()->assertJsonValidationErrors('gvb_branchcode');
    $this->postJson('/api/vendor-branch-mappings', [...$row, 'gvb_vendor_code2' => '99'])->assertUnprocessable()->assertJsonValidationErrors('gvb_vendor_code2');
    $this->postJson('/api/vendor-branch-mappings/import', ['rows' => [[...$row, 'gvb_regioncode' => 'XX']]])->assertUnprocessable();
    $this->assertDatabaseCount('gm_vendor_maptobr', 1);
});

test('vendor branch mapping options follow the region, entity, and branch hierarchy', function () {
    $this->getJson('/api/vendor-branch-mappings/options?region=R1&entity=E1')->assertOk()
        ->assertJsonPath('branches.0.br_branch_id', 'B1')
        ->assertJsonPath('vendors.0.gvm_vendor_code1', 'V001');
});
