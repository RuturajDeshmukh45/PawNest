const sequelize = require("../config/database");
const User = require("./User");
const RefreshToken = require("./RefreshToken");
const VetProfile = require("./VetProfile");
const Pet = require("./Pet");
const MedicalRecord = require("./MedicalRecord");
const Vaccination = require("./Vaccination");
const Appointment = require("./Appointment");
const Prescription = require("./Prescription");
const Message = require("./Message");
const Review = require("./Review");
const Notification = require("./Notification");

// ----- Associations -----

// User <-> RefreshToken
User.hasMany(RefreshToken, { foreignKey: "userId", onDelete: "CASCADE" });
RefreshToken.belongsTo(User, { foreignKey: "userId" });

// User <-> VetProfile (1:1)
User.hasOne(VetProfile, { foreignKey: "userId", onDelete: "CASCADE" });
VetProfile.belongsTo(User, { foreignKey: "userId", as: "user" });

// User(owner) <-> Pet
User.hasMany(Pet, { foreignKey: "ownerId", as: "pets", onDelete: "CASCADE" });
Pet.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

// Pet <-> MedicalRecord
Pet.hasMany(MedicalRecord, { foreignKey: "petId", as: "medicalRecords", onDelete: "CASCADE" });
MedicalRecord.belongsTo(Pet, { foreignKey: "petId", as: "pet" });
User.hasMany(MedicalRecord, { foreignKey: "vetId", as: "medicalRecordsAsVet" });
MedicalRecord.belongsTo(User, { foreignKey: "vetId", as: "vet" });

// Pet <-> Vaccination
Pet.hasMany(Vaccination, { foreignKey: "petId", as: "vaccinations", onDelete: "CASCADE" });
Vaccination.belongsTo(Pet, { foreignKey: "petId", as: "pet" });
User.hasMany(Vaccination, { foreignKey: "vetId", as: "vaccinationsAsVet" });
Vaccination.belongsTo(User, { foreignKey: "vetId", as: "vet" });

// Appointment
Pet.hasMany(Appointment, { foreignKey: "petId", as: "appointments", onDelete: "CASCADE" });
Appointment.belongsTo(Pet, { foreignKey: "petId", as: "pet" });
User.hasMany(Appointment, { foreignKey: "ownerId", as: "appointmentsAsOwner" });
Appointment.belongsTo(User, { foreignKey: "ownerId", as: "owner" });
User.hasMany(Appointment, { foreignKey: "vetId", as: "appointmentsAsVet" });
Appointment.belongsTo(User, { foreignKey: "vetId", as: "vet" });

// Prescription
Pet.hasMany(Prescription, { foreignKey: "petId", as: "prescriptions", onDelete: "CASCADE" });
Prescription.belongsTo(Pet, { foreignKey: "petId", as: "pet" });
User.hasMany(Prescription, { foreignKey: "vetId", as: "prescriptionsAsVet" });
Prescription.belongsTo(User, { foreignKey: "vetId", as: "vet" });
Appointment.hasMany(Prescription, { foreignKey: "appointmentId", as: "prescriptions" });
Prescription.belongsTo(Appointment, { foreignKey: "appointmentId", as: "appointment" });

// Message
User.hasMany(Message, { foreignKey: "senderId", as: "sentMessages" });
User.hasMany(Message, { foreignKey: "receiverId", as: "receivedMessages" });
Message.belongsTo(User, { foreignKey: "senderId", as: "sender" });
Message.belongsTo(User, { foreignKey: "receiverId", as: "receiver" });

// Review
User.hasMany(Review, { foreignKey: "ownerId", as: "reviewsGiven" });
User.hasMany(Review, { foreignKey: "vetId", as: "reviewsReceived" });
Review.belongsTo(User, { foreignKey: "ownerId", as: "owner" });
Review.belongsTo(User, { foreignKey: "vetId", as: "vet" });

// Notification
User.hasMany(Notification, { foreignKey: "userId", as: "notifications", onDelete: "CASCADE" });
Notification.belongsTo(User, { foreignKey: "userId" });

module.exports = {
  sequelize,
  User,
  RefreshToken,
  VetProfile,
  Pet,
  MedicalRecord,
  Vaccination,
  Appointment,
  Prescription,
  Message,
  Review,
  Notification,
};
