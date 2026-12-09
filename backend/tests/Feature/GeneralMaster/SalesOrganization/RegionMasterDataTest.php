<?php

use App\Models\GeneralMaster\SalesOrganization\Region;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Passport\ClientRepository;

uses(LazilyRefreshDatabase::class);

test('regions support paginated reads and authenticated CRUD', function () {
    $user = User::factory()->create();
    app(ClientRepository::class)->createPersonalAccessGrantClient('Region Test', 'users');

    $login = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);
    $token = $login->assertOk()->json('token');

    $this->withToken($token)->getJson('/api/regions')->assertOk()
        ->assertJsonStructure(['data', 'current_page', 'last_page', 'per_page', 'total']);

    $created = $this->withToken($token)->postJson('/api/regions', [
        'rg_region_code' => 'REG-001',
        'rg_region_desc' => 'North Region',
        'rg_region_short' => 'North',
        'rg_pin' => '12345',
    ])->assertCreated()->assertJsonPath('data.rg_region_code', 'REG-001');

    $region = Region::query()->where('rg_region_code', 'REG-001')->firstOrFail();

    $this->withToken($token)->putJson("/api/regions/{$region->id}", [
        'rg_region_code' => 'REG-001',
        'rg_region_desc' => 'Updated Region',
        'rg_region_short' => 'North',
        'rg_pin' => '54321',
    ])->assertOk()->assertJsonPath('data.rg_region_desc', 'Updated Region');

    $this->withToken($token)->deleteJson("/api/regions/{$region->id}")
        ->assertOk()->assertJsonPath('message', 'Region deleted successfully.');

    $this->assertDatabaseMissing('gm_org_region', ['id' => $region->id]);
});
