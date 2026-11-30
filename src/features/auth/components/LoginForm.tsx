"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import FormField from "@/components/custom-ui/FormField";
import { ArrowRight, Eye, EyeOff, Mail } from "lucide-react";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");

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
          Masuk untuk melihat hasil Face Match dan status pesanan Anda
        </p>
      </header>

      <div aria-labelledby="login-heading" className="space-y-4" role="group">
        <FormField
          autoComplete="email"
          endAdornment={<Mail aria-hidden="true" className="size-4 text-muted-foreground" />}
          label="Email"
          name="email"
          placeholder="contoh: rina.wulandari@gmail.com"
          required
          type="email"
        />

        <div>
          <FormField
            autoComplete="current-password"
            endAdornment={
              <Button
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                aria-pressed={showPassword}
                className="text-muted-foreground"
                onClick={() => setShowPassword((visible) => !visible)}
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
            required
            type={showPassword ? "text" : "password"}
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
          onClick={() =>
            setNotice("Layanan autentikasi belum terhubung. Anda belum masuk.")
          }
          type="button"
        >
          Masuk
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>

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
        <span className="text-[10px] font-medium text-subtle">ATAU</span>
        <Separator className="flex-1" />
      </div>

      <Button
        className="h-11 w-full rounded-xl border-border-light bg-surface text-xs font-medium text-ink hover:bg-surface-subtle"
        onClick={() => setNotice("Login dengan Google belum dikonfigurasi.")}
        type="button"
        variant="outline"
      >
        <GoogleSignInIcon />
        Masuk dengan Google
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

function GoogleSignInIcon() {
  return (
    <svg aria-hidden="true" className="size-4" viewBox="0 0 48 48">
      <path
        fill="#FFC107"
        d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44Z"
      />
      <path
        fill="#F44336"
        d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8l6.8-5.3Z"
      />
      <path
        fill="#1976D2"
        d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z"
      />
    </svg>
  );
}
