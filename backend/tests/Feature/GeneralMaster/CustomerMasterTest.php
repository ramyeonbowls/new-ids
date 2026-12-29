<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Passport\Passport;

uses(LazilyRefreshDatabase::class);

beforeEach(function (): void {
    Passport::actingAs($user = User::factory()->create());

    $audit = ['created_by' => $user->id];
    foreach ([
        'gm_org_region' => ['rg_region_code' => 'R1'],
        'gm_org_entity' => ['ge_region_id' => 'R1', 'ge_entity_id' => 'E1'],
        'gm_org_branch' => ['br_region' => 'R1', 'br_entity' => 'E1', 'br_branch_id' => 'B1'],
        'gm_cust_type' => ['ct_cust_type' => 'RT'],
        'gm_term' => ['gmt_term_id' => 'N30'],
        'gm_currency' => ['cc_currency_code' => 'IDR'],
        'gm_employee' => ['ge_employee_id' => '99999'],
    ] as $table => $row) {
        DB::table($table)->insert(['id' => (string) Str::uuid(), ...$row, ...$audit]);
    }
});

function customerPayload(array $overrides = []): array
{
    return [
        'cm_region' => 'R1', 'cm_entity' => 'E1', 'cm_branch' => 'B1', 'cm_cust_name' => 'Toko Maju',
        'cm_cust_type' => 'RT', 'cm_cust_top_id' => 'N30', 'cm_cust_ship_and_bill_flag' => '2', ...$overrides,
    ];
}

test('customer master generates codes, protects references and supports import', function () {
    $first = $this->postJson('/api/customer-masters', customerPayload())
        ->assertCreated()
        ->assertJsonPath('data.cm_cust_code1', 'C0000001')
        ->assertJsonPath('data.cm_bill_to_code1', 'C0000001')
        ->assertJsonPath('data.cm_bill_to_code2', '00')
        ->assertJsonPath('data.cm_cust_currency', 'IDR')
        ->json('data.id');

    $second = $this->postJson('/api/customer-masters', customerPayload(['cm_cust_ship_and_bill_flag' => '0', 'cm_bill_to_code1' => 'C0000001']))
        ->assertCreated()
        ->assertJsonPath('data.cm_cust_code1', 'C0000002')
        ->json('data.id');

    $this->deleteJson("/api/customer-masters/{$first}")->assertUnprocessable();
    $this->putJson("/api/customer-masters/{$second}", customerPayload(['cm_cust_name' => 'Toko Baru']))
        ->assertOk()
        ->assertJsonPath('data.cm_bill_to_code1', 'C0000002');

    $this->postJson('/api/customer-masters/import', ['rows' => [['cm_cust_code1' => 'C0000002', 'cm_cust_short_name' => 'Baru']]])->assertOk();
    $this->getJson('/api/customer-masters?search=baru')->assertJsonPath('total', 1)->assertJsonPath('data.0.cm_cust_name', 'Toko Baru');
    $this->getJson('/api/customer-masters/options')->assertOk()->assertJsonCount(2, 'customers');
    $this->getJson('/api/customer-masters/export')->assertOk()->assertJsonCount(2, 'data');
    $this->deleteJson("/api/customer-masters/{$first}")->assertOk();
});

test('customer master validates conditional fields and organisation scope', function () {
    $this->postJson('/api/customer-masters', customerPayload([
        'cm_branch' => 'XX',
        'cm_cust_credit_limit_flag' => 'Y',
        'cm_flg_pkp' => 'Y',
        'routes' => [['slsno' => 'NOPE', 'h1' => 'Y']],
    ]))->assertUnprocessable()->assertJsonValidationErrors(['cm_branch', 'cm_cust_credit_limit_amt', 'cm_no_pkp', 'cm_tgl_pkp', 'routes.0.slsno']);
});

test('customer routes are stored in frute and follow the customer', function () {
    DB::table('gm_spgm_master')->insert([
        'id' => (string) Str::uuid(), 'gms_region' => 'R1', 'gms_entity' => 'E1', 'gms_branch' => 'B1',
        'gms_salesman_id' => 'S1', 'gms_employee' => '99999', 'created_by' => User::query()->value('id'),
    ]);

    $id = $this->postJson('/api/customer-masters', customerPayload(['routes' => [['slsno' => 'S1', 'h1' => 'Y', 'm2' => 'Y']]]))
        ->assertCreated()
        ->assertJsonPath('data.routes.0.h1', 'Y')
        ->assertJsonPath('data.routes.0.h2', 'N')
        ->assertJsonPath('data.routes.0.m1', 'T')
        ->json('data.id');

    $this->putJson("/api/customer-masters/{$id}", customerPayload())->assertOk()->assertJsonCount(1, 'data.routes');
    $this->deleteJson("/api/customer-masters/{$id}")->assertOk();
    $this->assertDatabaseCount('frute', 0);
});
