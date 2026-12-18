
export type UserRole = "admin" | "customer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthProfile extends AuthUser {
  phone: string | null;
  createdAt: string | null;
}

interface AuthSession {
  token: string;
  user: AuthUser;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  email: string;
  password: string;
}

const SESSION_KEY = "optik-demo-session";
const AUTH_SESSION_KEY = "optik-auth-session";
const AUTH_CHANGE_EVENT = "optik:auth-change";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let cachedUserSession: string | null | undefined;
let cachedUser: AuthUser | null = null;

export class AuthApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = "AuthApiError";
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function isAuthUser(value: unknown): value is AuthUser {
  const user = asRecord(value);

  return Boolean(
    user &&
      typeof user.id === "string" &&
      typeof user.name === "string" &&
      typeof user.email === "string" &&
      (user.role === "admin" || user.role === "customer")
  );
}

function readStoredAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!stored) return null;

    const session = asRecord(JSON.parse(stored));
    if (
      !session ||
      typeof session.token !== "string" ||
      !session.token ||
      !isAuthUser(session.user)
    ) {
      return null;
    }

    return { token: session.token, user: session.user };
  } catch {
    return null;
  }
}

function notifyAuthChange() {
  cachedUserSession = undefined;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function subscribeToAuthChanges(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const handleStorageChange = () => {
    cachedUserSession = undefined;
    onChange();
  };

  window.addEventListener(AUTH_CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorageChange);

  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorageChange);
  };
}

function getAuthError(response: Response, payload: unknown): AuthApiError {
  const body = asRecord(payload);
  const error = asRecord(body?.error);
  const details = asRecord(error?.details);
  const message =
    typeof error?.message === "string" ? error.message : undefined;
  const fieldErrors: Record<string, string> = {};

  if (Array.isArray(details?.fields)) {
    for (const field of details.fields) {
      const item = asRecord(field);
      if (
        item &&
        typeof item.field === "string" &&
        typeof item.message === "string"
      ) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  if (response.status === 401) {
    return new AuthApiError(
      message ?? "Email atau kata sandi salah.",
      response.status,
      fieldErrors
    );
  }

  if (response.status === 409) {
    return new AuthApiError(
      message ?? "Email sudah terdaftar. Silakan masuk.",
      response.status,
      fieldErrors
    );
  }

  if (response.status === 422) {
    return new AuthApiError(
      message ?? "Periksa kembali data yang Anda masukkan.",
      response.status,
      fieldErrors
    );
  }

  if (response.status === 429) {
    return new AuthApiError(
      message ?? "Terlalu banyak percobaan masuk. Coba lagi nanti.",
      response.status,
      fieldErrors
    );
  }

  if (response.status >= 500) {
    return new AuthApiError(
      "Layanan autentikasi sedang bermasalah. Coba beberapa saat lagi.",
      response.status,
      fieldErrors
    );
  }

  return new AuthApiError(
    message ?? "Permintaan autentikasi gagal. Periksa kembali data Anda.",
    response.status,
    fieldErrors
  );
}

async function requestAuth(
  endpoint: "login" | "register",
  { email, password }: LoginPayload
): Promise<AuthSession> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  let requestUrl: string;
  try {
    const baseUrl = new URL(apiBaseUrl);
    if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") {
      throw new Error("Invalid API protocol");
    }
    requestUrl = `${apiBaseUrl}/api/auth/${endpoint}`;
  } catch {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL tidak valid.");
  }

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (!response.ok) throw getAuthError(response, null);
    throw new Error("Respons autentikasi dari server tidak valid.");
  }

  if (!response.ok) {
    throw getAuthError(response, payload);
  }

  const body = asRecord(payload);
  const responseUser = asRecord(body?.user);
  const role = responseUser?.role;
  if (
    typeof body?.token !== "string" ||
    !body.token ||
    !responseUser ||
    typeof responseUser?.id !== "string" ||
    typeof responseUser.email !== "string" ||
    (role !== "ADMIN" && role !== "CUSTOMER") ||
    (responseUser.name !== null && typeof responseUser.name !== "string")
  ) {
    throw new Error("Format respons autentikasi dari server tidak sesuai.");
  }

  const user: AuthUser = {
    id: responseUser.id,
    name:
      typeof responseUser.name === "string"
        ? responseUser.name
        : responseUser.email.split("@")[0],
    email: responseUser.email,
    role: role === "ADMIN" ? "admin" : "customer",
  };

  try {
    window.sessionStorage.setItem(
      AUTH_SESSION_KEY,
      JSON.stringify({ token: body.token, user })
    );
    window.sessionStorage.removeItem(SESSION_KEY);
    notifyAuthChange();
  } catch {
    throw new Error(
      "Autentikasi berhasil, tetapi sesi tidak dapat disimpan di browser. Periksa pengaturan penyimpanan browser Anda."
    );
  }

  return { token: body.token, user };
}

export async function loginUser({
  email,
  password,
}: LoginPayload): Promise<AuthUser> {
  const session = await requestAuth("login", { email, password });
  return session.user;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string;
}

