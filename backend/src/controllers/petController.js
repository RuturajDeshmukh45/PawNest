const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { getPagination } = require("../utils/paginate");
const { Pet, User } = require("../models");

const createPet = asyncHandler(async (req, res) => {
  const pet = await Pet.create({ ...req.body, ownerId: req.user.id });
  return success(res, 201, "Pet added successfully.", { pet });
});

const getMyPets = asyncHandler(async (req, res) => {
  const { limit, offset, buildMeta } = getPagination(req.query, 9);
  const { rows: pets, count: total } = await Pet.findAndCountAll({
    where: { ownerId: req.user.id, isActive: true },
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  return success(res, 200, "Pets fetched successfully.", { pets }, buildMeta(total));
});

async function assertPetAccess(pet, user) {
  if (!pet) return { ok: false, status: 404, message: "Pet not found." };
  if (user.role === "admin") return { ok: true };
  if (user.role === "owner" && pet.ownerId === user.id) return { ok: true };
  if (user.role === "vet") return { ok: true }; // vets can view pets they have appointments with (simplified)
  return { ok: false, status: 403, message: "You do not have access to this pet." };
}

const getPetById = asyncHandler(async (req, res) => {
  const pet = await Pet.findByPk(req.params.id, {
    include: [{ model: User, as: "owner", attributes: ["id", "name", "email", "phone"] }],
  });
  const check = await assertPetAccess(pet, req.user);
  if (!check.ok) return failure(res, check.status, check.message);
  return success(res, 200, "Pet fetched successfully.", { pet });
});

const updatePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findByPk(req.params.id);
  if (!pet) return failure(res, 404, "Pet not found.");
  if (req.user.role !== "admin" && pet.ownerId !== req.user.id) {
    return failure(res, 403, "You can only update your own pets.");
  }
  await pet.update(req.body);
  return success(res, 200, "Pet updated successfully.", { pet });
});

const deletePet = asyncHandler(async (req, res) => {
  const pet = await Pet.findByPk(req.params.id);
  if (!pet) return failure(res, 404, "Pet not found.");
  if (req.user.role !== "admin" && pet.ownerId !== req.user.id) {
    return failure(res, 403, "You can only delete your own pets.");
  }
  await pet.update({ isActive: false });
  return success(res, 200, "Pet removed successfully.");
});

// Emergency info - publicly summarised for quick access (still requires auth)
const getEmergencyInfo = asyncHandler(async (req, res) => {
  const pet = await Pet.findByPk(req.params.id, {
    include: [{ model: User, as: "owner", attributes: ["name", "phone", "email"] }],
  });
  if (!pet) return failure(res, 404, "Pet not found.");
  return success(res, 200, "Emergency info fetched.", {
    pet: {
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      allergies: pet.allergies,
      emergencyContactName: pet.emergencyContactName,
      emergencyContactPhone: pet.emergencyContactPhone,
      owner: pet.owner,
    },
  });
});

module.exports = {
  createPet,
  getMyPets,
  getPetById,
  updatePet,
  deletePet,
  getEmergencyInfo,
};
