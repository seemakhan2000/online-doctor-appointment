
    window.addEventListener("DOMContentLoaded", async () => {
      loadComponent("#navbar", "../../components/admin-navbar.html");
      loadComponent("#footer", "../../components/admin-footer.html");
      if (localStorage.getItem("role") !== "admin") {
        alert("Access denied. Admins only.");
        window.location.href = "login.html";
        return;
      }
      try {
        const res = await fetch(`${BASE_URL}/api/admin`);
        const data = await res.json();

        if (data.success) {
          document.getElementById("totalDoctors").textContent = data.stats.totalDoctors;
          document.getElementById("appointmentsToday").textContent = data.stats.appointmentsToday;
          document.getElementById("totalPatients").textContent = data.stats.totalPatients;
          document.getElementById("totalAppointments").textContent = data.stats.totalAppointments;
          loadAppointmentsChart(data.stats.weeklyAppointments);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    });

    function loadAppointmentsChart(data = [2, 4, 6, 3, 7, 5, 8]) {
      const ctx = document.getElementById("appointmentsChart").getContext("2d");
      new Chart(ctx, {
        type: "line",
        data: {
          labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          datasets: [{
            label: "Appointments",
            data: data,
            fill: true,
            backgroundColor: "rgba(13, 110, 253, 0.2)",
            borderColor: "#0d6efd",
            borderWidth: 2,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { display: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }
      });
    }

    async function handleSearch(event) {
      event.preventDefault();
      const query = document.getElementById("searchInput").value.trim().toLowerCase();
      if (!query) return;

      try {
        const [doctorsRes, appointmentsRes] = await Promise.all([
          fetch(`${BASE_URL}/api/doctors`),
          fetch(`${BASE_URL}/api/appointments`)
        ]);

        const doctors = await doctorsRes.json();
        const appointments = await appointmentsRes.json();

        const filteredDoctors = doctors.filter(doc =>
          doc.name.toLowerCase().includes(query) ||
          doc.specialization?.toLowerCase().includes(query)
        );

        const filteredPatients = appointments.filter(app =>
          app.patientName.toLowerCase().includes(query)
        );
        showToast(`Found ${filteredDoctors.length} doctor(s) and ${filteredPatients.length} patient(s)`, "success");

      } catch (err) {
        console.error(err);
        showToast("Search failed", "danger");
      }
    }
  