
document.getElementById("image")?.addEventListener("change", function (event) {
  const file = event.target.files[0];
  const preview = document.getElementById("preview");

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      preview.src = e.target.result;
      preview.style.display = "block";
    };
    reader.readAsDataURL(file);
  } else {
    preview.src = "";
    preview.style.display = "none";
  }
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

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("doctorSearchInput");
  if (searchInput) {
    let searchTimeout;

    searchInput.addEventListener("input", (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        const query = e.target.value.trim();
        filterAndRenderDoctors(query); 
      }, 300);
    });

    fetchAndRenderDoctorsHome();
  }
});



async function fetchAndRenderDoctorsHome(query = "") {
   const url = `${BASE_URL}/api/doctors${query ? `/search?q=${encodeURIComponent(query)}` : ""}`;
  try {
    const res = await fetch(`${BASE_URL}/api/doctors${query ? `/search?q=${encodeURIComponent(query)}` : ""}`);
    const doctors = await res.json();
    const doctorList = document.getElementById("doctor-list");
    if (!doctorList) return;
    doctorList.innerHTML = "";
    if (!doctors.length) {
      doctorList.innerHTML = `
        <div class="col-12 text-center">
          <p class="text-muted">No doctors found.</p>
        </div>`;
      return;
    }

    doctors.forEach((doctor) => {
      const card = document.createElement("div");
      card.className = "col-md-4 mb-4";

      card.innerHTML = `
        <div class="card h-100 shadow-sm">
          <img 
            src="${BASE_URL}${doctor.image}" 
            class="rounded-circle mx-auto d-block mt-3"
            style="width: 250px; height: 250px; object-fit: cover; border: 2px solid #dee2e6;" 
            alt="${doctor.name}" />
          <div class="card-body px-4 py-3">
            <h5 class="card-title mb-3 fs-5">${doctor.name}</h5>
            <p class="card-text mb-2 fs-6"><strong>Specialization:</strong> ${doctor.specialization}</p>
            <p class="card-text fs-6"><strong>Email:</strong> ${doctor.email}</p>
            <p class="card-text fs-6"><strong>Phone:</strong> ${doctor.phone}</p>
            <a href="doctor-profile.html?doctorId=${doctor._id}" 
              class="btn btn-outline-primary d-flex align-items-center justify-content-center gap-2 w-100 mt-3 rounded-pill shadow-sm py-2 bg-white text-primary">
              <i class="bi bi-person-vcard-fill fs-5 text-primary"></i> 
              <span class="fw-semibold">View Profile</span>
            </a>
          </div>
        </div>`;
      
      doctorList.appendChild(card);
    });

  } catch (err) {
    console.error("Error fetching doctors:", err);
  }
}


