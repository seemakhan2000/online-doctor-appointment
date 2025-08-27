
loadComponent("navbar-container", "../components/user-navbar.html");
loadComponent("footer-container", "../components/user-footer.html");

const params = new URLSearchParams(window.location.search);
const doctorId = params.get("doctorId");

async function loadDoctorProfile() {
  if (!doctorId) return;

  try {
    const res = await fetch(`${BASE_URL}/api/doctors/${doctorId}`);
    const doctor = await res.json();

    document.getElementById("doctorImage").src = BASE_URL + doctor.image;
    document.getElementById("doctorName").textContent = doctor.name;
    document.getElementById("doctorSpecialization").textContent = doctor.specialization;
    document.getElementById("doctorExperience").textContent = doctor.experience || 'N/A';
    document.getElementById("doctorEducation").textContent = doctor.education || 'N/A';
    document.getElementById("doctorCertifications").textContent = doctor.certifications || 'N/A';
    document.getElementById("doctorLanguages").textContent = doctor.languages || 'N/A';
    document.getElementById("doctorHospital").textContent = doctor.hospital || 'N/A';
    document.getElementById("doctorRating").textContent = doctor.rating ? `${doctor.rating} / 5` : 'No ratings yet';

    const slotContainer = document.getElementById("availableSlots");
    slotContainer.innerHTML = '';
    doctor.availabilitySlots.forEach(slot => {
      const div = document.createElement("div");
      div.className = "col-md-4";
      div.innerHTML = `<div class="slot-box">${slot}</div>`;
      slotContainer.appendChild(div);
    });

 const bookBtn = document.getElementById("bookAppointmentBtn");
    bookBtn.addEventListener("click", (e) => {
      e.preventDefault();

      const user = localStorage.getItem("userToken"); 
      if (!user) {
        showToast("Please login or signup first to book an appointment", "danger");
        window.location.href = "login.html?redirect=book-appointment.html&doctorId=" + doctor._id;
        return;
      }

      window.location.href = `book-appointment.html?doctorId=${doctor._id}`;
    });
  } catch (err) {
    console.error("Failed to load doctor profile", err);
  }
}

async function loadReviews(doctorId) {
  try {
    const res = await fetch(`${BASE_URL}/api/reviews/${doctorId}`);
    const reviews = await res.json();

    const container = document.getElementById("reviewList");
    container.innerHTML = "";

    if (!reviews.length) {
      container.innerHTML = `
        <div class="col-12">
          <div class="alert alert-info text-center">
            No reviews yet. Be the first to review this doctor.
          </div>
        </div>`;
      return;
    }

    reviews.forEach((r) => {
      const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
      container.innerHTML += `
        <div class="col-md-6">
          <div class="p-3 border rounded shadow-sm bg-white h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="text-warning">${stars}</span>
            </div>
            <p class="mb-1 text-secondary">${r.comment}</p>
            <small class="text-muted">${new Date(r.createdAt).toLocaleString()}</small>
          </div>
        </div>`;
    });
  } catch (err) {
    console.error("Failed to load reviews", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadDoctorProfile();

  if (doctorId) {
    loadReviews(doctorId);
  }

  
 document.getElementById("submitReviewForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const rating = document.getElementById("reviewRating").value;
  const comment = document.getElementById("reviewComment").value;

  const res = await fetch(`${BASE_URL}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
   body: JSON.stringify({
  doctor: doctorId,  
  rating,
  comment,
}),

  });

  const data = await res.json();
  if (res.ok) {
    showToast("Review submitted successfully", "success");
    document.getElementById("submitReviewForm").reset();
    loadReviews(doctorId);
  } else {
    showToast(data.message || "Review failed", "danger");
  }
});
});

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







