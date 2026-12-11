import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PawPrint, CalendarClock, Syringe, Users, Stethoscope, ShieldCheck } from "lucide-react";
import api from "../api/axios";
import { useAuthStore } from "../store/authStore";
import { StatusBadge } from "../components/ui/Common";
import { format } from "date-fns";

function StatCard({ icon: Icon, label, value, tone = "teal" }) {
  const tones = {
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-700",
  };
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function OwnerDashboard() {
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [upcomingVax, setUpcomingVax] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/pets"),
      api.get("/appointments"),
      api.get("/vaccinations/upcoming"),
    ]).then(([petsRes, apptRes, vaxRes]) => {
      setPets(petsRes.data.data.pets);
      setAppointments(apptRes.data.data.appointments);
      setUpcomingVax(vaxRes.data.data.vaccinations);
      setLoading(false);
    });
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading your dashboard…</p>;

  const upcomingAppointments = appointments
    .filter((a) => ["pending", "confirmed", "rescheduled"].includes(a.status))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={PawPrint} label="Pets registered" value={pets.length} tone="teal" />
        <StatCard
          icon={CalendarClock}
          label="Upcoming appointments"
          value={upcomingAppointments.length}
          tone="amber"
        />
        <StatCard icon={Syringe} label="Vaccinations due soon" value={upcomingVax.length} tone="slate" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-slate-900">Upcoming appointments</h2>
            <Link to="/app/appointments" className="text-sm font-medium text-teal-600 hover:underline">
              View all
            </Link>
          </div>
          {upcomingAppointments.length === 0 ? (
            <p className="text-sm text-slate-400">No appointments scheduled yet.</p>
          ) : (
            <ul className="space-y-3">
              {upcomingAppointments.map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {a.pet?.name} · Dr. {a.vet?.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(a.scheduledAt), "PP p")}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display font-semibold text-slate-900">Vaccinations due soon</h2>
            <Link to="/app/pets" className="text-sm font-medium text-teal-600 hover:underline">
              Manage pets
            </Link>
          </div>
          {upcomingVax.length === 0 ? (
            <p className="text-sm text-slate-400">Nothing due in the next 30 days. Nicely tracked.</p>
          ) : (
            <ul className="space-y-3">
              {upcomingVax.map((v) => (
                <li key={v.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {v.pet?.name} · {v.vaccineName}
                    </p>
                    <p className="text-xs text-slate-500">Due {v.dueDate}</p>
                  </div>
                  <StatusBadge status={v.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function VetDashboard() {
  const [appointments, setAppointments] = useState([]);
  const [vetProfile, setVetProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/appointments"), api.get("/vets/me/profile")]).then(
      ([apptRes, profileRes]) => {
        setAppointments(apptRes.data.data.appointments);
        setVetProfile(profileRes.data.data.vetProfile);
        setLoading(false);
      }
    );
  }, []);

  if (loading) return <p className="text-sm text-slate-500">Loading your dashboard…</p>;

  const pending = appointments.filter((a) => a.status === "pending");
  const confirmed = appointments.filter((a) => a.status === "confirmed");

  return (
    <div className="space-y-8">
      {vetProfile && !vetProfile.isVerified && (
        <div className="card border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-medium text-amber-900">
            Your profile is awaiting admin verification.
          </p>
          <p className="mt-0.5 text-sm text-amber-800">
            Until an admin approves your credentials, you won't appear in pet owners' "Find a
            Vet" search or be reachable via chat. This is a one-time review step.
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={CalendarClock} label="Pending requests" value={pending.length} tone="amber" />
        <StatCard icon={Stethoscope} label="Confirmed appointments" value={confirmed.length} tone="teal" />
        <StatCard icon={Users} label="Total appointments" value={appointments.length} tone="slate" />
      </div>

      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display font-semibold text-slate-900">Pending appointment requests</h2>
          <Link to="/app/appointments" className="text-sm font-medium text-teal-600 hover:underline">
            Manage all
          </Link>
        </div>
        {pending.length === 0 ? (
          <p className="text-sm text-slate-400">No pending requests right now.</p>
        ) : (
          <ul className="space-y-3">
            {pending.map((a) => (
              <li key={a.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {a.pet?.name} · {a.owner?.name}
                  </p>
                  <p className="text-xs text-slate-500">{format(new Date(a.scheduledAt), "PP p")}</p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then(({ data }) => setStats(data.data))
      .catch((err) => {
        setError(err.response?.data?.message || "Could not load admin dashboard.");
      });
  }, []);

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
        {error.toLowerCase().includes("token") || error.toLowerCase().includes("auth") ? (
          <p className="mt-1 text-red-600">
            Try logging out and back in — this usually means your session is out of date.
          </p>
        ) : null}
      </div>
    );
  }

  if (!stats) return <p className="text-sm text-slate-500">Loading platform stats…</p>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Pet owners" value={stats.totalOwners} tone="teal" />
        <StatCard icon={Stethoscope} label="Veterinarians" value={stats.totalVets} tone="amber" />
        <StatCard icon={PawPrint} label="Registered pets" value={stats.totalPets} tone="slate" />
        <StatCard icon={ShieldCheck} label="Pending verifications" value={stats.pendingVetVerifications} tone="amber" />
      </div>

      <div className="card p-5">
        <h2 className="mb-4 font-display font-semibold text-slate-900">Appointments by status</h2>
        <div className="flex flex-wrap gap-3">
          {stats.appointmentsByStatus.map((s) => (
            <div key={s.status} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
              <StatusBadge status={s.status} />
              <span className="text-sm font-medium text-slate-700">{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {stats.pendingVetVerifications > 0 && (
        <div className="card flex items-center justify-between p-5">
          <div>
            <h2 className="font-display font-semibold text-slate-900">
              {stats.pendingVetVerifications} veterinarian(s) awaiting verification
            </h2>
            <p className="text-sm text-slate-500">Review credentials before they go live to owners.</p>
          </div>
          <Link to="/app/admin/vets" className="btn-primary">
            Review now
          </Link>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          {user.role === "owner" && `Hi ${user.name.split(" ")[0]}, here's how your pets are doing`}
          {user.role === "vet" && `Welcome back, Dr. ${user.name.split(" ")[0]}`}
          {user.role === "admin" && "Platform overview"}
        </h1>
      </div>
      {user.role === "owner" && <OwnerDashboard />}
      {user.role === "vet" && <VetDashboard />}
      {user.role === "admin" && <AdminDashboard />}
    </div>
  );
}
