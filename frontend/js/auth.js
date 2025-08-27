document.getElementById("adminLoginForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const name = document.getElementById("adminName").value;
  const password = document.getElementById("adminPassword").value;

  try {
    const res = await fetch(`${BASE_URL}/api/auth/admin-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, password }),
    });

    const data = await res.json();

    if (data.success && data.role === "admin") {
      showToast("Login successful", "success");

      localStorage.setItem("role", "admin");

      const modal = bootstrap.Modal.getInstance(document.getElementById("adminLoginModal"));
      modal.hide();

      setTimeout(() => {
        window.location.href = "../pages/admin/add-doctor.html";
      }, 1200); 

    } else {
      showToast("Invalid admin credentials", "error");
    }

  } catch (err) {
    showToast("Server error during admin login", "error");
  }
});

 function logout() {
    localStorage.removeItem("role");
    window.location.href = "../index.html"; 
  }

  window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("adminName").value = "";
  document.getElementById("adminPassword").value = "";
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


const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("patient");
    location.reload();
  });
}


