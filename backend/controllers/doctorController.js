
const Doctor = require("../models/Doctor");
const fs = require("fs");
const path = require('path');


exports.getAllDoctors = async (req, res) => {
  const doctors = await Doctor.find();
  res.json(doctors);
};



function formatAvailabilitySlots(slots) {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const formatTime = (d) => {
    const date = new Date(d);
    let h = date.getHours();
    const m = date.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m}${ampm}`;
  };

 
  const mapped = slots.map(slot => {
    const start = new Date(slot.start);
    const end = new Date(slot.end);
    return {
      weekday: start.getDay(),
      startDay: days[start.getDay()],
      endDay: days[end.getDay()],
      startTime: formatTime(start),
      endTime: formatTime(end)
    };
  }).sort((a, b) => a.weekday - b.weekday);

  
  const result = [];
  let i = 0;

  while (i < mapped.length) {
    const current = mapped[i];
    let j = i + 1;
    let end = current;

    while (
      j < mapped.length &&
      mapped[j].startTime === current.startTime &&
      mapped[j].endTime === current.endTime &&
      mapped[j].weekday === end.weekday + 1
    ) {
      end = mapped[j];
      j++;
    }

    if (current.startDay === end.endDay) {
      result.push(`${current.startDay} ${current.startTime}–${current.endTime}`);
    } else {
      result.push(`${current.startDay}–${end.endDay} ${current.startTime}–${current.endTime}`);
    }

    i = j;
  }

  return result;
}

// GET doctor by ID and format slots
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    const formattedSlots = formatAvailabilitySlots(doctor.availabilitySlots);

    res.json({
      ...doctor._doc,
      availabilitySlots: formattedSlots
    });

  } catch (err) {
    console.error("Get doctor error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


exports.addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      specialization,
      experience,
      education,
      certifications,
      languages,
      hospital,
      availabilitySlots 
    } = req.body;

    const slots = Array.isArray(availabilitySlots)
      ? availabilitySlots
      : JSON.parse(availabilitySlots || "[]");


    const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

    const newDoctor = new Doctor({
      name,
      email,
      phone,
      specialization,
      experience,
      education,
      certifications,
      languages,
      hospital,
      image: imagePath,
      availabilitySlots: slots,
    });

    await newDoctor.save();
    res.status(201).json({ success: true, message: "Doctor added successfully" });
  } catch (error) {
    console.error("Add Doctor Error:", error.message);
    res.status(500).json({ success: false, message: "Failed to add doctor" });
  }
};

exports.updateDoctor = async (req, res) => {
  try {
    const { name, specialization, email, phone } = req.body;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });

    // Replace image if new one uploaded
    if (req.file) {
      if (doctor.image) {
        const oldPath = path.join(__dirname, "..", "public", doctor.image);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      doctor.image = `/uploads/${req.file.filename}`;
    }

    doctor.name = name;
    doctor.specialization = specialization;
    doctor.email = email;
    doctor.phone = phone;

    await doctor.save();
    res.json({ success: true, message: "Doctor updated successfully", doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });

    if (doctor.image) {
      const imagePath = path.join(__dirname, "..", "public", doctor.image);
      if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
    }

    await Doctor.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Doctor deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};



exports.searchDoctors = async (req, res) => {
  const query = req.query.q || "";
  try {
    const regex = new RegExp(query, "i"); 
    const doctors = await Doctor.find({
      $or: [{ name: regex }, { specialization: regex }],
    });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};
