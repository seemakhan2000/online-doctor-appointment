const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  try {
    const res = await fetch(`${BASE_URL}/api/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      showToast("Login successful!", "success");

      const params = new URLSearchParams(window.location.search);
      const redirect = params.get("redirect");
      const doctorId = params.get("doctorId");

      setTimeout(() => {
        if (redirect) {
          window.location.href = `${redirect}?doctorId=${doctorId}`;
        } else {
          window.location.href = "book-appointment.html";
        }
      }, 4000);
    } else {
      showToast(data.message || "Invalid credentials", "danger");
    }
  } catch (err) {
    console.error("Login error:", err);
    showToast("Something went wrong", "danger");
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
