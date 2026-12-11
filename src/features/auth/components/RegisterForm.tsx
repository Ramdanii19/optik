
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

import { AuthApiError, registerUser } from "@/services/userService";

export default function RegisterForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [notice, setNotice] = useState("");

  const [emailError, setEmailError] = useState("");

  const [passwordError, setPasswordError] = useState("");

  const [confirmPasswordError, setConfirmPasswordError] =
    useState("");

  const [termsError, setTermsError] = useState("");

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
    setConfirmPasswordError("");
    setTermsError("");

    const formData =
      new FormData(event.currentTarget);

    const email = String(
      formData.get("email") || ""
    ).trim();

    const password = String(
      formData.get("password") || ""
    );

    const confirmPassword = String(
      formData.get("confirmPassword") || ""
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
    } else if (password.length < 8) {
      setPasswordError("Kata sandi minimal 8 karakter.");
      hasValidationError = true;
    } else if (password.length > 72) {
      setPasswordError("Kata sandi maksimal 72 karakter.");
      hasValidationError = true;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Konfirmasi kata sandi wajib diisi.");
      hasValidationError = true;
    } else if (password !== confirmPassword) {
      setConfirmPasswordError("Konfirmasi kata sandi tidak cocok.");
      hasValidationError = true;
    }

    if (formData.get("terms") !== "on") {
      setTermsError("Anda harus menyetujui ketentuan layanan.");
      hasValidationError = true;
    }

    if (hasValidationError) return;

    setLoading(true);

    try {
      await registerUser({
        email,
        password,
      });

      router.replace("/");
    } catch (error) {
      if (error instanceof AuthApiError) {
        setEmailError(
          error.fieldErrors.email ??
            (error.status === 409 ? error.message : "")
        );
        setPasswordError(error.fieldErrors.password ?? "");
      }
      setNotice(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mendaftar."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <header className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Daftar Akun
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Buat akun untuk menyimpan hasil
          Face Match dan memesan kacamata.
        </p>
      </header>

      <form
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

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            autoComplete="new-password"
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
                size="icon-sm"
                type="button"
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
            minLength={8}
            maxLength={72}
            name="password"
            placeholder="Kata sandi"
            error={passwordError}
            required
            type={
              showPassword
                ? "text"
                : "password"
            }
            onChange={() => {
              setPasswordError("");
              setConfirmPasswordError("");
              setNotice("");
            }}
          />

          <FormField
            autoComplete="new-password"
            endAdornment={
              <Button
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
                aria-pressed={
                  showConfirmPassword
                }
                className="text-muted-foreground"
                onClick={() =>
                  setShowConfirmPassword(
                    (visible) => !visible
                  )
                }
                size="icon-sm"
                type="button"
                variant="ghost"
              >
                {showConfirmPassword ? (
                  <EyeOff aria-hidden="true" />
                ) : (
                  <Eye aria-hidden="true" />
                )}
              </Button>
            }
            label="Konfirmasi kata sandi"
            minLength={8}
            maxLength={72}
            name="confirmPassword"
            placeholder="Ulangi kata sandi"
            error={confirmPasswordError}
            required
            type={
              showConfirmPassword
                ? "text"
                : "password"
            }
            onChange={() => {
              setConfirmPasswordError("");
              setNotice("");
            }}
          />
        </div>

        <p className="-mt-2 text-xs text-muted-foreground">
          8-72 karakter.
        </p>

        <label className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <input
            className="mt-1 size-4 shrink-0 accent-primary"
            aria-describedby={termsError ? "terms-error" : undefined}
            aria-invalid={termsError ? true : undefined}
            name="terms"
            required
            type="checkbox"
            onChange={() => {
              setTermsError("");
              setNotice("");
            }}
          />

          <span>
            Saya menyetujui{" "}

            <Link
              className="font-medium text-primary underline-offset-2 hover:underline"
              href="/terms"
            >
              Ketentuan Layanan
            </Link>

            {" "}dan{" "}

            <Link
              className="font-medium text-primary underline-offset-2 hover:underline"
              href="/privacy"
            >
              Kebijakan Privasi
            </Link>

            {" "}Optik ABC.
          </span>
        </label>

        {termsError && (
          <p className="text-xs text-destructive" id="terms-error" role="alert">
            {termsError}
          </p>
        )}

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
              Daftar Sekarang

              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs font-medium text-muted-foreground">
        Sudah punya akun?{" "}

        <Link
          className="font-semibold text-primary hover:text-primary-hover"
          href="/login"
        >
          Masuk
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
            "Pendaftaran dengan Google belum dikonfigurasi."
          )
        }
        type="button"
        variant="outline"
      >
        <GoogleSignInIcon />

        Daftar dengan Google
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