document.getElementById("addDoctorForm")?.addEventListener("submit", async function (e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
formData.append("availabilitySlots", JSON.stringify(slotList));
  showToast("Adding doctor...", "success");
  setTimeout(async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/doctors`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        showToast("Doctor added successfully!", "success");
        form.reset();
        document.getElementById("preview").style.display = "none";
        renderDoctorsTable();
      } else {
        showToast(`Failed to add doctor: ${data.message}`, "error");
      }
    } catch (error) {
      showToast("Server error while adding doctor.", "error");
    }
  }, 4000); 
});


function editDoctor(index, id) {
  const row = document.querySelectorAll("#doctorTableBody tr")[index];
  document.getElementById("editDoctorId").value = id;
  document.getElementById("editName").value = row.children[1].textContent;
  document.getElementById("editSpecialization").value = row.children[2].textContent;
  document.getElementById("editEmail").value = row.children[3].textContent;
  document.getElementById("editPhone").value = row.children[4].textContent;
  document.getElementById("editPreview").src = row.children[0].querySelector("img").src;
  document.getElementById("editPreview").style.display = "block";

  const modal = new bootstrap.Modal(document.getElementById("editDoctorModal"));
  modal.show();
}

document.getElementById("editDoctorForm")?.addEventListener("submit", async function (e) {
  e.preventDefault();

  const id = document.getElementById("editDoctorId").value;
  const formData = new FormData();
  formData.append("name", document.getElementById("editName").value);
  formData.append("specialization", document.getElementById("editSpecialization").value);
  formData.append("email", document.getElementById("editEmail").value);
  formData.append("phone", document.getElementById("editPhone").value);

  const imageFile = document.getElementById("editImage").files[0];
  if (imageFile) {
    formData.append("image", imageFile);
  }

  try {
  const res = await fetch(`${BASE_URL}/api/doctors/${id}`, {
      method: "PUT",
      body: formData,
    });

    const data = await res.json();
    if (data.success) {
      showToast("Doctor updated successfully", "success");
      setTimeout(() => {
    renderDoctorsTable();
    const modalEl = document.getElementById("editDoctorModal");
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
  }, 2000);
      const modalEl = document.getElementById("editDoctorModal");
      const modal = bootstrap.Modal.getInstance(modalEl);
      modal.hide();
    } else {
      showToast(`Failed to update doctor: ${data.message}`, "error");
    }
  } catch (err) {
    showToast("Server error while updating doctor", "error");
  }
});

document.getElementById("editImage")?.addEventListener("change", function (event) {
  const file = event.target.files[0];
  const preview = document.getElementById("editPreview");
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      preview.src = e.target.result;
      preview.style.display = "block";
    };
    reader.readAsDataURL(file);
  } else {
    preview.src = "";
    preview.style.display = "none";
  }
});

async function deleteDoctor(id) {
  if (!confirm("Are you sure to delete this doctor?")) return;

  showToast("Deleting doctor...", "success");

  setTimeout(async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/doctors/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (data.success) {
        showToast("Doctor deleted successfully", "success");
        renderDoctorsTable();
      } else {
        showToast("Failed to delete doctor", "error");
      }
    } catch (err) {
      showToast("Error deleting doctor", "error");
    }
  }, 4000); 
}

async function renderDoctorsTable() {
  try {
   const res = await fetch(`${BASE_URL}/api/doctors`);
    const doctors = await res.json();
    const tbody = document.getElementById("doctorTableBody");
    tbody.innerHTML = "";

    doctors.forEach((doctor, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `
  <td>
    <img 
      src="${BASE_URL}${doctor.image}" 
      class="rounded-circle border" 
      style="width: 60px; height: 60px; object-fit: cover;" 
      alt="Doctor Image" />
  </td>
  <td>${doctor.name}</td>
  <td>${doctor.specialization}</td>
  <td>${doctor.email}</td>
  <td>${doctor.phone}</td>
  <td>
    <button class="btn btn-sm border me-2" onclick="editDoctor(${index}, '${doctor._id}')"><i class="bi bi-pencil"></i></button>
    <button class="btn btn-sm btn-danger" onclick="deleteDoctor('${doctor._id}')"><i class="bi bi-trash3"></i></button>
  </td>
`;

      tbody.appendChild(row);
    });
  } catch (err) {
    console.error("Error rendering doctors table:", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("doctorTableBody")) {
    renderDoctorsTable();
  }
});

function filterAndRenderDoctors(searchTerm = "") {
  const doctorList = document.getElementById("doctor-list");
  if (!doctorList) return;

  const filteredDoctors = allDoctors.filter((doc) =>
    doc.specialization.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  doctorList.innerHTML = "";

  if (!filteredDoctors.length) {
    doctorList.innerHTML = `
      <div class="col-12 text-center">
        <p class="text-muted">No doctors found.</p>
      </div>`;
    return;
  }

  filteredDoctors.forEach((doctor) => {
    const card = document.createElement("div");
    card.className = "col-md-4 mb-4";
    card.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img 
          src="${BASE_URL}${doctor.image}" 
          class="rounded-circle mx-auto d-block mt-3"
          style="width: 250px; height: 250px; object-fit: cover; border: 2px solid #dee2e6;" 
          alt="${doctor.name}" />
        <div class="card-body px-4 py-3">
          <h5 class="card-title mb-3 fs-5">${doctor.name}</h5>
          <p class="card-text mb-2 fs-6"><strong>Specialization:</strong> ${doctor.specialization}</p>
          <p class="card-text fs-6"><strong>Email:</strong> ${doctor.email}</p>
          <p class="card-text fs-6"><strong>Phone:</strong> ${doctor.phone}</p>
          <a href="doctor-profile.html?doctorId=${doctor._id}" 
            class="btn btn-outline-primary d-flex align-items-center justify-content-center gap-2 w-100 mt-3 rounded-pill shadow-sm py-2 bg-white text-primary">
            <i class="bi bi-person-vcard-fill fs-5 text-primary"></i> 
            <span class="fw-semibold">View Profile</span>
          </a>
        </div>
      </div>`;
    doctorList.appendChild(card);
  });
}

