const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Prescription extends Model {}

Prescription.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    petId: { type: DataTypes.UUID, allowNull: false },
    vetId: { type: DataTypes.UUID, allowNull: false },
    appointmentId: { type: DataTypes.UUID, allowNull: true },
    medicineName: { type: DataTypes.STRING, allowNull: false },
    dosage: { type: DataTypes.STRING, allowNull: true },
    frequencyPerDay: { type: DataTypes.INTEGER, defaultValue: 1 },
    durationDays: { type: DataTypes.INTEGER, defaultValue: 1 },
    startDate: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
    instructions: { type: DataTypes.TEXT, allowNull: true },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    modelName: "Prescription",
    tableName: "prescriptions",
    timestamps: true,
  }
);

module.exports = Prescription;
