import { Link } from "react-router-dom";
import {
  PawPrint,
  Stethoscope,
  Syringe,
  CalendarClock,
  MessageCircle,
  FileHeart,
  ArrowRight,
} from "lucide-react";

const timeline = [
  { icon: Syringe, label: "Rabies booster", when: "Logged Mar 2" },
  { icon: Stethoscope, label: "Ear infection visit", when: "Logged Apr 18" },
  { icon: CalendarClock, label: "Wellness checkup", when: "Booked for tomorrow" },
];

const features = [
  {
    icon: FileHeart,
    title: "Digital medical records",
    body: "Diagnoses, treatments and reports for every pet, in one timeline instead of a shoebox of papers.",
  },
  {
    icon: Syringe,
    title: "Vaccination reminders",
    body: "PawNest tracks due dates automatically and nudges you before a booster is missed.",
  },
  {
    icon: CalendarClock,
    title: "Appointment booking",
    body: "See a vet's real availability and book, reschedule or cancel without a single phone call.",
  },
  {
    icon: MessageCircle,
    title: "Chat with your vet",
    body: "Ask a quick question between visits and get a reply without switching apps.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAF9F5] font-sans text-slate-800">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
            <PawPrint size={18} />
          </div>
          <span className="font-display text-lg font-bold text-slate-900">PawNest</span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Sign in
          </Link>
          <Link to="/register" className="btn-primary">
            Get started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 pb-20 pt-10 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="badge bg-amber-100 text-amber-800">
            One home for every pet's health record
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
            Every vaccine, visit and reminder your pet has ever had —
            <span className="text-teal-600"> in one nest.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base text-slate-600">
            Paper vaccination cards get lost. WhatsApp threads with the clinic get buried.
            PawNest brings your pet's medical history, upcoming appointments and vet chat into
            a single, always up-to-date place.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link to="/register" className="btn-primary px-5 py-3 text-base">
              Create a free account <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-secondary px-5 py-3 text-base">
              I already have an account
            </Link>
          </div>
        </div>

        {/* Signature element: a live-looking pet health timeline card */}
        <div className="relative">
          <div className="card mx-auto max-w-sm rotate-1 p-5">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                🐾
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-slate-900">Bruno</p>
                <p className="text-xs text-slate-500">Labrador Retriever · 3 yrs</p>
              </div>
            </div>
            <div className="space-y-4">
              {timeline.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                    <item.icon size={14} />
                  </div>
                  <div className="flex-1 border-b border-slate-100 pb-4 last:border-0">
                    <p className="text-sm font-medium text-slate-800">{item.label}</p>
                    <p className="text-xs text-slate-400">{item.when}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute -bottom-4 -right-4 -z-10 h-full w-full rounded-2xl bg-teal-100 sm:-rotate-1" />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Built around the actual pet-care workflow
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <f.icon size={18} />
              </div>
              <h3 className="font-display text-sm font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-400">
        PawNest — MCA Major Project · PG Department of Computer Science &amp; Technology, DCPE
        HVPM Amravati
      </footer>
    </div>
  );
}
