import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import {
  PawPrint,
  Stethoscope,
  User,
  Mail,
  Phone,
  Lock,
  ArrowRight,
} from "lucide-react";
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
  name: z.string().min(2, "Enter your full name"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .regex(STRICT_EMAIL_REGEX, "Enter a valid email address (e.g. name@example.com)"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["owner", "vet"]),
});

export default function Register() {
  const { register: doRegister, loading } = useAuthStore();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { role: "owner" } });

  async function onSubmit(values) {
    const result = await doRegister(values);
    if (result.success) {
      toast.success("Account created! Welcome to PawNest.");
      navigate("/app", { replace: true });
    } else {
      toast.error(result.message);
    }
  }

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join PawNest to organize your pet's care"
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#5b21b6] transition hover:text-[#4c1d95] hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <label className={authLabelClass}>I am a</label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/75 bg-white/60 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white/85 has-[:checked]:border-transparent has-[:checked]:bg-gradient-to-r has-[:checked]:from-[#4f1fd6] has-[:checked]:to-[#7c3aed] has-[:checked]:text-white has-[:checked]:shadow-md has-[:checked]:shadow-violet-600/30 sm:text-sm">
              <input type="radio" value="owner" className="hidden" {...register("role")} />
              <PawPrint size={15} />
              Pet Owner
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-white/75 bg-white/60 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white/85 has-[:checked]:border-transparent has-[:checked]:bg-gradient-to-r has-[:checked]:from-[#4f1fd6] has-[:checked]:to-[#7c3aed] has-[:checked]:text-white has-[:checked]:shadow-md has-[:checked]:shadow-violet-600/30 sm:text-sm">
              <input type="radio" value="vet" className="hidden" {...register("role")} />
              <Stethoscope size={15} />
              Veterinarian
            </label>
          </div>
        </div>

        <div>
          <label className={authLabelClass}>Full Name</label>
          <div className="relative">
            <User
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-500"
            />
            <input
              className={authInputClass}
              placeholder="Rohit Sharma"
              autoComplete="name"
              {...register("name")}
            />
          </div>
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.name.message}</p>
          )}
        </div>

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
          <label className={authLabelClass}>Phone (optional)</label>
          <div className="relative">
            <Phone
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-slate-500"
            />
            <input
              className={authInputClass}
              placeholder="98765 43210"
              autoComplete="tel"
              {...register("phone")}
            />
          </div>
        </div>

        <div>
          <label className={authLabelClass}>Password</label>
          <PasswordInput
            register={register}
            name="password"
            placeholder="At least 6 characters"
            autoComplete="new-password"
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
            "Creating account…"
          ) : (
            <>
              Create Account
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
