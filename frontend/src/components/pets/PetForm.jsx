import { useForm } from "react-hook-form";
import { useState } from "react";
import ImageUpload from "../ui/ImageUpload";

export default function PetForm({ defaultValues, onSubmit, submitLabel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues,
  });
  const [photoUrl, setPhotoUrl] = useState(defaultValues?.photoUrl || "");

  async function handleFormSubmit(values) {
    const payload = {
      ...values,
      weightKg: values.weightKg ? Number(values.weightKg) : undefined,
      photoUrl,
    };
    await onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <ImageUpload value={photoUrl} onChange={setPhotoUrl} />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Name</label>
          <input className="input" {...register("name", { required: true })} />
          {errors.name && <p className="mt-1 text-xs text-red-600">Name is required</p>}
        </div>
        <div>
          <label className="label">Species</label>
          <input className="input" placeholder="Dog, Cat, Bird…" {...register("species", { required: true })} />
          {errors.species && <p className="mt-1 text-xs text-red-600">Species is required</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Breed</label>
          <input className="input" {...register("breed")} />
        </div>
        <div>
          <label className="label">Gender</label>
          <select className="input" {...register("gender")}>
            <option value="unknown">Unknown</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Date of birth</label>
          <input className="input" type="date" {...register("dob")} />
        </div>
        <div>
          <label className="label">Weight (kg)</label>
          <input className="input" type="number" step="0.1" {...register("weightKg")} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Colour</label>
          <input className="input" placeholder="e.g. Golden, Black & White" {...register("color")} />
        </div>
        <div>
          <label className="label">Microchip number</label>
          <input className="input" placeholder="e.g. 985121000456789" {...register("microchipNumber")} />
        </div>
      </div>

      <div>
        <label className="label">Allergies</label>
        <input className="input" placeholder="e.g. Chicken protein" {...register("allergies")} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Emergency contact name</label>
          <input className="input" {...register("emergencyContactName")} />
        </div>
        <div>
          <label className="label">Emergency contact phone</label>
          <input className="input" {...register("emergencyContactPhone")} />
        </div>
      </div>

      <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
        {isSubmitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
