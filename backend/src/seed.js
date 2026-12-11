require("dotenv").config();
const { sequelize, User, VetProfile, Pet, Vaccination, Appointment } = require("./models");

async function seed() {
  await sequelize.sync({ force: true });

  const admin = await User.create({
    name: "Admin User",
    email: "admin@pawnest.com",
    password: "Admin@123",
    role: "admin",
  });

  const owner = await User.create({
    name: "Riya Sharma",
    email: "owner@pawnest.com",
    password: "Owner@123",
    role: "owner",
    phone: "9876543210",
  });

  const vetUser = await User.create({
    name: "Dr. Aman Verma",
    email: "vet@pawnest.com",
    password: "Vet@123",
    role: "vet",
    phone: "9123456780",
  });

  const vetProfile = await VetProfile.create({
    userId: vetUser.id,
    specialization: "General Medicine & Surgery",
    qualification: "BVSc & AH",
    licenseNumber: "VET-2024-001",
    experienceYears: 6,
    clinicName: "Amravati Pet Clinic",
    clinicAddress: "Camp Road, Amravati, MH",
    consultationFee: 400,
    bio: "Experienced veterinarian specializing in companion animal care.",
    isVerified: true,
    verificationStatus: "approved",
    availability: [
      { day: "Monday", startTime: "10:00", endTime: "17:00" },
      { day: "Wednesday", startTime: "10:00", endTime: "17:00" },
      { day: "Friday", startTime: "10:00", endTime: "17:00" },
    ],
  });

  const pet = await Pet.create({
    ownerId: owner.id,
    name: "Bruno",
    species: "Dog",
    breed: "Labrador Retriever",
    gender: "male",
    dob: "2022-05-10",
    weightKg: 24.5,
    color: "Golden",
    allergies: "None known",
    emergencyContactName: "Riya Sharma",
    emergencyContactPhone: "9876543210",
  });

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 10);

  await Vaccination.create({
    petId: pet.id,
    vetId: vetUser.id,
    vaccineName: "Rabies Booster",
    dateAdministered: null,
    dueDate: dueDate.toISOString().slice(0, 10),
    status: "upcoming",
  });

  const scheduledAt = new Date();
  scheduledAt.setDate(scheduledAt.getDate() + 2);
  scheduledAt.setHours(11, 0, 0, 0);

  await Appointment.create({
    petId: pet.id,
    ownerId: owner.id,
    vetId: vetUser.id,
    scheduledAt,
    reason: "Annual wellness checkup",
    status: "pending",
  });

  console.log("Seed complete. Demo accounts:");
  console.log("  Admin -> admin@pawnest.com / Admin@123");
  console.log("  Owner -> owner@pawnest.com / Owner@123");
  console.log("  Vet   -> vet@pawnest.com   / Vet@123");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
