const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const formatDateTime = (datetime) => {
  const d = new Date(datetime);
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const year = d.getFullYear();
  const date = `${day}/${month}/${year}`;

  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const time = `${hours}:${minutes}${ampm}`;

  return { date, time };
};


exports.bookAppointment = async (req, res) => {
  try {
    const { doctor, patientName, date, time } = req.body;
    if (!doctor || !patientName || !date || !time) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const doctorExists = await Doctor.findById(doctor);
    if (!doctorExists) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    const datetime = new Date(`${date}T${time}`);

    const appointment = new Appointment({
      doctor,
      patientName,
      datetime,
    });

    await appointment.save();

    res.status(201).json({ message: "Appointment booked successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
    

exports.getAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};

    const appointments = await Appointment.find(query).populate("doctor").sort({ datetime: -1 });

    const formatted = appointments.map((app) => {
      const { date, time } = formatDateTime(app.datetime);
      return {
        _id: app._id,
        patientName: app.patientName,
        doctor: app.doctor?.name || "Unknown",
        date,
        time,
        status: app.status || "pending",
      };
    });

    res.json({ success: true, appointments: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};



exports.confirmAppointment = async (req, res) => {
  try {
    const id = req.params.id;
    const updated = await Appointment.findByIdAndUpdate(id, { status: "confirmed" }, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: "Appointment not found" });
    res.json({ success: true, message: "Appointment confirmed" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteAppointment = async (req, res) => {
  try {
    const id = req.params.id;
    const deleted = await Appointment.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Appointment not found" });
    res.json({ success: true, message: "Appointment deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
