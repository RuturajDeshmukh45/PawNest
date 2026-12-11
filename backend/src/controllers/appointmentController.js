const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { getPagination } = require("../utils/paginate");
const { Appointment, Pet, User, VetProfile, Notification } = require("../models");
const { getIO } = require("../sockets");

const createAppointment = asyncHandler(async (req, res) => {
  const { petId, vetId, scheduledAt, durationMinutes, reason } = req.body;

  const pet = await Pet.findByPk(petId);
  if (!pet) return failure(res, 404, "Pet not found.");
  if (pet.ownerId !== req.user.id) {
    return failure(res, 403, "You can only book appointments for your own pets.");
  }

  const vet = await User.findOne({ where: { id: vetId, role: "vet" } });
  if (!vet) return failure(res, 404, "Veterinarian not found.");

  const appointment = await Appointment.create({
    petId,
    vetId,
    ownerId: req.user.id,
    scheduledAt,
    durationMinutes,
    reason,
    status: "pending",
  });

  const notif = await Notification.create({
    userId: vetId,
    type: "appointment",
    title: "New appointment request",
    body: `${req.user.name} requested an appointment for ${pet.name}.`,
    link: `/appointments/${appointment.id}`,
  });

  const io = getIO();
  if (io) io.to(`user:${vetId}`).emit("notification", notif);

  return success(res, 201, "Appointment requested successfully.", { appointment });
});

const listMyAppointments = asyncHandler(async (req, res) => {
  const where =
    req.user.role === "vet"
      ? { vetId: req.user.id }
      : req.user.role === "owner"
      ? { ownerId: req.user.id }
      : {};

  if (req.query.status) where.status = req.query.status;

  const { limit, offset, buildMeta } = getPagination(req.query, 10);

  const { rows: appointments, count: total } = await Appointment.findAndCountAll({
    where,
    include: [
      { model: Pet, as: "pet" },
      { model: User, as: "owner", attributes: ["id", "name", "email", "phone"] },
      { model: User, as: "vet", attributes: ["id", "name", "email", "phone"] },
    ],
    order: [["scheduledAt", "DESC"]],
    limit,
    offset,
    distinct: true,
  });

  return success(
    res,
    200,
    "Appointments fetched successfully.",
    { appointments },
    buildMeta(total)
  );
});

const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByPk(req.params.id, {
    include: [
      { model: Pet, as: "pet" },
      { model: User, as: "owner", attributes: ["id", "name", "email", "phone"] },
      { model: User, as: "vet", attributes: ["id", "name", "email", "phone"] },
    ],
  });
  if (!appointment) return failure(res, 404, "Appointment not found.");

  const isParty =
    appointment.ownerId === req.user.id ||
    appointment.vetId === req.user.id ||
    req.user.role === "admin";
  if (!isParty) return failure(res, 403, "You do not have access to this appointment.");

  return success(res, 200, "Appointment fetched successfully.", { appointment });
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findByPk(req.params.id);
  if (!appointment) return failure(res, 404, "Appointment not found.");

  const isParty =
    appointment.ownerId === req.user.id ||
    appointment.vetId === req.user.id ||
    req.user.role === "admin";
  if (!isParty) return failure(res, 403, "You do not have access to this appointment.");

  const { status, cancellationReason, scheduledAt } = req.body;
  const updates = { status };
  if (cancellationReason) updates.cancellationReason = cancellationReason;
  if (scheduledAt) updates.scheduledAt = scheduledAt;

  await appointment.update(updates);

  const notifyUserId =
    req.user.id === appointment.ownerId ? appointment.vetId : appointment.ownerId;

  const notif = await Notification.create({
    userId: notifyUserId,
    type: "appointment",
    title: `Appointment ${status}`,
    body: `Your appointment status was updated to "${status}".`,
    link: `/appointments/${appointment.id}`,
  });

  const io = getIO();
  if (io) io.to(`user:${notifyUserId}`).emit("notification", notif);

  return success(res, 200, "Appointment updated successfully.", { appointment });
});

// Simple availability check: list vet's confirmed/pending appointments for a given date
const getVetAvailability = asyncHandler(async (req, res) => {
  const { vetId, date } = req.query;
  if (!vetId || !date) return failure(res, 400, "vetId and date are required.");

  const start = new Date(`${date}T00:00:00`);
  const end = new Date(`${date}T23:59:59`);

  const { Op } = require("sequelize");
  const appointments = await Appointment.findAll({
    where: {
      vetId,
      scheduledAt: { [Op.between]: [start, end] },
      status: { [Op.in]: ["pending", "confirmed", "rescheduled"] },
    },
    attributes: ["id", "scheduledAt", "durationMinutes", "status"],
  });

  const vetProfile = await VetProfile.findOne({ where: { userId: vetId } });

  return success(res, 200, "Availability fetched.", {
    bookedSlots: appointments,
    weeklyAvailability: vetProfile ? vetProfile.availability : [],
  });
});

module.exports = {
  createAppointment,
  listMyAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  getVetAvailability,
};
