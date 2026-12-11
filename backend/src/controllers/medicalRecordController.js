const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { MedicalRecord, Pet, User } = require("../models");

async function assertPetAccess(petId, user) {
  const pet = await Pet.findByPk(petId);
  if (!pet) return { ok: false, status: 404, message: "Pet not found." };
  if (user.role === "admin") return { ok: true, pet };
  if (user.role === "owner" && pet.ownerId === user.id) return { ok: true, pet };
  if (user.role === "vet") return { ok: true, pet }; // simplified access model
  return { ok: false, status: 403, message: "Access denied." };
}

const createMedicalRecord = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  const check = await assertPetAccess(petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  const record = await MedicalRecord.create({
    ...req.body,
    petId,
    vetId: req.user.role === "vet" ? req.user.id : req.body.vetId || null,
  });

  return success(res, 201, "Medical record added successfully.", { record });
});

const listMedicalRecords = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  const check = await assertPetAccess(petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  const records = await MedicalRecord.findAll({
    where: { petId },
    include: [{ model: User, as: "vet", attributes: ["id", "name"] }],
    order: [["visitDate", "DESC"]],
  });

  return success(res, 200, "Medical records fetched successfully.", { records });
});

const updateMedicalRecord = asyncHandler(async (req, res) => {
  const record = await MedicalRecord.findByPk(req.params.id);
  if (!record) return failure(res, 404, "Medical record not found.");

  const check = await assertPetAccess(record.petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  await record.update(req.body);
  return success(res, 200, "Medical record updated successfully.", { record });
});

const deleteMedicalRecord = asyncHandler(async (req, res) => {
  const record = await MedicalRecord.findByPk(req.params.id);
  if (!record) return failure(res, 404, "Medical record not found.");

  const check = await assertPetAccess(record.petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  await record.destroy();
  return success(res, 200, "Medical record deleted successfully.");
});

module.exports = {
  createMedicalRecord,
  listMedicalRecords,
  updateMedicalRecord,
  deleteMedicalRecord,
};
