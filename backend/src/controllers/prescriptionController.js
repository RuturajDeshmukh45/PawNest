const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { Prescription, Pet, User, Notification } = require("../models");
const { getIO } = require("../sockets");

async function assertPetAccess(petId, user) {
  const pet = await Pet.findByPk(petId);
  if (!pet) return { ok: false, status: 404, message: "Pet not found." };
  if (user.role === "admin") return { ok: true, pet };
  if (user.role === "owner" && pet.ownerId === user.id) return { ok: true, pet };
  if (user.role === "vet") return { ok: true, pet };
  return { ok: false, status: 403, message: "Access denied." };
}

const createPrescription = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  if (req.user.role !== "vet" && req.user.role !== "admin") {
    return failure(res, 403, "Only veterinarians can add prescriptions.");
  }
  const check = await assertPetAccess(petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  const prescription = await Prescription.create({
    ...req.body,
    petId,
    vetId: req.user.id,
  });

  const notif = await Notification.create({
    userId: check.pet.ownerId,
    type: "medicine",
    title: "New prescription added",
    body: `A new prescription (${prescription.medicineName}) was added for ${check.pet.name}.`,
    link: `/pets/${petId}`,
  });
  const io = getIO();
  if (io) io.to(`user:${check.pet.ownerId}`).emit("notification", notif);

  return success(res, 201, "Prescription added successfully.", { prescription });
});

const listPrescriptions = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  const check = await assertPetAccess(petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  const prescriptions = await Prescription.findAll({
    where: { petId },
    include: [{ model: User, as: "vet", attributes: ["id", "name"] }],
    order: [["startDate", "DESC"]],
  });

  return success(res, 200, "Prescriptions fetched successfully.", { prescriptions });
});

const updatePrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findByPk(req.params.id);
  if (!prescription) return failure(res, 404, "Prescription not found.");
  if (req.user.role !== "admin" && prescription.vetId !== req.user.id) {
    return failure(res, 403, "Only the prescribing veterinarian can edit this.");
  }
  await prescription.update(req.body);
  return success(res, 200, "Prescription updated successfully.", { prescription });
});

module.exports = { createPrescription, listPrescriptions, updatePrescription };
