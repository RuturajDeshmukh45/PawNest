import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Search, Stethoscope, Star, MapPin, ShieldCheck, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";
import { EmptyState } from "../../components/ui/Common";

function BookingForm({ vet, onClose }) {
  const [pets, setPets] = useState([]);
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm();

  useEffect(() => {
    api.get("/pets").then(({ data }) => setPets(data.data.pets));
  }, []);

  async function onSubmit(values) {
    try {
      const scheduledAt = new Date(`${values.date}T${values.time}`).toISOString();
      await api.post("/appointments", {
        petId: values.petId,
        vetId: vet.user.id,
        scheduledAt,
        reason: values.reason,
      });
      toast.success("Appointment requested! You'll be notified once it's confirmed.");
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not book appointment.");
    }
  }

  if (pets.length === 0) {
    return (
      <EmptyState
        icon={Stethoscope}
        title="Add a pet first"
        message="You need to add at least one pet before booking an appointment."
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Which pet is this for?</label>
        <select className="input" {...register("petId", { required: true })}>
          {pets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.species})
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Date</label>
          <input className="input" type="date" required {...register("date")} />
        </div>
        <div>
          <label className="label">Time</label>
          <input className="input" type="time" required {...register("time")} />
        </div>
      </div>
      <div>
        <label className="label">Reason for visit</label>
        <textarea className="input" rows={2} placeholder="e.g. Annual wellness checkup" {...register("reason")} />
      </div>
      <button disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? "Requesting…" : "Request appointment"}
      </button>
    </form>
  );
}

export default function VetsList() {
  const [vets, setVets] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookingVet, setBookingVet] = useState(null);

  // Debounce search input so we don't hit the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    setLoading(true);
    api
      .get("/vets", { params: { page, limit: 9, search: debouncedSearch || undefined } })
      .then(({ data }) => {
        setVets(data.data.vets);
        setMeta(data.meta);
        setLoading(false);
      });
  }, [page, debouncedSearch]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Find a Veterinarian</h1>
        <p className="text-sm text-slate-500">Browse verified vets and book an appointment.</p>
      </div>

      <div className="relative mb-6 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-9"
          placeholder="Search by name or specialization…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading veterinarians…</p>
      ) : vets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Stethoscope}
            title="No veterinarians found"
            message="Try a different search, or check back soon as more vets get verified."
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vets.map((vet) => (
              <div key={vet.id} className="card p-5">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                    <Stethoscope size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-semibold text-slate-900">Dr. {vet.user?.name}</p>
                    <p className="text-xs text-slate-500">{vet.specialization || "General Practice"}</p>
                  </div>
                </div>
                {vet.isVerified ? (
                  <div className="mb-3 flex w-fit items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700">
                    <ShieldCheck size={12} /> Verified
                  </div>
                ) : (
                  <div className="mb-3 flex w-fit items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                    <ShieldAlert size={12} /> Pending verification
                  </div>
                )}
                <div className="mb-3 flex items-center gap-1 text-sm text-amber-600">
                  <Star size={14} fill="currentColor" />
                  {vet.averageRating?.toFixed(1) || "New"}
                  <span className="text-slate-400">({vet.totalReviews} reviews)</span>
                </div>
                {vet.clinicName && (
                  <p className="mb-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin size={13} /> {vet.clinicName}
                  </p>
                )}
                <p className="mb-4 text-sm text-slate-500">
                  {vet.experienceYears} yrs experience · ₹{vet.consultationFee} consult
                </p>
                <button onClick={() => setBookingVet(vet)} className="btn-primary w-full">
                  Book appointment
                </button>
              </div>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}

      <Modal open={!!bookingVet} onClose={() => setBookingVet(null)} title={`Book with Dr. ${bookingVet?.user?.name || ""}`}>
        {bookingVet && <BookingForm vet={bookingVet} onClose={() => setBookingVet(null)} />}
      </Modal>
    </div>
  );
}
