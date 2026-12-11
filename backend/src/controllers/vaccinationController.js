const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { Vaccination, Pet, User } = require("../models");

async function assertPetAccess(petId, user) {
  const pet = await Pet.findByPk(petId);
  if (!pet) return { ok: false, status: 404, message: "Pet not found." };
  if (user.role === "admin") return { ok: true, pet };
  if (user.role === "owner" && pet.ownerId === user.id) return { ok: true, pet };
  if (user.role === "vet") return { ok: true, pet };
  return { ok: false, status: 403, message: "Access denied." };
}

const createVaccination = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  const check = await assertPetAccess(petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  const vaccination = await Vaccination.create({
    ...req.body,
    petId,
    vetId: req.user.role === "vet" ? req.user.id : req.body.vetId || null,
  });

  return success(res, 201, "Vaccination record added successfully.", { vaccination });
});

const listVaccinations = asyncHandler(async (req, res) => {
  const { petId } = req.params;
  const check = await assertPetAccess(petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  const vaccinations = await Vaccination.findAll({
    where: { petId },
    include: [{ model: User, as: "vet", attributes: ["id", "name"] }],
    order: [["dueDate", "ASC"]],
  });

  return success(res, 200, "Vaccination records fetched successfully.", { vaccinations });
});

const updateVaccination = asyncHandler(async (req, res) => {
  const vaccination = await Vaccination.findByPk(req.params.id);
  if (!vaccination) return failure(res, 404, "Vaccination record not found.");

  const check = await assertPetAccess(vaccination.petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  await vaccination.update(req.body);
  return success(res, 200, "Vaccination record updated successfully.", { vaccination });
});

const deleteVaccination = asyncHandler(async (req, res) => {
  const vaccination = await Vaccination.findByPk(req.params.id);
  if (!vaccination) return failure(res, 404, "Vaccination record not found.");

  const check = await assertPetAccess(vaccination.petId, req.user);
  if (!check.ok) return failure(res, check.status, check.message);

  await vaccination.destroy();
  return success(res, 200, "Vaccination record deleted successfully.");
});

// Upcoming/due vaccinations across all of the current owner's pets
const listUpcomingForOwner = asyncHandler(async (req, res) => {
  const { Op } = require("sequelize");
  const pets = await Pet.findAll({ where: { ownerId: req.user.id }, attributes: ["id"] });
  const petIds = pets.map((p) => p.id);

  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);

  const vaccinations = await Vaccination.findAll({
    where: {
      petId: { [Op.in]: petIds },
      dueDate: { [Op.lte]: in30Days.toISOString().slice(0, 10) },
      status: { [Op.ne]: "completed" },
    },
    include: [{ model: Pet, as: "pet", attributes: ["id", "name", "species"] }],
    order: [["dueDate", "ASC"]],
  });

  return success(res, 200, "Upcoming vaccinations fetched.", { vaccinations });
});

module.exports = {
  createVaccination,
  listVaccinations,
  updateVaccination,
  deleteVaccination,
  listUpcomingForOwner,
};