async function requestAuthProfile(
  signal?: AbortSignal,
  changes?: UpdateProfilePayload
): Promise<AuthProfile> {
  const token = getAuthToken();
  if (!token) {
    throw new AuthApiError("Sesi login tidak ditemukan. Silakan masuk kembali.", 401);
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  let profileUrl: string;
  try {
    const baseUrl = new URL(apiBaseUrl);
    if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") {
      throw new Error("Invalid API protocol");
    }
    profileUrl = `${apiBaseUrl}/api/auth/me`;
  } catch {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL tidak valid.");
  }

  let response: Response;
  try {
    response = await fetch(profileUrl, {
      method: changes ? "PATCH" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(changes && {
          "Content-Type": "application/json",
        }),
      },
      ...(changes && {
        body: JSON.stringify(changes),
      }),
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (response.status === 401) {
      throw new AuthApiError("Sesi login telah berakhir. Silakan masuk kembali.", 401);
    }
    if (!response.ok) throw getAuthError(response, null);
    throw new Error("Respons profil dari server tidak valid.");
  }

  if (response.status === 401) {
    const body = asRecord(payload);
    const error = asRecord(body?.error);
    throw new AuthApiError(
      typeof error?.message === "string"
        ? error.message
        : "Sesi login telah berakhir. Silakan masuk kembali.",
      401
    );
  }
  if (!response.ok) throw getAuthError(response, payload);

  const body = asRecord(payload);
  const profile = asRecord(body?.user);
  const role = profile?.role;
  if (
    !profile ||
    typeof profile.id !== "string" ||
    typeof profile.email !== "string" ||
    (profile.name !== null && typeof profile.name !== "string") ||
    (role !== "ADMIN" && role !== "CUSTOMER") ||
    (profile.createdAt !== undefined &&
      profile.createdAt !== null &&
      typeof profile.createdAt !== "string")
  ) {
    throw new Error("Format profil dari server tidak sesuai.");
  }

  return {
    id: profile.id,
    name:
      typeof profile.name === "string"
        ? profile.name
        : profile.email.split("@")[0],
    email: profile.email,
    phone: typeof profile.phone === "string" ? profile.phone : null,
    role: role === "ADMIN" ? "admin" : "customer",
    createdAt:
      typeof profile.createdAt === "string" ? profile.createdAt : null,
  };
}

export async function fetchAuthProfile(
  signal?: AbortSignal
): Promise<AuthProfile> {
  return requestAuthProfile(signal);
}

export async function updateAuthProfile(
  changes: UpdateProfilePayload
): Promise<AuthProfile> {
  const session = readStoredAuthSession();

  if (!session) {
    throw new AuthApiError(
      "Sesi login tidak ditemukan. Silakan masuk kembali.",
      401
    );
  }

  const updated = await requestAuthProfile(undefined, changes);
  const activeSession = readStoredAuthSession();

  if (
    !activeSession ||
    activeSession.token !== session.token ||
    activeSession.user.id !== updated.id
  ) {
    throw new AuthApiError(
      "Sesi login telah berubah. Silakan masuk kembali.",
      401
    );
  }

  const user: AuthUser = {
    id: updated.id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
  };

  try {
    window.sessionStorage.setItem(
      AUTH_SESSION_KEY,
      JSON.stringify({
        token: activeSession.token,
        user,
      })
    );

    notifyAuthChange();
  } catch {
    // Profil sudah tersimpan di backend.
    // Sesi dapat diperbarui dengan login kembali.
  }

  return updated;
}

export async function registerUser({
  email,
  password,
}: RegisterPayload): Promise<AuthUser> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error("Format email tidak valid.");
  }
  if (password.length < 8) {
    throw new Error("Kata sandi minimal 8 karakter.");
  }
  if (password.length > 72) {
    throw new Error("Kata sandi maksimal 72 karakter.");
  }

  const session = await requestAuth("register", {
    email: normalizedEmail,
    password,
  });
  return session.user;
}

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null;

  let storedAuthSession: string | null;
  let storedLegacySession: string | null;
  try {
    storedAuthSession = window.sessionStorage.getItem(AUTH_SESSION_KEY);
    storedLegacySession =
      process.env.NODE_ENV === "development"
        ? window.sessionStorage.getItem(SESSION_KEY)
        : null;
  } catch {
    cachedUserSession = null;
    cachedUser = null;
    return null;
  }
  const storedSession = storedAuthSession ?? storedLegacySession;
  if (storedSession === cachedUserSession) return cachedUser;

  cachedUserSession = storedSession;
  cachedUser = null;
  if (!storedSession) return null;
  try {
    const stored: unknown = JSON.parse(storedSession);
    if (storedAuthSession) {
      const session = asRecord(stored);
      if (
        session &&
        typeof session.token === "string" &&
        session.token &&
        isAuthUser(session.user)
      ) {
        cachedUser = session.user;
      }
    } else if (isAuthUser(stored)) {
      cachedUser = stored;
    }
  } catch {
    cachedUser = null;
  }

  return cachedUser;
}

export function getAuthToken(): string | null {
  return readStoredAuthSession()?.token ?? null;
}

export function logoutUser(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    notifyAuthChange();
  }
}

export async function requestPasswordReset(email: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error("Masukkan alamat email yang valid.");
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalizedEmail }),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {}

  if (!response.ok) {
    throw getAuthError(response, payload);
  }

  const body = asRecord(payload);
  return typeof body?.message === "string"
    ? body.message
    : "Jika email terdaftar, tautan untuk mengatur ulang kata sandi sudah dikirim.";
}

export async function resetPassword(
  token: string,
  password: string
): Promise<string> {
  if (!token.trim()) {
    throw new Error("Token reset kata sandi tidak ditemukan.");
  }
  if (password.length < 8) {
    throw new Error("Kata sandi minimal 8 karakter.");
  }
  if (password.length > 72) {
    throw new Error("Kata sandi maksimal 72 karakter.");
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.trim(), password }),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {}

  if (!response.ok) {
    throw getAuthError(response, payload);
  }

  const body = asRecord(payload);
  return typeof body?.message === "string"
    ? body.message
    : "Kata sandi berhasil diubah. Silakan masuk.";
}
