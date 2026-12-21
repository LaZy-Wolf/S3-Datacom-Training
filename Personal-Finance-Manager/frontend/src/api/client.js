const TOKEN_STORAGE_KEY = "kosh.accessToken";

let handleUnauthorized = () => {};

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function readStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function storeToken(token) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export function setUnauthorizedHandler(handler) {
  handleUnauthorized = handler;
}

function buildUrl(path, query) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") searchParams.set(key, value);
  }
  const queryString = searchParams.toString();
  return queryString ? `/api${path}?${queryString}` : `/api${path}`;
}

function readFieldErrors(detail) {
  if (!Array.isArray(detail)) return {};

  return detail.reduce((fieldErrors, problem) => {
    const fieldName = problem.loc?.at(-1);
    const message = problem.msg.replace(/^Value error, /, "");
    if (typeof fieldName === "string" && fieldName !== "body" && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = message;
    }
    return fieldErrors;
  }, {});
}

function readErrorMessage(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const firstProblem = detail[0];
    const isFieldProblem = typeof firstProblem.loc?.at(-1) === "string" && firstProblem.loc.at(-1) !== "body";
    if (!isFieldProblem) return firstProblem.msg.replace(/^Value error, /, "");
  }
  return "Please check the highlighted fields.";
}

async function sendRequest(path, { method = "GET", body, query } = {}) {
  const headers = {};
  const token = readStoredToken();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("We could not reach the server. Check your connection and try again.", 0);
  }

  if (response.status === 401 && token) handleUnauthorized();
  return response;
}

export async function apiRequest(path, options) {
  const response = await sendRequest(path, options);
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;
    throw new ApiError(readErrorMessage(detail), response.status, readFieldErrors(detail));
  }

  return data;
}

export async function downloadFile(path, query, fileName) {
  const response = await sendRequest(path, { query });
  if (!response.ok) throw new ApiError("The download failed. Please try again.", response.status);

  const fileUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = fileUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(fileUrl);
}
