const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: String,
  specialization: String,
  email: String,
  phone: String,
  image: String,
  experience: String,
  education: String,
  certifications: String,
  languages: String,
  hospital: String,
  availabilitySlots: [{
    start: { type: Date, required: true },
    end: { type: Date, required: true }
  }],
  rating: Number,

});

module.exports = mongoose.model('Doctor', doctorSchema);

