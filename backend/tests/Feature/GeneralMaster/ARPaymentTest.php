<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Passport\Passport;

uses(LazilyRefreshDatabase::class);

beforeEach(fn () => Passport::actingAs(User::factory()->create()));

test('AR payment saves details from templates and protects used templates', function () {
    $template = ['filter_id' => 'BANK', 'title' => 'Bank', 'seq' => 1, 'show' => 'Y'];
    $templateId = $this->postJson('/api/ar-payment-templates', $template)->assertCreated()->json('data.id');
    $this->getJson('/api/ar-payment-templates/export')->assertJsonPath('data.0.filter_id', 'BANK');

    $payment = ['ar_type' => 'TRD', 'pay_id' => 'CASH', 'pay_default' => 'Y', 'details' => [[...$template, 'parameter_3' => 'x']]];
    $id = $this->postJson('/api/ar-payments', $payment)->assertCreated()->assertJsonCount(1, 'data.details')->json('data.id');
    $this->postJson('/api/ar-payments', $payment)->assertUnprocessable()->assertJsonValidationErrors('pay_id');

    $this->putJson("/api/ar-payments/{$id}", [...$payment, 'pay_id' => 'TUNAI'])->assertOk()->assertJsonPath('data.details.0.pay_id', 'TUNAI');
    $this->postJson('/api/ar-payments/import', ['rows' => [['ar_type' => 'TRD', 'pay_id' => 'TUNAI', 'description' => 'Cash']]])->assertOk();
    $this->getJson('/api/ar-payments?search=cash')->assertJsonPath('total', 1)->assertJsonCount(1, 'data.0.details');

    $this->deleteJson("/api/ar-payment-templates/{$templateId}")->assertUnprocessable();
    $this->deleteJson("/api/ar-payments/{$id}")->assertOk();
    $this->deleteJson("/api/ar-payment-templates/{$templateId}")->assertOk();
    $this->assertDatabaseCount('gm_ar_payment_d', 0);
});
