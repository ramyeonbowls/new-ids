<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Passport\Passport;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    DB::statement('PRAGMA foreign_keys = ON');
    Passport::actingAs(User::factory()->create());
});

test('journal type, batch source, and AR general parameter support CRUD', function () {
    $this->postJson('/api/gl-journal-types', ['jtc_journal_type' => 'ARJ', 'jtc_journal_type_description' => 'AR Journal'])
        ->assertCreated();
    $this->postJson('/api/gl-batch-sources', ['bsc_batch_source' => 'ARS', 'bsc_batch_source_description' => 'AR Source', 'bsc_executing_password' => 'secret'])
        ->assertCreated();
    $this->getJson('/api/gl-batch-sources/export')->assertOk()->assertJsonMissingPath('data.0.bsc_executing_password');

    $id = $this->postJson('/api/ar-general-parameters', [
        'gp_entity' => 'E1',
        'gp_branch' => 'B1',
        'gp_batch_source' => 'ARS',
        'gp_journal_type' => 'ARJ',
    ])->assertCreated()->json('data.id');

    $this->putJson("/api/ar-general-parameters/{$id}", ['gp_entity' => 'E1', 'gp_branch' => 'B1', 'gp_max_diff_decimal' => 1.5])
        ->assertOk()
        ->assertJsonPath('data.gp_batch_source', 'ARS');
    $this->getJson('/api/ar-general-parameters')->assertOk()->assertJsonPath('total', 1);
    $this->getJson('/api/ar-general-parameters/export')->assertOk()->assertJsonPath('data.0.gp_entity', 'E1');
    $this->deleteJson("/api/ar-general-parameters/{$id}")->assertOk();
});

test('AR general parameter import updates by entity and branch', function () {
    $row = ['gp_entity' => 'E1', 'gp_branch' => 'B1'];

    $this->postJson('/api/ar-general-parameters/import', ['rows' => [$row]])->assertOk();
    $this->postJson('/api/ar-general-parameters/import', ['rows' => [[...$row, 'gp_region' => 'R1']]])->assertOk();

    $this->assertDatabaseCount('ar_general_parameter', 1);
    $this->assertDatabaseHas('ar_general_parameter', ['gp_region' => 'R1']);
});

test('AR general parameter rejects unknown references', function () {
    $this->postJson('/api/ar-general-parameters', ['gp_entity' => 'E1', 'gp_branch' => 'B1', 'gp_batch_source' => 'XXX'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('gp_batch_source');
});
