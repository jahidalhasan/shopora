import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { toast } from "react-hot-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ password: string; confirmPassword: string }>({
    resolver: zodResolver(
      z
        .object({
          password: z.string().min(6, "Password must be at least 6 characters"),
          confirmPassword: z.string(),
        })
        .refine((d) => d.password === d.confirmPassword, {
          path: ["confirmPassword"],
          message: "Passwords do not match",
        })
    ),
  });

  const onSubmit = async (data: { password: string }) => {
    setSubmitting(true);
    try {
      const { authService } = await import("@/services/auth");
      await authService.updatePassword(data.password);
      toast.success("Password updated successfully.");
      navigate("/login", { replace: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  const accessToken = searchParams.get("access_token") || searchParams.get("code");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow flex items-center justify-center px-6 py-12">
        <div className="max-w-md w-full">
          <div className="mb-8 text-center">
            <Link to="/" className="flex items-center justify-center gap-2 text-xl font-bold text-primary-600 tracking-tighter mb-6">
              <span className="rounded-lg bg-primary-600 p-2 text-white">S</span>
              <span className="font-serif italic">Shopora</span>
            </Link>
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Reset password</h2>
            <p className="text-neutral-500">Choose a new password</p>
          </div>
          {!accessToken && (
            <div className="p-4 rounded-lg border border-neutral-200 bg-neutral-50 text-sm text-neutral-600 mb-6">
              Invalid or expired reset link. Please request a new one.
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="password"
              label="New password"
              type="password"
              {...register("password")}
              error={errors.password?.message}
              disabled={!accessToken}
            />
            <Input
              id="confirmPassword"
              label="Confirm password"
              type="password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
              disabled={!accessToken}
            />
            <Button type="submit" disabled={submitting || !accessToken} className="w-full">
              {submitting ? "Resetting…" : "Reset password"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-neutral-500">
            Remember your password?{" "}
            <Link to="/login" className="font-medium text-primary-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
