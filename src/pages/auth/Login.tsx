import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { toast } from "react-hot-toast";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) navigate("/account", { replace: true });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setSubmitting(true);
    try {
      const { authService } = await import("@/services/auth");
      await authService.login(data);
      toast.success("Welcome back!");
      navigate("/account", { replace: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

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
            <h2 className="text-2xl font-bold text-neutral-900 mb-2">Welcome back</h2>
            <p className="text-neutral-500">Sign in to your account</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="email"
              label="Email"
              type="email"
              {...register("email")}
              error={errors.email?.message}
            />
            <Input
              id="password"
              label="Password"
              type="password"
              {...register("password")}
              error={errors.password?.message}
            />
            <div className="flex items-center justify-between">
              <label className="text-sm text-neutral-600 flex items-center gap-2">
                <input type="checkbox" className="rounded text-primary-600 focus:ring-primary-500" /> Remember me
              </label>
              <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-neutral-500">
            Don’t have an account?{" "}
            <Link to="/register" className="font-medium text-primary-600 hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
