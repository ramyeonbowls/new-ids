<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Passport\Passport;

uses(LazilyRefreshDatabase::class);

beforeEach(fn () => Passport::actingAs(User::factory()->create()));

test('AR master menus support CRUD, unique keys, and import upsert', function (string $path, array $row, string $key) {
    $id = $this->postJson("/api/{$path}", $row)->assertCreated()->json('data.id');
    $this->postJson("/api/{$path}", $row)->assertUnprocessable()->assertJsonValidationErrors($key);
    $this->putJson("/api/{$path}/{$id}", $row)->assertOk();
    $this->postJson("/api/{$path}/import", ['rows' => [$row]])->assertOk();
    $this->getJson("/api/{$path}")->assertOk()->assertJsonPath('total', 1);
    $this->getJson("/api/{$path}/export")->assertOk()->assertJsonCount(1, 'data');
    $this->deleteJson("/api/{$path}/{$id}")->assertOk();
})->with([
    'biaya materai' => ['ar-materai', ['mat_materai_val' => 10000, 'mat_amt_from' => 5000000, 'mat_amt_to' => null, 'mat_flag' => 'Y'], 'mat_materai_val'],
    'AR type' => ['ar-types', ['ar_type_code' => 'TRD', 'ar_type_desc' => 'Trade'], 'ar_type_code'],
]);
