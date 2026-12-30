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
    'ltm_region' => 'R1', 'ltm_entity' => 'E1', 'ltm_branch' => 'B1',
    'ltm_vendor_code1' => 'V001', 'ltm_vendor_code2' => '01',
    'ltm_leadtime1' => 3, 'ltm_leadtime2' => 5, 'ltm_exp_pr_doc' => 14,
];

test('lead time master supports CRUD, names, export, and import upsert', function () use ($row) {
    $id = $this->postJson('/api/lead-time-masters', $row)->assertCreated()->json('data.id');

    $this->getJson('/api/lead-time-masters')->assertOk()
        ->assertJsonPath('data.0.branch_desc', 'Branch One')
        ->assertJsonPath('data.0.vendor_name', 'Vendor One');

    $this->putJson("/api/lead-time-masters/{$id}", [...$row, 'ltm_branch' => 'XX', 'ltm_leadtime1' => 9])
        ->assertOk()->assertJsonPath('data.ltm_leadtime1', 9)->assertJsonPath('data.ltm_branch', 'B1');

    $this->postJson('/api/lead-time-masters/import', ['rows' => [$row]])->assertOk();
    $this->getJson('/api/lead-time-masters/export')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.ltm_leadtime1', 3);
    $this->deleteJson("/api/lead-time-masters/{$id}")->assertOk();
    $this->assertDatabaseCount('gm_leadtime_master', 0);
});

test('lead time master rejects duplicates and unknown references', function () use ($row) {
    $this->postJson('/api/lead-time-masters', $row)->assertCreated();
    $this->postJson('/api/lead-time-masters', $row)->assertUnprocessable()->assertJsonValidationErrors('ltm_vendor_code2');
    $this->postJson('/api/lead-time-masters', [...$row, 'ltm_branch' => 'XX'])->assertUnprocessable()->assertJsonValidationErrors('ltm_branch');
    $this->postJson('/api/lead-time-masters', [...$row, 'ltm_vendor_code2' => '99'])->assertUnprocessable()->assertJsonValidationErrors('ltm_vendor_code2');
    $this->postJson('/api/lead-time-masters/import', ['rows' => [[...$row, 'ltm_leadtime1' => 8], [...$row, 'ltm_region' => 'XX']]])->assertUnprocessable();
    $this->assertDatabaseHas('gm_leadtime_master', ['ltm_leadtime1' => 3]);
});

test('lead time master options follow the region, entity, and branch hierarchy', function () {
    $this->getJson('/api/lead-time-masters/options?region=R1&entity=E1')->assertOk()
        ->assertJsonPath('branches.0.br_branch_id', 'B1')
        ->assertJsonPath('vendors.0.gvm_vendor_code1', 'V001');
});
