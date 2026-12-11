const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { Review, VetProfile, User } = require("../models");

const createReview = asyncHandler(async (req, res) => {
  const { vetId, rating, comment, appointmentId } = req.body;
  if (!vetId || !rating) return failure(res, 400, "vetId and rating are required.");

  const vet = await User.findOne({ where: { id: vetId, role: "vet" } });
  if (!vet) return failure(res, 404, "Veterinarian not found.");

  const review = await Review.create({
    ownerId: req.user.id,
    vetId,
    rating,
    comment,
    appointmentId,
  });

  const profile = await VetProfile.findOne({ where: { userId: vetId } });
  if (profile) {
    const newTotal = profile.totalReviews + 1;
    const newAvg = (profile.averageRating * profile.totalReviews + rating) / newTotal;
    await profile.update({ totalReviews: newTotal, averageRating: Number(newAvg.toFixed(2)) });
  }

  return success(res, 201, "Review submitted successfully.", { review });
});

const listVetReviews = asyncHandler(async (req, res) => {
  const { vetId } = req.params;
  const reviews = await Review.findAll({
    where: { vetId },
    include: [{ model: User, as: "owner", attributes: ["id", "name"] }],
    order: [["createdAt", "DESC"]],
  });
  return success(res, 200, "Reviews fetched successfully.", { reviews });
});

module.exports = { createReview, listVetReviews };
