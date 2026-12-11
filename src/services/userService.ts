
export type UserRole = "admin" | "customer";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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

export async function loginUser({
  email,
  password,
}: LoginPayload): Promise<AuthUser> {
  ensureDevelopment();

  const normalizedEmail =
    email.trim().toLowerCase();

  const account = demoAccounts.find(
    (item) =>
      item.email === normalizedEmail &&
      item.password === password
  );

  if (!account) {
    throw new Error(
      "Email atau kata sandi tidak sesuai."
    );
  }

  const user: AuthUser = {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
  };

  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(user)
  );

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
  if (
    typeof window === "undefined" ||
    process.env.NODE_ENV !== "development"
  ) {
    return null;
  }

  try {
    const session =
      sessionStorage.getItem(SESSION_KEY);

    if (!session) return null;

    const user = JSON.parse(session);

    if (
      typeof user.id !== "string" ||
      typeof user.name !== "string" ||
      typeof user.email !== "string" ||
      !["admin", "customer"].includes(user.role)
    ) {
      return null;
    }

    return user as AuthUser;
  } catch {
    return null;
  }
}

export function logoutUser(): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SESSION_KEY);
  }
}
