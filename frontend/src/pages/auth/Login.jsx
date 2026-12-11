import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { PawPrint, Stethoscope, Mail, Lock, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../../store/authStore";
import PasswordInput from "../../components/ui/PasswordInput";
import { STRICT_EMAIL_REGEX } from "../../lib/emailRegex";
import AuthLayout, {
  authButtonClass,
  authInputClass,
  authLabelClass,
} from "../../components/auth/AuthLayout";

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .regex(STRICT_EMAIL_REGEX, "Enter a valid email address (e.g. name@example.com)"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState("owner");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    const result = await login(values.email, values.password);
    if (result.success) {
      toast.success(`Welcome back, ${result.user.name.split(" ")[0]}!`);
      navigate(location.state?.from?.pathname || "/app", { replace: true });
    } else {
      toast.error(result.message);
    }
  }

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to your PawNest account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-[#5b21b6] transition hover:text-[#4c1d95] hover:underline"
          >
            Create Account
          </Link>
        </>
      }
    >
      {/* Role visual toggle matching the design */}
      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSelectedRole("owner")}
          className={`flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
            selectedRole === "owner"
              ? "bg-gradient-to-r from-[#4f1fd6] to-[#7c3aed] text-white shadow-md shadow-violet-600/30"
              : "border border-white/75 bg-white/60 text-slate-700 hover:bg-white/85"
          }`}
        >
          <PawPrint size={15} />
          Pet Owner
        </button>
        <button
          type="button"
          onClick={() => setSelectedRole("vet")}
          className={`flex items-center justify-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
            selectedRole === "vet"
              ? "bg-gradient-to-r from-[#4f1fd6] to-[#7c3aed] text-white shadow-md shadow-violet-600/30"
              : "border border-white/75 bg-white/60 text-slate-700 hover:bg-white/85"
          }`}
        >
          <Stethoscope size={15} />
          Veterinarian
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className={authLabelClass}>Email Address</label>
          <div className="relative">
            <Mail
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-500"
            />
            <input
              className={authInputClass}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className={authLabelClass}>Password</label>
          <PasswordInput
            register={register}
            name="password"
            placeholder="••••••••"
            autoComplete="current-password"
            leftIcon={<Lock size={16} className="text-slate-500" />}
            inputClassName={`${authInputClass} pr-10`}
            toggleClassName="text-slate-500 hover:text-slate-700"
          />
          {errors.password && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.password.message}</p>
          )}
        </div>

        <button type="submit" disabled={loading} className={`${authButtonClass} mt-1`}>
          {loading ? (
            "Signing in…"
          ) : (
            <>
              Sign In
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
