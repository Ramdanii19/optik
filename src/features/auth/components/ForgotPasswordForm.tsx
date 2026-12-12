"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import FormField from "@/components/custom-ui/FormField";
import { ArrowLeft, ArrowRight, Clock3, LoaderCircle, Mail } from "lucide-react";
import { requestPasswordReset } from "@/services/userService";

export default function ForgotPasswordForm() {
  const [notice, setNotice] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setNotice("");
    setEmailError("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();

    if (!email) {
      setEmailError("Email wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Masukkan alamat email yang valid.");
      return;
    }

    setLoading(true);
    try {
      const message = await requestPasswordReset(email);
      setNotice(message);
    } catch (error) {
      setEmailError(
        error instanceof Error
          ? error.message
          : "Permintaan reset kata sandi gagal."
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
          Lupa Kata Sandi
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Masukkan email akun Anda. Kami akan memproses tautan untuk membuat kata
          sandi baru.
        </p>
      </header>

      <form className="space-y-4" noValidate onSubmit={handleSubmit}>
        <FormField
          autoComplete="email"
          endAdornment={
            <Mail aria-hidden="true" className="size-4 text-muted-foreground" />
          }
          error={emailError}
          label="Email"
          name="email"
          onChange={() => {
            setEmailError("");
            setNotice("");
          }}
          placeholder="contoh: rina.wulandari@gmail.com"
          required
          type="email"
        />

        <div
          className="flex items-start gap-2 rounded-xl border border-primary/15 bg-primary/5 p-3 text-xs leading-5 text-primary"
          role="note"
        >
          <Clock3 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>Tautan berlaku selama 30 menit. Periksa juga folder spam.</p>
        </div>

        <Button
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm hover:bg-primary-hover"
          disabled={loading}
          type="submit"
        >
          {loading ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Memproses...
            </>
          ) : (
            <>
              Kirim tautan reset
              <ArrowRight aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs font-medium text-muted-foreground">
        Ingat kata sandi?{" "}
        <Link
          className="font-semibold text-primary hover:text-primary-hover"
          href="/login"
        >
          Masuk
        </Link>
      </p>

      {notice && (
        <Alert className="mt-4 border-emerald-200 bg-emerald-50 px-3 py-2 text-center" role="status">
          <AlertDescription className="text-xs text-emerald-800">
            {notice}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
