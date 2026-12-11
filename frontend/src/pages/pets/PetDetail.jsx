import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ArrowLeft, Plus, Stethoscope, Syringe, Pill, ShieldAlert, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import api from "../../api/axios";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import PetForm from "../../components/pets/PetForm";
import { StatusBadge, EmptyState } from "../../components/ui/Common";
import { useAuthStore } from "../../store/authStore";

const TABS = [
  { key: "records", label: "Medical Records", icon: Stethoscope },
  { key: "vaccinations", label: "Vaccinations", icon: Syringe },
  { key: "prescriptions", label: "Prescriptions", icon: Pill },
  { key: "emergency", label: "Emergency Info", icon: ShieldAlert },
];

function RecordForm({ petId, onCreated, onClose }) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  async function onSubmit(values) {
    try {
      const { data } = await api.post(`/pets/${petId}/medical-records`, values);
      toast.success("Medical record added.");
      onCreated(data.data.record);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add record.");
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Visit date</label>
        <input className="input" type="date" {...register("visitDate")} />
      </div>
      <div>
        <label className="label">Diagnosis</label>
        <textarea className="input" rows={2} {...register("diagnosis")} />
      </div>
      <div>
        <label className="label">Treatment</label>
        <textarea className="input" rows={2} {...register("treatment")} />
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={2} {...register("notes")} />
      </div>
      <button disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? "Saving…" : "Save record"}
      </button>
    </form>
  );
}

function VaccinationForm({ petId, onCreated, onClose }) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  async function onSubmit(values) {
    try {
      const { data } = await api.post(`/pets/${petId}/vaccinations`, values);
      toast.success("Vaccination record added.");
      onCreated(data.data.vaccination);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add vaccination.");
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Vaccine name</label>
        <input className="input" required {...register("vaccineName")} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Date administered</label>
          <input className="input" type="date" {...register("dateAdministered")} />
        </div>
        <div>
          <label className="label">Due date</label>
          <input className="input" type="date" {...register("dueDate")} />
        </div>
      </div>
      <div>
        <label className="label">Notes</label>
        <textarea className="input" rows={2} {...register("notes")} />
      </div>
      <button disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? "Saving…" : "Save vaccination"}
      </button>
    </form>
  );
}

