const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { getPagination } = require("../utils/paginate");
const { User, VetProfile, Pet, Appointment, Review } = require("../models");

const dashboardStats = asyncHandler(async (req, res) => {
  const [totalOwners, totalVets, totalPets, totalAppointments, pendingVetVerifications] =
    await Promise.all([
      User.count({ where: { role: "owner" } }),
      User.count({ where: { role: "vet" } }),
      Pet.count({ where: { isActive: true } }),
      Appointment.count(),
      VetProfile.count({ where: { verificationStatus: "pending" } }),
    ]);

  const appointmentsByStatus = await Appointment.findAll({
    attributes: ["status", [Appointment.sequelize.fn("COUNT", "*"), "count"]],
    group: ["status"],
    raw: true,
  });

  return success(res, 200, "Dashboard stats fetched successfully.", {
    totalOwners,
    totalVets,
    totalPets,
    totalAppointments,
    pendingVetVerifications,
    appointmentsByStatus,
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const where = role ? { role } : {};
  const { limit, offset, buildMeta } = getPagination(req.query, 10);
  const { rows: users, count: total } = await User.findAndCountAll({
    where,
    attributes: { exclude: ["password", "passwordResetToken", "passwordResetExpires"] },
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  return success(res, 200, "Users fetched successfully.", { users }, buildMeta(total));
});

const toggleUserActive = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return failure(res, 404, "User not found.");
  await user.update({ isActive: !user.isActive });
  return success(res, 200, `User ${user.isActive ? "activated" : "deactivated"}.`, { user });
});

const listPendingVets = asyncHandler(async (req, res) => {
  const { limit, offset, buildMeta } = getPagination(req.query, 10);
  const { rows: vets, count: total } = await VetProfile.findAndCountAll({
    where: { verificationStatus: "pending" },
    include: [{ model: User, as: "user", attributes: ["id", "name", "email", "phone"] }],
    limit,
    offset,
    distinct: true,
  });
  return success(res, 200, "Pending vet verifications fetched.", { vets }, buildMeta(total));
});

const reviewVetVerification = asyncHandler(async (req, res) => {
  const { status } = req.body; // "approved" | "rejected"
  if (!["approved", "rejected"].includes(status)) {
    return failure(res, 400, "status must be 'approved' or 'rejected'.");
  }
  const profile = await VetProfile.findByPk(req.params.id);
  if (!profile) return failure(res, 404, "Vet profile not found.");

  await profile.update({
    verificationStatus: status,
    isVerified: status === "approved",
  });

  return success(res, 200, `Vet verification ${status}.`, { vetProfile: profile });
});

module.exports = {
  dashboardStats,
  listUsers,
  toggleUserActive,
  listPendingVets,
  reviewVetVerification,
};
