import { Link } from "react-router-dom";
import { PawPrint, ShieldPlus, Heart, Headphones } from "lucide-react";

export const authInputClass =
  "w-full rounded-xl border border-white/80 bg-white/80 py-2.5 pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-500 shadow-sm backdrop-blur-sm transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/25";

export const authButtonClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4f1fd6] via-[#6d28d9] to-[#7c3aed] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-700/30 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60";

export const authLabelClass = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600";

const features = [
  { icon: ShieldPlus, label: "Trusted Care" },
  { icon: Heart, label: "Pet Health Tracking" },
  { icon: Headphones, label: "24/7 Support" },
];

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#24155e] text-white">
      {/* Full-bleed veterinary clinic background */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/auth-bg.jpg')" }}
      />

      {/* Atmospheric purple-indigo gradient overlays for readability */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#211359]/90 via-[#32207d]/45 to-[#4733a6]/25" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1a0e47]/35 via-transparent to-[#241463]/65" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col justify-between gap-8 px-5 py-7 sm:px-8 lg:flex-row lg:items-center lg:gap-12 lg:px-12 lg:py-10">
        {/* Left Hero Column */}
        <div className="flex flex-col justify-between lg:min-h-[580px] lg:max-w-xl lg:flex-1">
          {/* Brand Lockup */}
          <Link to="/" className="group inline-flex w-fit items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white shadow-lg shadow-indigo-950/25 backdrop-blur-md transition group-hover:bg-white/25">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-7 w-7 text-indigo-100"
                aria-hidden="true"
              >
                <circle cx="6.5" cy="8.5" r="2" />
                <circle cx="10.2" cy="5.8" r="2" />
                <circle cx="14.2" cy="5.8" r="2" />
                <circle cx="17.8" cy="8.5" r="2" />
                <path d="M12 10c-3.1 0-5.8 2.4-5.8 5.2 0 1.9 1.3 3.3 3.2 3.3 1.1 0 1.8-.4 2.6-.4s1.5.4 2.6.4c1.9 0 3.2-1.4 3.2-3.3C17.8 12.4 15.1 10 12 10zm2 5h-1.3v1.3h-1.4V15H10v-1.4h1.3v-1.3h1.4v1.3H14V15z" />
              </svg>
            </div>
            <div>
              <span className="block font-display text-2xl font-bold leading-none tracking-tight text-white">
                PawNest
              </span>
              <span className="mt-1 block text-xs font-medium text-indigo-100/85">
                Vet Care, Closer to You
              </span>
            </div>
          </Link>

          {/* Main Hero Headline */}
          <div className="mt-8 lg:my-auto lg:py-8">
            <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-white drop-shadow-sm sm:text-5xl lg:text-[3.3rem]">
              Trusted Care
              <br />
              for Every Paw
            </h1>

            <svg
              viewBox="0 0 240 16"
              fill="none"
              className="mt-2 h-3.5 w-48 sm:w-60"
              aria-hidden="true"
            >
              <path
                d="M3 12C68 3 158 2 237 9"
                stroke="url(#paw-swoosh)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="paw-swoosh" x1="3" y1="12" x2="237" y2="9" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#8b5cf6" />
                  <stop offset="1" stopColor="#c4b5fd" stopOpacity="0.4" />
                </linearGradient>
              </defs>
            </svg>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-indigo-100/90 sm:text-base">
              Connect with professional vets, because their health matters.
            </p>
          </div>

          {/* Bottom 3 Glassmorphic Feature Cards */}
          <div className="hidden max-w-lg grid-cols-3 gap-3.5 sm:grid">
            {features.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="rounded-2xl border border-white/25 bg-white/15 px-3 py-4 text-center backdrop-blur-md shadow-[0_8px_28px_rgba(20,12,62,0.22)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white shadow-inner">
                  <Icon size={19} />
                </div>
                <p className="text-xs font-semibold leading-snug text-white/95 sm:text-sm">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Frosted Glass Auth Card */}
        <div className="mx-auto w-full max-w-[430px] lg:mx-0 lg:shrink-0">
          <div className="relative rounded-[28px] border border-white/55 bg-gradient-to-b from-white/75 via-indigo-50/70 to-white/80 p-6 text-slate-900 shadow-[0_24px_65px_rgba(20,11,66,0.45)] ring-1 ring-white/50 backdrop-blur-2xl sm:p-8">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#4f1fd6] via-[#6d28d9] to-[#4338ca] text-white shadow-lg shadow-violet-700/35 ring-4 ring-white/50">
              <PawPrint size={25} />
            </div>

            <div className="text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#1e1b4b]">
                {title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
            </div>

            <div className="mt-5">{children}</div>

            {footer && <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
