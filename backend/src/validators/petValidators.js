const { z } = require("zod");

const createPetSchema = z.object({
  name: z.string().min(1, "Pet name is required"),
  species: z.string().min(1, "Species is required"),
  breed: z.string().optional(),
  gender: z.enum(["male", "female", "unknown"]).optional(),
  dob: z.string().optional(),
  weightKg: z.number().optional(),
  color: z.string().optional(),
  microchipNumber: z.string().optional(),
  allergies: z.string().optional(),
  photoUrl: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
});

const updatePetSchema = createPetSchema.partial();

module.exports = { createPetSchema, updatePetSchema };
