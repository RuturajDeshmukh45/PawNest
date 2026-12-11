const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Vaccination extends Model {}

Vaccination.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    petId: { type: DataTypes.UUID, allowNull: false },
    vetId: { type: DataTypes.UUID, allowNull: true },
    vaccineName: { type: DataTypes.STRING, allowNull: false },
    dateAdministered: { type: DataTypes.DATEONLY, allowNull: true },
    dueDate: { type: DataTypes.DATEONLY, allowNull: true },
    certificateUrl: { type: DataTypes.STRING, allowNull: true },
    reminderSent: { type: DataTypes.BOOLEAN, defaultValue: false },
    status: {
      type: DataTypes.ENUM("upcoming", "completed", "overdue"),
      defaultValue: "upcoming",
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    sequelize,
    modelName: "Vaccination",
    tableName: "vaccinations",
    timestamps: true,
  }
);

module.exports = Vaccination;
