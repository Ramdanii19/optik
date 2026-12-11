
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import FormField from "@/components/custom-ui/FormField";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  LoaderCircle,
} from "lucide-react";

import GoogleSignInIcon from "./GoogleSignInIcon";

import { AuthApiError, loginUser } from "@/services/userService";

export default function LoginForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] =
    useState(false);

  const [notice, setNotice] = useState("");

  const [emailError, setEmailError] = useState("");

  const [passwordError, setPasswordError] = useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setNotice("");
    setEmailError("");
    setPasswordError("");

    const formData =
      new FormData(event.currentTarget);

    const email = String(
      formData.get("email") || ""
    ).trim();

    const password = String(
      formData.get("password") || ""
    );

    let hasValidationError = false;
    if (!email) {
      setEmailError("Email wajib diisi.");
      hasValidationError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Masukkan alamat email yang valid.");
      hasValidationError = true;
    }

    if (!password) {
      setPasswordError("Kata sandi wajib diisi.");
      hasValidationError = true;
    }

    if (hasValidationError) return;

    setLoading(true);

    try {
      const user = await loginUser({
        email,
        password,
      });

      if (user.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace("/");
      }
    } catch (error) {
      if (error instanceof AuthApiError) {
        setEmailError(error.fieldErrors.email ?? "");
        setPasswordError(error.fieldErrors.password ?? "");
      }
      setNotice(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat masuk."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <header className="mb-8 text-center">
        <h1
          className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          id="login-heading"
        >
          Masuk Akun
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Masuk untuk melihat hasil Face Match
          dan status pesanan Anda
        </p>
      </header>

      <form
        aria-labelledby="login-heading"
        className="space-y-4"
        noValidate
        onSubmit={handleSubmit}
      >
        <FormField
          autoComplete="email"
          endAdornment={
            <Mail
              aria-hidden="true"
              className="size-4 text-muted-foreground"
            />
          }
          label="Email"
          name="email"
          placeholder="contoh: rina.wulandari@gmail.com"
          autoCapitalize="none"
          autoCorrect="off"
          error={emailError}
          required
          type="email"
          onChange={() => {
            setEmailError("");
            setNotice("");
          }}
        />

        <div>
          <FormField
            autoComplete="current-password"
            endAdornment={
              <Button
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                aria-pressed={showPassword}
                className="text-muted-foreground"
                onClick={() =>
                  setShowPassword(
                    (visible) => !visible
                  )
                }
                type="button"
                size="icon-sm"
                variant="ghost"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" />
                ) : (
                  <Eye aria-hidden="true" />
                )}
              </Button>
            }
            label="Kata sandi"
            name="password"
            placeholder="Masukkan kata sandi"
            error={passwordError}
            required
            type={
              showPassword
                ? "text"
                : "password"
            }
            onChange={() => {
              setPasswordError("");
              setNotice("");
            }}
          />

          <div className="mt-1.5 text-right">
            <Link
              className="text-xs font-medium text-primary hover:text-primary-hover"
              href="/forgot-password"
            >
              Lupa kata sandi?
            </Link>
          </div>
        </div>

        <Button
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm hover:bg-primary-hover"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />

              Memproses...
            </>
          ) : (
            <>
              Masuk

              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs font-medium text-muted-foreground">
        Belum punya akun?{" "}

        <Link
          className="font-semibold text-primary hover:text-primary-hover"
          href="/register"
        >
          Daftar
        </Link>
      </p>

      <div className="my-4 flex items-center gap-3">
        <Separator className="flex-1" />

        <span className="text-[10px] font-medium text-subtle">
          ATAU
        </span>

        <Separator className="flex-1" />
      </div>

      <Button
        className="h-11 w-full rounded-xl border-border-light bg-surface text-xs font-medium text-ink hover:bg-surface-subtle"
        onClick={() =>
          setNotice(
            "Login dengan Google belum dikonfigurasi."
          )
        }
        type="button"
        variant="outline"
      >
        <GoogleSignInIcon />

        Masuk dengan Google
      </Button>

      {notice && (
        <Alert
          className="mt-4 border-border bg-muted px-3 py-2 text-center"
          role="status"
        >
          <AlertDescription className="text-xs text-muted-foreground">
            {notice}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
