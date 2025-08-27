const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/connectDB");
const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const admindashboard = require('./routes/admindashboard');
const adminRoutes = require("./routes/authRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const userRoutes = require("./routes/userRoute");

dotenv.config();
connectDB();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

app.use("/api/auth", authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', admindashboard);
app.use("/api/reviews", reviewRoutes);
app.use("/api/user", userRoutes);


const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
