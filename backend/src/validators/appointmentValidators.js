const { z } = require("zod");

const createAppointmentSchema = z.object({
  petId: z.string().uuid("Invalid pet ID"),
  vetId: z.string().uuid("Invalid vet ID"),
  scheduledAt: z.string().min(1, "scheduledAt is required"),
  durationMinutes: z.number().optional(),
  reason: z.string().optional(),
});

const updateAppointmentStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled", "rescheduled"]),
  cancellationReason: z.string().optional(),
  scheduledAt: z.string().optional(),
});

module.exports = { createAppointmentSchema, updateAppointmentStatusSchema };
