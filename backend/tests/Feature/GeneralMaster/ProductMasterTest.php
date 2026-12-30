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
    $insert('gm_vendor_master', ['gvm_vendor_code1' => 'V001', 'gvm_vendor_code2' => '01', 'gvm_vendor_name' => 'Vendor One']);
    $insert('gs_tax', ['gt_tax_id' => 'T1']);
    $insert('im_prd_measure', ['pmc_uom_code' => 'PCS']);
    $insert('im_prd_line', ['pl_prd_line_code' => 'L1']);
    $insert('im_prd_level2', ['pl2_line_code' => 'L1', 'pl2_level2_code' => 'A']);
});

$product = [
    'prm_prd_master_code' => 'P001', 'prm_prd_short_desc' => 'Short', 'prm_prd_long_desc' => 'Long',
    'prm_vendor_code1' => 'V001', 'prm_vendor_code2' => '01', 'prm_prd_tax_code' => 'T1', 'prm_prd_um_1' => 'PCS',
    'prmd1_line' => 'L1', 'prmd1_level2' => 'A',
];

test('pack type, pack size, and season support CRUD with a unique code', function (string $path, string $prefix, string $table) {
    $row = ["{$prefix}_code" => 'C1', "{$prefix}_short_desc" => 'Short'];

    $id = $this->postJson("/api/{$path}", $row)->assertCreated()->json('data.id');
    $this->postJson("/api/{$path}", $row)->assertUnprocessable()->assertJsonValidationErrors("{$prefix}_code");
    $this->putJson("/api/{$path}/{$id}", $row)->assertOk();
    $this->postJson("/api/{$path}/import", ['rows' => [$row]])->assertOk();
    $this->getJson("/api/{$path}/export")->assertOk()->assertJsonCount(1, 'data');
    $this->deleteJson("/api/{$path}/{$id}")->assertOk();
    $this->assertDatabaseCount($table, 0);
})->with([
    ['pack-types', 'ipt_type', 'im_prd_pack_type'],
    ['pack-sizes', 'ips_size', 'im_prd_pack_size'],
    ['seasons', 'ipn_season', 'im_prd_season'],
]);

test('product master saves the hierarchy and bundling items, then deletes them', function () use ($product) {
    $this->postJson('/api/product-masters', [...$product, 'prm_prd_master_code' => 'ITEM'])->assertCreated();
    $bundle = [...$product, 'prm_flag_bundling' => 'Y', 'items' => [['prmb_product_code' => 'ITEM', 'prmb_prd_bundling_qty' => 2]]];
    $id = $this->postJson('/api/product-masters', $bundle)->assertCreated()->json('data.id');

    $this->getJson('/api/product-masters?sort=prm_prd_master_code&direction=desc')->assertOk()
        ->assertJsonPath('data.0.prmd1_level2', 'A')
        ->assertJsonPath('data.0.vendor_name', 'Vendor One')
        ->assertJsonPath('data.0.items.0.prmb_product_code', 'ITEM')
        ->assertJsonPath('data.0.prm_fillable_um2_flag', 'Y');

    $this->putJson("/api/product-masters/{$id}", [...$bundle, 'prm_prd_master_code' => 'CHANGED', 'prm_flag_bundling' => 'N'])
        ->assertOk()->assertJsonPath('data.prm_prd_master_code', 'P001');
    $this->assertDatabaseCount('im_prd_master_bundling', 0);

    $this->deleteJson("/api/product-masters/{$id}")->assertOk();
    $this->assertDatabaseCount('im_prd_master', 1);
    $this->assertDatabaseCount('im_prd_master_d1', 1);
});

test('product master rejects invalid references and protects bundled items', function () use ($product) {
    $item = $this->postJson('/api/product-masters', [...$product, 'prm_prd_master_code' => 'ITEM'])->assertCreated()->json('data.id');

    $this->postJson('/api/product-masters', [...$product, 'prm_prd_master_code' => 'ITEM'])
        ->assertUnprocessable()->assertJsonValidationErrors('prm_prd_master_code');
    $this->postJson('/api/product-masters', [...$product, 'prmd1_level2' => '', 'prmd1_level3' => 'X'])
        ->assertUnprocessable()->assertJsonValidationErrors('prmd1_level3');
    $this->postJson('/api/product-masters', [...$product, 'prm_flag_bundling' => 'Y', 'prm_flag_relaunch' => 'C'])
        ->assertUnprocessable()->assertJsonValidationErrors(['items', 'prm_parent_code']);

    $this->postJson('/api/product-masters', [...$product, 'prm_flag_bundling' => 'Y', 'items' => [['prmb_product_code' => 'ITEM', 'prmb_prd_bundling_qty' => 1]]])->assertCreated();
    $this->deleteJson("/api/product-masters/{$item}")->assertUnprocessable();
});

test('product master export can be imported again without losing bundling', function () use ($product) {
    $this->postJson('/api/product-masters', [...$product, 'prm_prd_master_code' => 'ITEM'])->assertCreated();
    $this->postJson('/api/product-masters', [...$product, 'prm_flag_bundling' => 'Y', 'items' => [['prmb_product_code' => 'ITEM', 'prmb_prd_bundling_qty' => 1]]])->assertCreated();

    $rows = $this->getJson('/api/product-masters/export')->assertOk()->json('data');
    $this->postJson('/api/product-masters/import', ['rows' => $rows])->assertOk()->assertJsonPath('imported', 2);
    $this->assertDatabaseCount('im_prd_master', 2);
    $this->assertDatabaseCount('im_prd_master_bundling', 1);

    $this->getJson('/api/product-masters/options?prmd1_line=L1')->assertOk()
        ->assertJsonPath('level2.0.value', 'A')
        ->assertJsonPath('level3', []);
});
