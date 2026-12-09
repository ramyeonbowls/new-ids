export type User = {
  id: number
  name: string
  email: string
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) return false
  return (
    "id" in value &&
    typeof value.id === "number" &&
    "name" in value &&
    typeof value.name === "string" &&
    "email" in value &&
    typeof value.email === "string"
  )
}

async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(path, {
      ...options,
      headers: { Accept: "application/json", ...options.headers },
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error
    throw new Error("Could not connect to the server. Check your connection.", { cause: error })
  }

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    let message = "Request failed. Please try again."
    if (response.status === 422) message = "Invalid email or password."
    if (response.status === 429) message = "Too many attempts. Please try again later."
    if (
      response.status === 422 &&
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      message = data.message
    }
    throw new ApiError(message, response.status)
  }
  return data
}

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  const data = await request("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (
    typeof data !== "object" ||
    data === null ||
    !("token" in data) ||
    typeof data.token !== "string" ||
    !data.token ||
    !("user" in data) ||
    !isUser(data.user)
  ) {
    throw new Error("The server returned an invalid login response.")
  }
  return { token: data.token, user: data.user }
}

export async function getUser(token: string, signal?: AbortSignal): Promise<User> {
  const data = await request("/api/user", { headers: { Authorization: `Bearer ${token}` }, signal })
  if (typeof data !== "object" || data === null || !("user" in data) || !isUser(data.user)) {
    throw new Error("The server returned an invalid account response.")
  }
  return data.user
}

export async function logout(token: string): Promise<void> {
  await request("/api/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } })
}
