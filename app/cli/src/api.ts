import { getApiBaseUrl } from "./config.js";

async function request(path: string, options: RequestInit = {}) {
  const url = `${getApiBaseUrl()}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {})
      }
    });
  } catch {
    throw new Error(`Cannot reach API at ${getApiBaseUrl()}. Start the server first.`);
  }

  const text = await response.text();
  const body = text ? safeJson(text) : null;

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "error" in body
        ? String((body as { error: string }).error)
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return body;
}

function safeJson(value: string): unknown {
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return { raw: value };
  }
}

export async function createUser(payload: {
  first_name: string;
  last_name?: string;
  age: number;
  email: string;
}) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function listUsers() {
  return request("/users");
}

export async function getUser(id: number) {
  return request(`/users/${id}`);
}

export async function updateUser(
  id: number,
  payload: { first_name?: string; last_name?: string; age?: number; email?: string }
) {
  return request(`/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export async function deleteUser(id: number) {
  return request(`/users/${id}`, {
    method: "DELETE"
  });
}
