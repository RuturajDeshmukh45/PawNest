const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class MedicalRecord extends Model {}

MedicalRecord.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    petId: { type: DataTypes.UUID, allowNull: false },
    vetId: { type: DataTypes.UUID, allowNull: true }, // vet user id, null if owner-added
    appointmentId: { type: DataTypes.UUID, allowNull: true },
    visitDate: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    diagnosis: { type: DataTypes.TEXT, allowNull: true },
    treatment: { type: DataTypes.TEXT, allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    attachmentUrl: { type: DataTypes.STRING, allowNull: true },
  },
  {
    sequelize,
    modelName: "MedicalRecord",
    tableName: "medical_records",
    timestamps: true,
  }
);

module.exports = MedicalRecord;