function PrescriptionForm({ petId, onCreated, onClose }) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  async function onSubmit(values) {
    try {
      const payload = {
        ...values,
        frequencyPerDay: Number(values.frequencyPerDay) || 1,
        durationDays: Number(values.durationDays) || 1,
      };
      const { data } = await api.post(`/pets/${petId}/prescriptions`, payload);
      toast.success("Prescription added.");
      onCreated(data.data.prescription);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add prescription.");
    }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label">Medicine name</label>
        <input className="input" required {...register("medicineName")} />
      </div>
      <div>
        <label className="label">Dosage</label>
        <input className="input" placeholder="e.g. 250mg" {...register("dosage")} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Times per day</label>
          <input className="input" type="number" min="1" {...register("frequencyPerDay")} />
        </div>
        <div>
          <label className="label">Duration (days)</label>
          <input className="input" type="number" min="1" {...register("durationDays")} />
        </div>
      </div>
      <div>
        <label className="label">Instructions</label>
        <textarea className="input" rows={2} {...register("instructions")} />
      </div>
      <button disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? "Saving…" : "Save prescription"}
      </button>
    </form>
  );
}

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [pet, setPet] = useState(null);
  const [activeTab, setActiveTab] = useState("records");
  const [records, setRecords] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [emergency, setEmergency] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  const canAddClinical = user.role === "vet" || user.role === "admin";
  const canEdit = user.role === "owner" || user.role === "admin";

  async function handleEditSubmit(payload) {
    try {
      const { data } = await api.put(`/pets/${id}`, payload);
      setPet(data.data.pet);
      toast.success("Pet updated successfully.");
      setEditOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update pet.");
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.delete(`/pets/${id}`);
      toast.success(`${pet.name} was removed.`);
      navigate("/app/pets");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove pet.");
      setDeleting(false);
    }
  }

  useEffect(() => {
    async function load() {
      const [petRes, recRes, vaxRes, rxRes, emRes] = await Promise.all([
        api.get(`/pets/${id}`),
        api.get(`/pets/${id}/medical-records`),
        api.get(`/pets/${id}/vaccinations`),
        api.get(`/pets/${id}/prescriptions`),
        api.get(`/pets/${id}/emergency`),
      ]);
      setPet(petRes.data.data.pet);
      setRecords(recRes.data.data.records);
      setVaccinations(vaxRes.data.data.vaccinations);
      setPrescriptions(rxRes.data.data.prescriptions);
      setEmergency(emRes.data.data.pet);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <p className="text-sm text-slate-500">Loading pet profile…</p>;
  if (!pet) return <p className="text-sm text-red-500">Pet not found.</p>;

  const addLabel = {
    records: "Add medical record",
    vaccinations: "Add vaccination",
    prescriptions: "Add prescription",
  }[activeTab];

  return (
    <div>
      <Link to="/app/pets" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
        <ArrowLeft size={16} /> Back to pets
      </Link>

      <div className="card mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-100 text-3xl">
            {pet.photoUrl ? (
              <img src={pet.photoUrl} alt={pet.name} className="h-full w-full object-cover" />
            ) : (
              "🐾"
            )}
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">{pet.name}</h1>
            <p className="text-sm text-slate-500">
              {pet.species} {pet.breed ? `· ${pet.breed}` : ""} {pet.gender ? `· ${pet.gender}` : ""}
            </p>
            {pet.color && <p className="text-xs text-slate-400">Colour: {pet.color}</p>}
            {pet.microchipNumber && (
              <p className="text-xs text-slate-400">Microchip: {pet.microchipNumber}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {pet.owner && (
            <div className="text-sm text-slate-500">
              Owner: <span className="font-medium text-slate-700">{pet.owner.name}</span>
            </div>
          )}
          {canEdit && (
            <div className="flex gap-2">
              <button onClick={() => setEditOpen(true)} className="btn-secondary text-sm">
                <Pencil size={14} /> Edit
              </button>
              <button onClick={() => setDeleteOpen(true)} className="btn-danger text-sm">
                <Trash2 size={14} /> Remove
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
              activeTab === tab.key ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
        {canAddClinical && activeTab !== "emergency" && (
          <button onClick={() => setModalOpen(true)} className="ml-auto btn-secondary text-sm">
            <Plus size={14} /> {addLabel}
          </button>
        )}
      </div>

      {activeTab === "records" &&
        (records.length === 0 ? (
          <EmptyState icon={Stethoscope} title="No medical records yet" message="Records added by a vet will appear here." />
        ) : (
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">
                    {format(new Date(r.visitDate), "PP")}
                  </p>
                  {r.vet && <span className="text-xs text-slate-400">Dr. {r.vet.name}</span>}
                </div>
                {r.diagnosis && <p className="mt-2 text-sm text-slate-600"><b>Diagnosis:</b> {r.diagnosis}</p>}
                {r.treatment && <p className="mt-1 text-sm text-slate-600"><b>Treatment:</b> {r.treatment}</p>}
                {r.notes && <p className="mt-1 text-sm text-slate-500">{r.notes}</p>}
              </div>
            ))}
          </div>
        ))}

      {activeTab === "vaccinations" &&
        (vaccinations.length === 0 ? (
          <EmptyState icon={Syringe} title="No vaccinations logged" message="Track boosters and due dates here." />
        ) : (
          <div className="space-y-3">
            {vaccinations.map((v) => (
              <div key={v.id} className="card flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">{v.vaccineName}</p>
                  <p className="text-xs text-slate-500">
                    {v.dateAdministered ? `Given ${v.dateAdministered} · ` : ""}
                    {v.dueDate ? `Due ${v.dueDate}` : ""}
                  </p>
                </div>
                <StatusBadge status={v.status} />
              </div>
            ))}
          </div>
        ))}

      {activeTab === "prescriptions" &&
        (prescriptions.length === 0 ? (
          <EmptyState icon={Pill} title="No prescriptions" message="Current and past medications will appear here." />
        ) : (
          <div className="space-y-3">
            {prescriptions.map((p) => (
              <div key={p.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-800">{p.medicineName}</p>
                  <StatusBadge status={p.active ? "confirmed" : "completed"} />
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {p.dosage} · {p.frequencyPerDay}x/day for {p.durationDays} days
                </p>
                {p.instructions && <p className="mt-1 text-sm text-slate-500">{p.instructions}</p>}
              </div>
            ))}
          </div>
        ))}

      {activeTab === "emergency" && emergency && (
        <div className="card p-5">
          <h3 className="mb-3 font-display font-semibold text-slate-900">Quick emergency reference</h3>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase text-slate-400">Species / Breed</dt>
              <dd className="text-sm text-slate-700">{emergency.species} · {emergency.breed || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-400">Known allergies</dt>
              <dd className="text-sm text-slate-700">{emergency.allergies || "None recorded"}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-400">Emergency contact</dt>
              <dd className="text-sm text-slate-700">
                {emergency.emergencyContactName || "—"} {emergency.emergencyContactPhone ? `· ${emergency.emergencyContactPhone}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase text-slate-400">Owner</dt>
              <dd className="text-sm text-slate-700">
                {emergency.owner?.name} {emergency.owner?.phone ? `· ${emergency.owner.phone}` : ""}
              </dd>
            </div>
          </dl>
        </div>
      )}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={`Edit ${pet.name}'s profile`}>
        <PetForm
          defaultValues={{
            name: pet.name,
            species: pet.species,
            breed: pet.breed || "",
            gender: pet.gender || "unknown",
            dob: pet.dob || "",
            weightKg: pet.weightKg || "",
            color: pet.color || "",
            microchipNumber: pet.microchipNumber || "",
            allergies: pet.allergies || "",
            photoUrl: pet.photoUrl || "",
            emergencyContactName: pet.emergencyContactName || "",
            emergencyContactPhone: pet.emergencyContactPhone || "",
          }}
          submitLabel="Save changes"
          onSubmit={handleEditSubmit}
        />
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        title={`Remove ${pet.name}?`}
        message="This hides the pet from your list. Their medical history is kept, but they'll no longer appear when booking appointments."
        confirmLabel="Remove pet"
        danger
        loading={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={addLabel}>
        {activeTab === "records" && (
          <RecordForm petId={id} onCreated={(r) => setRecords((prev) => [r, ...prev])} onClose={() => setModalOpen(false)} />
        )}
        {activeTab === "vaccinations" && (
          <VaccinationForm petId={id} onCreated={(v) => setVaccinations((prev) => [v, ...prev])} onClose={() => setModalOpen(false)} />
        )}
        {activeTab === "prescriptions" && (
          <PrescriptionForm petId={id} onCreated={(p) => setPrescriptions((prev) => [p, ...prev])} onClose={() => setModalOpen(false)} />
        )}
      </Modal>
    </div>
  );
}
