import { Link } from "react-router-dom";
import { PawPrint } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white">
        <PawPrint size={22} />
      </div>
      <h1 className="font-display text-3xl font-bold text-slate-900">404</h1>
      <p className="mt-2 text-sm text-slate-500">This page wandered off. Let's get you back home.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to PawNest
      </Link>
    </div>
  );
}
