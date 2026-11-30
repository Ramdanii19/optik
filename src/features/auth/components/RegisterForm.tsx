"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import FormField from "@/components/custom-ui/FormField";
import { ArrowRight, Eye, EyeOff, Mail } from "lucide-react";
import GoogleSignInIcon from "./GoogleSignInIcon";

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    if (formData.get("password") !== formData.get("confirmPassword")) {
      setNotice("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setNotice("Layanan pendaftaran belum terhubung. Data Anda belum dikirim.");
  }

  return (
    <div>
      <header className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Daftar Akun
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Buat akun untuk menyimpan hasil Face Match dan memesan kacamata.
        </p>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <FormField
          autoComplete="email"
          endAdornment={
            <Mail aria-hidden="true" className="size-4 text-muted-foreground" />
          }
          label="Email"
          name="email"
          placeholder="contoh: rina.wulandari@gmail.com"
          required
          type="email"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            autoComplete="new-password"
            endAdornment={
              <Button
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                aria-pressed={showPassword}
                className="text-muted-foreground"
                onClick={() => setShowPassword((visible) => !visible)}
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
            name="password"
            placeholder="Kata sandi"
            required
            type={showPassword ? "text" : "password"}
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
                aria-pressed={showConfirmPassword}
                className="text-muted-foreground"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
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
            name="confirmPassword"
            placeholder="Ulangi kata sandi"
            required
            type={showConfirmPassword ? "text" : "password"}
          />
        </div>
        <p className="-mt-2 text-xs text-muted-foreground">
          Minimal 8 karakter.
        </p>

        <label className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <input
            className="mt-1 size-4 shrink-0 accent-primary"
            name="terms"
            required
            type="checkbox"
          />
          <span>
            Saya menyetujui{" "}
            <Link
              className="font-medium text-primary underline-offset-2 hover:underline"
              href="/terms"
            >
              Ketentuan Layanan
            </Link>{" "}
            dan{" "}
            <Link
              className="font-medium text-primary underline-offset-2 hover:underline"
              href="/privacy"
            >
              Kebijakan Privasi
            </Link>{" "}
            Optik ABC.
          </span>
        </label>

        <Button
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm hover:bg-primary-hover"
          type="submit"
        >
          Daftar Sekarang
          <ArrowRight aria-hidden="true" />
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
        <span className="text-[10px] font-medium text-subtle">ATAU</span>
        <Separator className="flex-1" />
      </div>

      <Button
        className="h-11 w-full rounded-xl border-border-light bg-surface text-xs font-medium text-ink hover:bg-surface-subtle"
        onClick={() => setNotice("Pendaftaran dengan Google belum dikonfigurasi.")}
        type="button"
        variant="outline"
      >
        <GoogleSignInIcon />
        Daftar dengan Google
      </Button>

      {notice && (
        <Alert className="mt-4 border-border bg-muted px-3 py-2 text-center" role="status">
          <AlertDescription className="text-xs text-muted-foreground">
            {notice}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
