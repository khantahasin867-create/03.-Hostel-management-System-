Storage.init();

let feeFilter = "all";

const sidebar = document.getElementById("sidebar");
const pageTitle = document.getElementById("pageTitle");
document.getElementById("currentDate").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "short", year: "numeric", month: "short", day: "numeric",
});

function showToast(msg) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }
document.querySelectorAll("[data-close]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    item.classList.add("active");
    const sec = item.dataset.section;
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    document.getElementById(`section-${sec}`).classList.add("active");
    pageTitle.textContent = item.querySelector("span").textContent;
    sidebar.classList.remove("open");
  });
});

document.getElementById("menuToggle").addEventListener("click", () => sidebar.classList.add("open"));
document.getElementById("closeSidebar").addEventListener("click", () => sidebar.classList.remove("open"));

function renderAll() {
  renderDashboard();
  renderRooms();
  renderResidents();
  renderFees();
  renderComplaints();
}

function renderDashboard() {
  const rooms = Storage.getRooms();
  const residents = Storage.getResidents();
  const fees = Storage.getFees();

  const occupiedBeds = rooms.reduce((sum, r) => sum + Number(r.occupied), 0);
  const collected = fees.filter((f) => f.status === "Paid").reduce((sum, f) => sum + Number(f.amount), 0);

  document.getElementById("statTotalRooms").textContent = rooms.length;
  document.getElementById("statOccupiedBeds").textContent = occupiedBeds;
  document.getElementById("statTotalResidents").textContent = residents.length;
  document.getElementById("statCollectedFees").textContent = `৳${collected.toLocaleString()}`;

  const tbody = document.getElementById("recentFeesTable");
  tbody.innerHTML = "";
  fees.slice(0, 5).forEach((f) => {
    const res = residents.find((r) => r.id === f.residentId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${res ? res.name : "Unknown"}</strong></td>
      <td>${f.roomNumber}</td>
      <td>${f.month}</td>
      <td>৳${Number(f.amount).toLocaleString()}</td>
      <td><span class="badge ${f.status === "Paid" ? "badge-paid" : "badge-pending"}">${f.status}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// Rooms CRUD
function renderRooms() {
  const rooms = Storage.getRooms();
  const q = document.getElementById("roomSearch").value.toLowerCase();
  const filtered = rooms.filter((r) => r.number.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));
  const tbody = document.getElementById("roomsTableBody");
  tbody.innerHTML = "";

  filtered.forEach((r) => {
    const isFull = r.occupied >= r.capacity;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${r.number}</strong></td>
      <td>${r.type}</td>
      <td>${r.capacity}</td>
      <td>${r.occupied}</td>
      <td>৳${Number(r.rent).toLocaleString()}</td>
      <td><span class="badge ${isFull ? "badge-full" : "badge-available"}">${isFull ? "Full" : "Available"}</span></td>
      <td class="action-btns">
        <button class="btn btn-sm btn-secondary" onclick="editRoom(${r.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-sm btn-danger" onclick="deleteRoom(${r.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("roomSearch").addEventListener("input", renderRooms);

document.getElementById("openAddRoomModal").addEventListener("click", () => {
  document.getElementById("roomModalTitle").textContent = "Add Hostel Room";
  document.getElementById("roomForm").reset();
  document.getElementById("roomEditId").value = "";
  openModal("roomModal");
});

document.getElementById("roomForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const rooms = Storage.getRooms();
  const id = document.getElementById("roomEditId").value;
  const number = document.getElementById("roomNumber").value.trim();
  const type = document.getElementById("roomType").value;
  const capacity = Number(document.getElementById("roomCapacity").value);
  const rent = Number(document.getElementById("roomRent").value);

  if (id) {
    const idx = rooms.findIndex((r) => r.id === Number(id));
    if (idx !== -1) {
      rooms[idx] = { ...rooms[idx], number, type, capacity, rent };
      showToast("Room updated!");
    }
  } else {
    const newId = rooms.length ? Math.max(...rooms.map((r) => r.id)) + 1 : 1;
    rooms.push({ id: newId, number, type, capacity, occupied: 0, rent });
    showToast("Room added!");
  }
  Storage.saveRooms(rooms);
  closeModal("roomModal");
  renderAll();
});

window.editRoom = function (id) {
  const r = Storage.getRooms().find((item) => item.id === id);
  if (!r) return;
  document.getElementById("roomModalTitle").textContent = "Edit Hostel Room";
  document.getElementById("roomEditId").value = r.id;
  document.getElementById("roomNumber").value = r.number;
  document.getElementById("roomType").value = r.type;
  document.getElementById("roomCapacity").value = r.capacity;
  document.getElementById("roomRent").value = r.rent;
  openModal("roomModal");
};

window.deleteRoom = function (id) {
  if (!confirm("Delete this room?")) return;
  Storage.saveRooms(Storage.getRooms().filter((r) => r.id !== id));
  showToast("Room deleted.");
  renderAll();
};

// Residents CRUD
function renderResidents() {
  const residents = Storage.getResidents();
  const rooms = Storage.getRooms();
  const q = document.getElementById("residentSearch").value.toLowerCase();
  const tbody = document.getElementById("residentsTableBody");
  tbody.innerHTML = "";

  residents.forEach((res) => {
    const rm = rooms.find((r) => r.id === res.roomId);
    const rmLabel = rm ? rm.number : "Unassigned";
    if (q && !res.name.toLowerCase().includes(q) && !res.phone.toLowerCase().includes(q) && !rmLabel.toLowerCase().includes(q)) return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>#${res.id}</td>
      <td><strong>${res.name}</strong></td>
      <td>${res.dept}</td>
      <td>${res.phone}</td>
      <td><span class="badge badge-available">${rmLabel}</span></td>
      <td>${res.checkIn}</td>
      <td class="action-btns">
        <button class="btn btn-sm btn-danger" onclick="checkoutResident(${res.id})"><i class="fa-solid fa-right-from-bracket"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("residentSearch").addEventListener("input", renderResidents);

document.getElementById("openAddResidentModal").addEventListener("click", () => {
  const rooms = Storage.getRooms().filter((r) => r.occupied < r.capacity);
  const sel = document.getElementById("residentRoomSelect");
  sel.innerHTML = rooms.length
    ? rooms.map((r) => `<option value="${r.id}">${r.number} (${r.type} - ${r.capacity - r.occupied} bed left)</option>`).join("")
    : `<option value="">No beds available</option>`;
  document.getElementById("residentForm").reset();
  document.getElementById("residentCheckIn").value = new Date().toISOString().split("T")[0];
  openModal("residentModal");
});

document.getElementById("residentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const roomId = Number(document.getElementById("residentRoomSelect").value);
  if (!roomId) return showToast("Please select an available room.");

  const rooms = Storage.getRooms();
  const room = rooms.find((r) => r.id === roomId);
  if (!room || room.occupied >= room.capacity) return showToast("Room is full.");

  room.occupied += 1;
  Storage.saveRooms(rooms);

  const residents = Storage.getResidents();
  const newId = residents.length ? Math.max(...residents.map((r) => r.id)) + 1 : 1;
  residents.push({
    id: newId,
    name: document.getElementById("residentName").value.trim(),
    dept: document.getElementById("residentDept").value.trim(),
    phone: document.getElementById("residentPhone").value.trim(),
    roomId,
    checkIn: document.getElementById("residentCheckIn").value,
  });
  Storage.saveResidents(residents);

  closeModal("residentModal");
  showToast("Resident checked in!");
  renderAll();
});

window.checkoutResident = function (id) {
  if (!confirm("Check out this resident and free up the bed?")) return;
  const residents = Storage.getResidents();
  const target = residents.find((r) => r.id === id);
  if (target) {
    const rooms = Storage.getRooms();
    const room = rooms.find((r) => r.id === target.roomId);
    if (room && room.occupied > 0) room.occupied -= 1;
    Storage.saveRooms(rooms);
  }
  Storage.saveResidents(residents.filter((r) => r.id !== id));
  showToast("Resident checked out.");
  renderAll();
};

// Fees
function openFeeDialog() {
  const residents = Storage.getResidents();
  const sel = document.getElementById("feeResidentSelect");
  sel.innerHTML = residents.map((r) => `<option value="${r.id}">${r.name}</option>`).join("");
  openModal("feeModal");
}

document.getElementById("openAddFeeModal").addEventListener("click", openFeeDialog);
document.getElementById("quickAddFeeBtn").addEventListener("click", openFeeDialog);

document.getElementById("feeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const residentId = Number(document.getElementById("feeResidentSelect").value);
  const residents = Storage.getResidents();
  const rooms = Storage.getRooms();
  const res = residents.find((r) => r.id === residentId);
  const rm = res ? rooms.find((r) => r.id === res.roomId) : null;

  const fees = Storage.getFees();
  const newId = fees.length ? Math.max(...fees.map((f) => f.id)) + 1 : 1;
  fees.unshift({
    id: newId,
    residentId,
    roomNumber: rm ? rm.number : "N/A",
    month: document.getElementById("feeMonth").value.trim(),
    amount: Number(document.getElementById("feeAmount").value),
    status: document.getElementById("feeStatus").value,
  });
  Storage.saveFees(fees);
  closeModal("feeModal");
  showToast("Fee record added!");
  renderAll();
});

function renderFees() {
  const residents = Storage.getResidents();
  const fees = Storage.getFees().filter((f) => feeFilter === "all" || f.status === feeFilter);
  const tbody = document.getElementById("feesTableBody");
  tbody.innerHTML = "";

  fees.forEach((f) => {
    const res = residents.find((r) => r.id === f.residentId);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${res ? res.name : "Unknown"}</strong></td>
      <td>${f.roomNumber}</td>
      <td>${f.month}</td>
      <td>৳${Number(f.amount).toLocaleString()}</td>
      <td><span class="badge ${f.status === "Paid" ? "badge-paid" : "badge-pending"}">${f.status}</span></td>
      <td>
        ${f.status === "Pending"
          ? `<button class="btn btn-sm btn-success" onclick="markFeePaid(${f.id})">Mark Paid</button>`
          : `<span class="badge badge-paid">Settled</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.markFeePaid = function (id) {
  const fees = Storage.getFees();
  const target = fees.find((f) => f.id === id);
  if (target) target.status = "Paid";
  Storage.saveFees(fees);
  showToast("Fee marked as Paid!");
  renderAll();
};

document.querySelectorAll(".btn-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".btn-filter").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    feeFilter = btn.dataset.filter;
    renderFees();
  });
});

// Complaints
document.getElementById("openAddComplaintModal").addEventListener("click", () => {
  document.getElementById("complaintForm").reset();
  openModal("complaintModal");
});

document.getElementById("complaintForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const complaints = Storage.getComplaints();
  const newId = complaints.length ? Math.max(...complaints.map((c) => c.id)) + 1 : 1;
  complaints.unshift({
    id: newId,
    room: document.getElementById("complaintRoom").value.trim(),
    resident: document.getElementById("complaintResident").value.trim(),
    issue: document.getElementById("complaintIssue").value.trim(),
    date: new Date().toISOString().split("T")[0],
    status: "Pending",
  });
  Storage.saveComplaints(complaints);
  closeModal("complaintModal");
  showToast("Complaint logged!");
  renderComplaints();
});

function renderComplaints() {
  const complaints = Storage.getComplaints();
  const tbody = document.getElementById("complaintsTableBody");
  tbody.innerHTML = "";
  complaints.forEach((c) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>${c.room}</strong></td>
      <td>${c.resident}</td>
      <td>${c.issue}</td>
      <td>${c.date}</td>
      <td><span class="badge ${c.status === "Resolved" ? "badge-paid" : "badge-pending"}">${c.status}</span></td>
      <td>
        ${c.status === "Pending"
          ? `<button class="btn btn-sm btn-success" onclick="resolveComplaint(${c.id})">Resolve</button>`
          : `<span class="badge badge-paid">Done</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.resolveComplaint = function (id) {
  const complaints = Storage.getComplaints();
  const target = complaints.find((c) => c.id === id);
  if (target) target.status = "Resolved";
  Storage.saveComplaints(complaints);
  showToast("Complaint resolved!");
  renderComplaints();
};

document.getElementById("resetDataBtn").addEventListener("click", () => {
  if (!confirm("Reset all hostel data to defaults?")) return;
  Storage.resetAll();
  showToast("Sample data restored!");
  renderAll();
});

renderAll();
