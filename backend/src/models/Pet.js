const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/database");

class Pet extends Model {}

Pet.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    ownerId: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    species: { type: DataTypes.STRING, allowNull: false }, // Dog, Cat, Bird, etc.
    breed: { type: DataTypes.STRING, allowNull: true },
    gender: { type: DataTypes.ENUM("male", "female", "unknown"), defaultValue: "unknown" },
    dob: { type: DataTypes.DATEONLY, allowNull: true },
    weightKg: { type: DataTypes.FLOAT, allowNull: true },
    color: { type: DataTypes.STRING, allowNull: true },
    microchipNumber: { type: DataTypes.STRING, allowNull: true },
    allergies: { type: DataTypes.TEXT, allowNull: true },
    photoUrl: { type: DataTypes.STRING, allowNull: true },
    emergencyContactName: { type: DataTypes.STRING, allowNull: true },
    emergencyContactPhone: { type: DataTypes.STRING, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    sequelize,
    modelName: "Pet",
    tableName: "pets",
    timestamps: true,
  }
);

module.exports = Pet;
