 const doctorSelect = document.getElementById("doctorSelect");
    const appointmentForm = document.getElementById("appointmentForm");

    function getDoctorIdFromURL() {
      const params = new URLSearchParams(window.location.search);
      return params.get("doctorId");
    }

    async function fetchDoctorById() {
      const doctorId = getDoctorIdFromURL();
      if (!doctorId) {
        showToast("Invalid link. Doctor ID missing.", "danger");
        return;
      }

      try {
        const res = await fetch(`${BASE_URL}/api/doctors/${doctorId}`);
        if (!res.ok) throw new Error("Doctor not found");

        const doctor = await res.json();

        doctorSelect.innerHTML = "";
        const option = document.createElement("option");
        option.value = doctor._id;
        option.textContent = `${doctor.name} (${doctor.specialization})`;
        option.selected = true;
        doctorSelect.appendChild(option);
        doctorSelect.disabled = true;

      } catch (err) {
        showToast("Failed to fetch doctor", "danger");
        console.error(err);
      }
    }

    function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `custom-toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="bi ${type === 'success' ? 'bi-check' : 'bi-x'}"></i>
    </div>
    <div>${message}</div>`;
  document.getElementById('customToastContainer').appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

    // Form Submission
    appointmentForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("patientName").value.trim();
      const doctorId = doctorSelect.value;
      const date = document.getElementById("date").value;
      const time = document.getElementById("time").value;

      if (!name || !doctorId || !date || !time) {
        showToast("Please fill all fields", "danger");
        return;
      }

      const payload = {
        doctor: doctorId,
        patientName: name,
        date,
        time,
      };

      try {
        const res = await fetch(`${BASE_URL}/api/appointments`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();

       if (res.ok) {
  showToast("Appointment booked successfully!", "success");
  appointmentForm.reset();
  setTimeout(() => {
    window.location.href = "./index.html";
  }, 1500);
} else {
  showToast(data.message || "Failed to book appointment", "danger");
}

      } catch (err) {
        console.error("Booking error:", err);
        showToast("Something went wrong", "danger");
      }
    });