"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import FormField from "@/components/custom-ui/FormField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { resetPassword } from "@/services/userService";

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tokenFromQuery = searchParams.get("token") ?? "";

  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setPasswordError("");
    setConfirmError("");
    setNotice("");

    const formData = new FormData(event.currentTarget);
    const token = String(formData.get("token") || tokenFromQuery).trim();
    const password = String(formData.get("password") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (!token) {
      setNotice("Token reset kata sandi tidak ditemukan pada tautan.");
      return;
    }
    if (password.length < 8) {
      setPasswordError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password.length > 72) {
      setPasswordError("Kata sandi maksimal 72 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setConfirmError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const message = await resetPassword(token, password);
      toast.success(message);
      router.replace("/login");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Gagal mengatur ulang kata sandi."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Link
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        href="/login"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Kembali ke Masuk
      </Link>

      <header className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Atur Ulang Kata Sandi
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Masukkan kata sandi baru untuk akun Optik ABC Anda.
        </p>
      </header>

      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        {!tokenFromQuery && (
          <FormField
            label="Token Reset"
            name="token"
            placeholder="Tempel token reset kata sandi"
            required
            type="text"
          />
        )}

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
              onClick={() => setShowPassword((v) => !v)}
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
          error={passwordError}
          label="Kata sandi baru"
          name="password"
          onChange={() => {
            setPasswordError("");
            setNotice("");
          }}
          placeholder="Minimal 8 karakter"
          required
          type={showPassword ? "text" : "password"}
        />

        <FormField
          autoComplete="new-password"
          error={confirmError}
          label="Konfirmasi kata sandi baru"
          name="confirmPassword"
          onChange={() => {
            setConfirmError("");
            setNotice("");
          }}
          placeholder="Ulangi kata sandi baru"
          required
          type={showPassword ? "text" : "password"}
        />

        <Button
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm hover:bg-primary-hover"
          disabled={loading}
          type="submit"
        >
          {loading ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Menyimpan...
            </>
          ) : (
            <>
              Simpan Kata Sandi Baru
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      {notice && (
        <Alert className="mt-4 border-rose-200 bg-rose-50 px-3 py-2 text-center" role="alert">
          <AlertDescription className="text-xs text-rose-800">
            {notice}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
