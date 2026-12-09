<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Laravel\Passport\ClientRepository;

uses(LazilyRefreshDatabase::class);

test('a user can log in, access their profile and revoke their token', function () {
    $user = User::factory()->create();
    app(ClientRepository::class)->createPersonalAccessGrantClient('Test', 'users');

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'password',
    ])->assertOk()->assertJsonPath('user.id', $user->id);

    $token = $response->json('token');
    expect($token)->toBeString()->not->toBeEmpty();

    $this->withToken($token)->getJson('/api/user')
        ->assertOk()->assertExactJson(['user' => $user->only(['id', 'name', 'email'])]);

    $this->withToken($token)->postJson('/api/logout')->assertOk();
    $this->assertDatabaseHas('oauth_access_tokens', ['user_id' => $user->id, 'revoked' => true]);
    Auth::forgetGuards();
    $this->withToken($token)->getJson('/api/user')->assertUnauthorized();
});

test('login rejects invalid credentials and incomplete input', function () {
    $user = User::factory()->create();

    $this->postJson('/api/login', ['email' => $user->email, 'password' => 'incorrect'])
        ->assertUnprocessable()->assertJsonValidationErrors('email');

    $this->postJson('/api/login', [])
        ->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);

    $this->postJson('/api/login', ['email' => ['invalid'], 'password' => 'password'])
        ->assertUnprocessable()->assertJsonValidationErrors('email');
});

test('protected endpoints reject unauthenticated requests', function () {
    $this->getJson('/api/user')->assertUnauthorized();
    $this->postJson('/api/logout')->assertUnauthorized();
    $this->get('/api/user')->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');
    $this->post('/api/logout')->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');
});

test('login attempts are rate limited', function () {
    $credentials = ['email' => 'nobody@example.com', 'password' => 'incorrect'];

    for ($attempt = 0; $attempt < 5; $attempt++) {
        $this->postJson('/api/login', $credentials)->assertUnprocessable();
    }

    $this->postJson('/api/login', $credentials)->assertTooManyRequests();
});
