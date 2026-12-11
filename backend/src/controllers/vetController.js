const { Op } = require("sequelize");
const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { getPagination } = require("../utils/paginate");
const { VetProfile, User } = require("../models");

// Owner-facing: list all vets (verified vets are shown first), with optional search
const listVets = asyncHandler(async (req, res) => {
  const { search, specialization } = req.query;
  const { limit, offset, buildMeta } = getPagination(req.query, 9);

  const userWhere = {};
  if (search) {
    userWhere.name = { [Op.like]: `%${search}%` };
  }

  const profileWhere = {};
  if (specialization) profileWhere.specialization = { [Op.like]: `%${specialization}%` };

  const { rows: vets, count: total } = await VetProfile.findAndCountAll({
    where: profileWhere,
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id", "name", "email", "phone", "avatarUrl"],
        where: Object.keys(userWhere).length ? userWhere : undefined,
      },
    ],
    order: [
      ["isVerified", "DESC"],
      ["averageRating", "DESC"],
    ],
    limit,
    offset,
    distinct: true,
  });

  return success(res, 200, "Veterinarians fetched successfully.", { vets }, buildMeta(total));
});

const getVetById = asyncHandler(async (req, res) => {
  const vet = await VetProfile.findByPk(req.params.id, {
    include: [{ model: User, as: "user", attributes: ["id", "name", "email", "phone", "avatarUrl"] }],
  });
  if (!vet) return failure(res, 404, "Veterinarian not found.");
  return success(res, 200, "Veterinarian fetched successfully.", { vet });
});

const updateMyVetProfile = asyncHandler(async (req, res) => {
  const profile = await VetProfile.findOne({ where: { userId: req.user.id } });
  if (!profile) return failure(res, 404, "Vet profile not found.");

  const allowedFields = [
    "specialization",
    "qualification",
    "licenseNumber",
    "experienceYears",
    "clinicName",
    "clinicAddress",
    "consultationFee",
    "bio",
    "availability",
  ];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  await profile.update(updates);
  return success(res, 200, "Vet profile updated successfully.", { vetProfile: profile });
});

const getMyVetProfile = asyncHandler(async (req, res) => {
  const profile = await VetProfile.findOne({
    where: { userId: req.user.id },
    include: [{ model: User, as: "user", attributes: ["id", "name", "email", "phone"] }],
  });
  if (!profile) return failure(res, 404, "Vet profile not found.");
  return success(res, 200, "Vet profile fetched.", { vetProfile: profile });
});

module.exports = { listVets, getVetById, updateMyVetProfile, getMyVetProfile };
