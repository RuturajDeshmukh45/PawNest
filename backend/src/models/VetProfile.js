const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class VetProfile extends Model {}

VetProfile.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: { type: DataTypes.UUID, allowNull: false, unique: true },
    specialization: { type: DataTypes.STRING, allowNull: true },
    qualification: { type: DataTypes.STRING, allowNull: true },
    licenseNumber: { type: DataTypes.STRING, allowNull: true },
    experienceYears: { type: DataTypes.INTEGER, defaultValue: 0 },
    clinicName: { type: DataTypes.STRING, allowNull: true },
    clinicAddress: { type: DataTypes.STRING, allowNull: true },
    consultationFee: { type: DataTypes.FLOAT, defaultValue: 0 },
    bio: { type: DataTypes.TEXT, allowNull: true },
    isVerified: { type: DataTypes.BOOLEAN, defaultValue: false },
    verificationStatus: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      defaultValue: "pending",
    },
    // JSON array of { day, startTime, endTime } objects
    availability: { type: DataTypes.JSON, defaultValue: [] },
    averageRating: { type: DataTypes.FLOAT, defaultValue: 0 },
    totalReviews: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  {
    sequelize,
    modelName: "VetProfile",
    tableName: "vet_profiles",
    timestamps: true,
  }
);

module.exports = VetProfile;