async function fetchAndRenderDoctorsHomes(query = "") {
  const url = `${BASE_URL}/api/doctors`;
 
  try {
    const res = await fetch(url);
    const doctors = await res.json();
    allDoctors = doctors; 

    filterAndRenderDoctors(query); 
  } catch (err) {
    console.error("Error fetching doctors:", err);
  }
}

let allDoctors = []; 

document.getElementById("image")?.addEventListener("change", function (event) {
  const file = event.target.files[0];
  const preview = document.getElementById("preview");

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      preview.src = e.target.result;
      preview.style.display = "block";
    };
    reader.readAsDataURL(file);
  } else {
    preview.src = "";
    preview.style.display = "none";
  }
});

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;
  toast.innerHTML = `
    <div class="toast-icon">
      <i class="bi ${type === "success" ? "bi-check" : "bi-x"}"></i>
    </div>
    <div>${message}</div>`;
  document.getElementById("customToastContainer").appendChild(toast);
  setTimeout(() => toast.remove(), 4000);
}

document.addEventListener("DOMContentLoaded", async () => {
  if (document.getElementById("doctor-list")) {
    await fetchAndRenderDoctors(); 
  }

  if (document.getElementById("doctorTableBody")) {
    renderDoctorsTable();
  }

  const searchInput = document.getElementById("doctorSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.trim();
      filterAndRenderDoctors(query);
    });
  }
});

async function fetchAndRenderDoctors() {
  try {
    const res = await fetch(`${BASE_URL}/api/doctors`);
    const data = await res.json();
    allDoctors = data; 
    renderDoctorCards(allDoctors); 
  } catch (err) {
    console.error("Error fetching doctors:", err);
  }
}

function filterAndRenderDoctors(searchTerm = "") {
  const filtered = allDoctors.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );
  renderDoctorCards(filtered);
}

function renderDoctorCards(doctors) {
  const doctorList = document.getElementById("doctor-list");
  if (!doctorList) return;

  doctorList.innerHTML = "";

  if (!doctors.length) {
    doctorList.innerHTML = `
      <div class="col-12 text-center">
        <p class="text-muted">No doctors found.</p>
      </div>`;
    return;
  }

  doctors.forEach((doctor) => {
    const card = document.createElement("div");
    card.className = "col-md-4 mb-4";
    card.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img 
          src="${BASE_URL}${doctor.image}" 
          class="rounded-circle mx-auto d-block mt-3"
          style="width: 250px; height: 250px; object-fit: cover; border: 2px solid #dee2e6;" 
          alt="${doctor.name}" />
        <div class="card-body px-4 py-3">
          <h5 class="card-title mb-3 fs-5">${doctor.name}</h5>
          <p class="card-text mb-2 fs-6"><strong>Specialization:</strong> ${doctor.specialization}</p>
          <p class="card-text fs-6"><strong>Email:</strong> ${doctor.email}</p>
          <p class="card-text fs-6"><strong>Phone:</strong> ${doctor.phone}</p>
          <a href="doctor-profile.html?doctorId=${doctor._id}" 
            class="btn btn-outline-primary d-flex align-items-center justify-content-center gap-2 w-100 mt-3 rounded-pill shadow-sm py-2 bg-white text-primary">
            <i class="bi bi-person-vcard-fill fs-5 text-primary"></i> 
            <span class="fw-semibold">View Profile</span>
          </a>
        </div>
      </div>`;
    doctorList.appendChild(card);
  });
}
