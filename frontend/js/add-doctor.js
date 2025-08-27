
  const slotList = [];
const slotListContainer = document.getElementById("slotList");
function addSlot() {
  const startInput = document.getElementById("startSlot");
  const endInput = document.getElementById("endSlot");
  const startValue = startInput.value;
  const endValue = endInput.value;
  if (!startValue || !endValue) return;
  const slot = { start: startValue, end: endValue };
  slotList.push(slot);
  const start = new Date(startValue);
  const end = new Date(endValue);
  const day = start.toLocaleDateString("en-US", { weekday: "long" });
  const startTime = start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const endTime = end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const badge = document.createElement("span");
  badge.className = "badge bg-dark p-2";
  badge.innerHTML = `${day} ${startTime} - ${endTime} <span style="cursor:pointer;" class="ms-2 text-white">&times;</span>`;
  badge.onclick = () => {
    const index = slotList.indexOf(slot);
    if (index !== -1) slotList.splice(index, 1);
    slotListContainer.removeChild(badge);
  };

  slotListContainer.appendChild(badge);
  startInput.value = "";
  endInput.value = "";
}





