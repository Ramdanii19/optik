
export type UserRole = "admin" | "customer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthSession {
  token: string;
  user: AuthUser;
}

interface DemoAccount extends AuthUser {
  password: string;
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

// Akun dummy khusus development.
// Bukan akun autentikasi production.
const demoAccounts: DemoAccount[] = [
  {
    id: "ADMIN-001",
    name: "Admin Toko",
    email: "admin@example.com",
    password: "AdminDemo123",
    role: "admin",
  },
  {
    id: "USER-001",
    name: "Pelanggan Demo",
    email: "user@example.com",
    password: "UserDemo123",
    role: "customer",
  },
];

function ensureDevelopment() {
  if (process.env.NODE_ENV !== "development") {
    throw new Error(
      "Autentikasi demo hanya tersedia dalam mode development."
    );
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

function getLoginError(response: Response, payload: unknown): AuthApiError {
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
      "Layanan login sedang bermasalah. Coba beberapa saat lagi.",
      response.status,
      fieldErrors
    );
  }

  return new AuthApiError(
    message ?? "Login gagal. Periksa kembali data Anda.",
    response.status,
    fieldErrors
  );
}

export async function loginUser({
  email,
  password,
}: LoginPayload): Promise<AuthUser> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  let loginUrl: string;
  try {
    const baseUrl = new URL(apiBaseUrl);
    if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") {
      throw new Error("Invalid API protocol");
    }
    loginUrl = `${apiBaseUrl}/api/auth/login`;
  } catch {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL tidak valid.");
  }

  let response: Response;
  try {
    response = await fetch(loginUrl, {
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
    if (!response.ok) throw getLoginError(response, null);
    throw new Error("Respons login dari server tidak valid.");
  }

  if (!response.ok) {
    throw getLoginError(response, payload);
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
    throw new Error("Format respons login dari server tidak sesuai.");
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
  } catch {
    throw new Error(
      "Login berhasil, tetapi sesi tidak dapat disimpan di browser. Periksa pengaturan penyimpanan browser Anda."
    );
  }

  return user;
}

export async function registerUser({
  email,
  password,
}: RegisterPayload): Promise<AuthUser> {
  ensureDevelopment();

  const normalizedEmail =
    email.trim().toLowerCase();

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      normalizedEmail
    )
  ) {
    throw new Error(
      "Format email tidak valid."
    );
  }

  if (password.length < 8) {
    throw new Error(
      "Kata sandi minimal 8 karakter."
    );
  }

  const existingAccount =
    demoAccounts.some(
      (item) =>
        item.email === normalizedEmail
    );

  if (existingAccount) {
    throw new Error(
      "Email sudah terdaftar."
    );
  }

  // Registrasi simulasi.
  // Tidak menyimpan password pengguna.
  const user: AuthUser = {
    id: crypto.randomUUID(),
    name: normalizedEmail.split("@")[0],
    email: normalizedEmail,
    role: "customer",
  };

  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(user)
  );

  return user;
}

export function getCurrentUser(): AuthUser | null {
  if (typeof window === "undefined") return null;

  const authSession = readStoredAuthSession();
  if (authSession) return authSession.user;

  if (process.env.NODE_ENV !== "development") return null;

  try {
    const session =
      sessionStorage.getItem(SESSION_KEY);

    if (!session) return null;

    const user: unknown = JSON.parse(session);
    return isAuthUser(user) ? user : null;
  } catch {
    return null;
  }
}

export function getAuthToken(): string | null {
  return readStoredAuthSession()?.token ?? null;
}

export function logoutUser(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  }
}
