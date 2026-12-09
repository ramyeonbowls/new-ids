import assert from "node:assert/strict"
import { afterEach, test } from "node:test"

import { ApiError, getUser, login, logout } from "../src/lib/auth.ts"

const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })

test("login posts credentials and returns the token and user", async () => {
  const user = { id: 1, name: "Test", email: "test@example.com" }
  globalThis.fetch = async (path, options) => {
    assert.equal(path, "/api/login")
    assert.equal(options.method, "POST")
    assert.deepEqual(JSON.parse(options.body), { email: user.email, password: "password" })
    return Response.json({ token: "token", user })
  }
  assert.deepEqual(await login(user.email, "password"), { token: "token", user })
})

test("invalid credentials and rate limiting surface errors", async () => {
  globalThis.fetch = async () => Response.json({ message: "The email or password is incorrect." }, { status: 422 })
  await assert.rejects(login("test@example.com", "wrong"), (error) => error instanceof ApiError && error.status === 422 && error.message === "The email or password is incorrect.")
  globalThis.fetch = async () => Response.json({ message: "Too Many Attempts." }, { status: 429 })
  await assert.rejects(login("test@example.com", "wrong"), /Too many attempts/)
})

test("authenticated requests send the bearer token and report expired sessions", async () => {
  globalThis.fetch = async (path, options) => {
    assert.equal(options.headers.Authorization, "Bearer token")
    if (path === "/api/user") return Response.json({ message: "Unauthenticated." }, { status: 401 })
    assert.equal(path, "/api/logout")
    assert.equal(options.method, "POST")
    return Response.json({ message: "Signed out successfully." })
  }
  await assert.rejects(getUser("token"), (error) => error instanceof ApiError && error.status === 401)
  await logout("token")
})

test("malformed success responses and network failures are reported", async () => {
  globalThis.fetch = async () => Response.json({ token: "token" })
  await assert.rejects(login("test@example.com", "password"), /invalid login response/)
  globalThis.fetch = async () => { throw new TypeError("network error") }
  await assert.rejects(getUser("token"), /Could not connect to the server/)
})
