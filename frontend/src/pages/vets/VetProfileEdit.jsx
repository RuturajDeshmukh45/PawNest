import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Stethoscope } from "lucide-react";
import api from "../../api/axios";

export default function VetProfileEdit() {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  useEffect(() => {
    api.get("/vets/me/profile").then(({ data }) => {
      const p = data.data.vetProfile;
      setStatus({ isVerified: p.isVerified, verificationStatus: p.verificationStatus });
      reset({
        specialization: p.specialization || "",
        qualification: p.qualification || "",
        licenseNumber: p.licenseNumber || "",
        experienceYears: p.experienceYears || 0,
        clinicName: p.clinicName || "",
        clinicAddress: p.clinicAddress || "",
        consultationFee: p.consultationFee || 0,
        bio: p.bio || "",
      });
      setLoading(false);
    });
  }, [reset]);

  async function onSubmit(values) {
    try {
      const payload = {
        ...values,
        experienceYears: Number(values.experienceYears) || 0,
        consultationFee: Number(values.consultationFee) || 0,
      };
      await api.put("/vets/me/profile", payload);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update profile.");
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Loading your profile…</p>;

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <Stethoscope size={20} />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">My Vet Profile</h1>
          <p className="text-sm text-slate-500">
            {status?.isVerified
              ? "Verified — visible to pet owners in Find a Vet."
              : "Pending admin verification — fill this in so it's ready once approved."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Specialization</label>
            <input className="input" placeholder="e.g. General Medicine & Surgery" {...register("specialization")} />
          </div>
          <div>
            <label className="label">Qualification</label>
            <input className="input" placeholder="e.g. BVSc & AH" {...register("qualification")} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">License number</label>
            <input className="input" {...register("licenseNumber")} />
          </div>
          <div>
            <label className="label">Years of experience</label>
            <input className="input" type="number" min="0" {...register("experienceYears")} />
          </div>
        </div>
        <div>
          <label className="label">Clinic name</label>
          <input className="input" {...register("clinicName")} />
        </div>
        <div>
          <label className="label">Clinic address</label>
          <input className="input" {...register("clinicAddress")} />
        </div>
        <div>
          <label className="label">Consultation fee (₹)</label>
          <input className="input" type="number" min="0" {...register("consultationFee")} />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input" rows={3} {...register("bio")} />
        </div>
        <button disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
