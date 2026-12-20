"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Gift, ShieldCheck } from "lucide-react";
import { useDashboardAuth } from "@/components/providers/DashboardAuthProvider";
import { ApiError } from "@/lib/api-client";
import { PasswordInput } from "@/components/ui/PasswordInput";

const loginFormSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function AuthGateCard({
  adminOnly = false,
}: {
  adminOnly?: boolean;
}) {
  const { login, register } = useDashboardAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [serverError, setServerError] = useState<string | null>(null);

  const loginForm = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
  });

  const regForm = useForm<z.infer<typeof registerFormSchema>>({
    resolver: zodResolver(registerFormSchema),
  });

  useEffect(() => {
    if (typeof window === "undefined" || adminOnly) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register") {
      setMode("register");
      const emailParam = params.get("email");
      if (emailParam) {
        regForm.setValue("email", emailParam);
      }
    }
  }, [adminOnly, regForm]);

  const onLogin = async (values: z.infer<typeof loginFormSchema>) => {
    setServerError(null);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Sign in failed");
    }
  };

  const onRegister = async (values: z.infer<typeof registerFormSchema>) => {
    setServerError(null);
    try {
      await register({
        name: values.name,
        email: values.email,
        phone: values.phone || undefined,
        password: values.password,
      });
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Registration failed");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-border bg-surface p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-gold">
            {adminOnly ? (
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Gift className="h-5 w-5" aria-hidden="true" />
            )}
          </span>
          <div>
            <h1 className="font-serif text-2xl font-semibold text-foreground">
              {adminOnly
                ? "Admin Portal Sign In"
                : mode === "login"
                ? "Customer Sign In"
                : "Create Your Account"}
            </h1>
            <p className="text-xs text-taupe">
              {adminOnly
                ? "Authorized staff access only"
                : "Access your orders, wishlist & rewards"}
            </p>
          </div>
        </div>

        {mode === "login" ? (
          <form onSubmit={loginForm.handleSubmit(onLogin)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="dash-email" className="block text-xs font-semibold">
                Email Address
              </label>
              <input
                id="dash-email"
                type="email"
                autoComplete="email"
                {...loginForm.register("email")}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
              />
              {loginForm.formState.errors.email && (
                <p className="mt-1 text-xs text-red-700">
                  {loginForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dash-pass" className="block text-xs font-semibold">
                Password
              </label>
              <PasswordInput
                id="dash-pass"
                autoComplete="current-password"
                {...loginForm.register("password")}
                wrapperClassName="mt-1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm focus:border-burgundy focus:outline-none"
              />
              {loginForm.formState.errors.password && (
                <p className="mt-1 text-xs text-red-700">
                  {loginForm.formState.errors.password.message}
                </p>
              )}
            </div>

            {serverError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginForm.formState.isSubmitting}
              className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background transition hover:bg-burgundy-dark disabled:opacity-60"
            >
              {loginForm.formState.isSubmitting ? "Signing in..." : "Sign In"}
            </button>

            {!adminOnly && (
              <div className="text-right">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-burgundy hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={regForm.handleSubmit(onRegister)} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                {...regForm.register("name")}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
              {regForm.formState.errors.name && (
                <p className="mt-1 text-xs text-red-700">
                  {regForm.formState.errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                {...regForm.register("email")}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
              {regForm.formState.errors.email && (
                <p className="mt-1 text-xs text-red-700">
                  {regForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold">
                Mobile Number (Optional)
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                {...regForm.register("phone")}
                className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-pass" className="block text-xs font-semibold">
                Password
              </label>
              <PasswordInput
                id="reg-pass"
                autoComplete="new-password"
                {...regForm.register("password")}
                wrapperClassName="mt-1"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
              />
              {regForm.formState.errors.password && (
                <p className="mt-1 text-xs text-red-700">
                  {regForm.formState.errors.password.message}
                </p>
              )}
            </div>

            {serverError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
                {serverError}
              </p>
            )}

            <button
              type="submit"
              disabled={regForm.formState.isSubmitting}
              className="w-full rounded-full bg-burgundy py-3 text-sm font-semibold text-background"
            >
              {regForm.formState.isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}

        {!adminOnly && (
          <p className="mt-5 text-center text-xs text-taupe">
            {mode === "login" ? (
              <>
                New to YourSecretSanta?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setServerError(null);
                  }}
                  className="font-semibold text-burgundy underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setServerError(null);
                  }}
                  className="font-semibold text-burgundy underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
