const cron = require("node-cron");
const { Op } = require("sequelize");
const { Vaccination, Prescription, Pet, Notification } = require("../models");
const { getIO } = require("../sockets");

async function runVaccinationReminderCheck() {
  const in3Days = new Date();
  in3Days.setDate(in3Days.getDate() + 3);
  const today = new Date().toISOString().slice(0, 10);

  const dueSoon = await Vaccination.findAll({
    where: {
      dueDate: { [Op.between]: [today, in3Days.toISOString().slice(0, 10)] },
      reminderSent: false,
      status: { [Op.ne]: "completed" },
    },
    include: [{ model: Pet, as: "pet" }],
  });

  for (const vaccination of dueSoon) {
    if (!vaccination.pet) continue;
    const notif = await Notification.create({
      userId: vaccination.pet.ownerId,
      type: "vaccination",
      title: "Vaccination due soon",
      body: `${vaccination.pet.name}'s ${vaccination.vaccineName} vaccination is due on ${vaccination.dueDate}.`,
      link: `/pets/${vaccination.petId}`,
    });
    const io = getIO();
    if (io) io.to(`user:${vaccination.pet.ownerId}`).emit("notification", notif);
    await vaccination.update({ reminderSent: true });
  }

  // Mark overdue vaccinations
  await Vaccination.update(
    { status: "overdue" },
    {
      where: {
        dueDate: { [Op.lt]: today },
        status: { [Op.notIn]: ["completed", "overdue"] },
      },
    }
  );

  return dueSoon.length;
}

async function runMedicineReminderCheck() {
  const active = await Prescription.findAll({
    where: { active: true },
    include: [{ model: Pet, as: "pet" }],
  });

  const now = new Date();
  let sent = 0;
  for (const rx of active) {
    if (!rx.pet) continue;
    const start = new Date(rx.startDate);
    const end = new Date(start);
    end.setDate(end.getDate() + (rx.durationDays || 1));

    if (now >= start && now <= end) {
      const notif = await Notification.create({
        userId: rx.pet.ownerId,
        type: "medicine",
        title: "Medicine reminder",
        body: `Time to give ${rx.pet.name} their dose of ${rx.medicineName} (${rx.dosage || ""}).`,
        link: `/pets/${rx.petId}`,
      });
      const io = getIO();
      if (io) io.to(`user:${rx.pet.ownerId}`).emit("notification", notif);
      sent += 1;
    } else if (now > end && rx.active) {
      await rx.update({ active: false });
    }
  }
  return sent;
}

function startReminderJobs() {
  // Runs every day at 8:00 AM server time
  cron.schedule("0 8 * * *", async () => {
    try {
      await runVaccinationReminderCheck();
      await runMedicineReminderCheck();
    } catch (err) {
      console.error("Reminder job failed:", err.message);
    }
  });
  console.log("Reminder cron jobs scheduled (daily at 08:00).");
}

module.exports = { startReminderJobs, runVaccinationReminderCheck, runMedicineReminderCheck };
