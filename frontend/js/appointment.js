
async function fetchDoctors() {
  try {
    const res = await fetch(`${BASE_URL}/api/doctors`);
    const doctors = await res.json();
    const doctorSelect = document.getElementById("doctorSelect");
    doctorSelect.innerHTML = '<option value="">Select a doctor</option>';
    doctors.forEach(doc => {
      const option = document.createElement("option");
      option.value = doc._id;
      option.textContent = `${doc.name} (${doc.specialization})`;
      doctorSelect.appendChild(option);
    });
  } catch (err) {
    showToast("Failed to load doctors", "danger");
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


