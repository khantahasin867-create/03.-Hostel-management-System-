const STORAGE_KEYS = {
  rooms: "stayhub_rooms",
  residents: "stayhub_residents",
  fees: "stayhub_fees",
  complaints: "stayhub_complaints",
};

const DEFAULT_DATA = {
  rooms: [
    { id: 1, number: "A-101", type: "Double", capacity: 2, occupied: 2, rent: 4500 },
    { id: 2, number: "A-102", type: "Single", capacity: 1, occupied: 1, rent: 6500 },
    { id: 3, number: "B-201", type: "Shared (4-Bed)", capacity: 4, occupied: 1, rent: 3200 },
    { id: 4, number: "B-202", type: "Double", capacity: 2, occupied: 0, rent: 4500 },
  ],
  residents: [
    { id: 1, name: "Arif Hossain", dept: "CSE", phone: "01711-112233", roomId: 1, checkIn: "2026-11-01" },
    { id: 2, name: "Nusrat Jahan", dept: "EEE", phone: "01812-445566", roomId: 1, checkIn: "2026-11-05" },
    { id: 3, name: "Tanvir Ahmed", dept: "BBA", phone: "01913-778899", roomId: 2, checkIn: "2026-12-01" },
    { id: 4, name: "Mahmudul Hasan", dept: "Physics", phone: "01614-223344", roomId: 3, checkIn: "2026-12-10" },
  ],
  fees: [
    { id: 1, residentId: 1, roomNumber: "A-101", month: "December 2026", amount: 4500, status: "Paid" },
    { id: 2, residentId: 2, roomNumber: "A-101", month: "December 2026", amount: 4500, status: "Pending" },
    { id: 3, residentId: 3, roomNumber: "B-201", month: "December 2026", amount: 6500, status: "Paid" },
    { id: 4, residentId: 4, roomNumber: "B-201", month: "December 2026", amount: 3200, status: "Pending" },
  ],
  complaints: [
    { id: 1, room: "A-101", resident: "Arif Hossain", issue: "Water tap leakage in washroom", date: "2026-12-22", status: "Pending" },
    { id: 2, room: "B-201", resident: "Mahmudul Hasan", issue: "Wi-Fi router restart needed", date: "2026-12-20", status: "Resolved" },
  ],
};

const Storage = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.rooms)) {
      localStorage.setItem(STORAGE_KEYS.rooms, JSON.stringify(DEFAULT_DATA.rooms));
    }
    if (!localStorage.getItem(STORAGE_KEYS.residents)) {
      localStorage.setItem(STORAGE_KEYS.residents, JSON.stringify(DEFAULT_DATA.residents));
    }
    if (!localStorage.getItem(STORAGE_KEYS.fees)) {
      localStorage.setItem(STORAGE_KEYS.fees, JSON.stringify(DEFAULT_DATA.fees));
    }
    if (!localStorage.getItem(STORAGE_KEYS.complaints)) {
      localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(DEFAULT_DATA.complaints));
    }
  },
  getRooms() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.rooms) || "[]"); },
  saveRooms(rooms) { localStorage.setItem(STORAGE_KEYS.rooms, JSON.stringify(rooms)); },
  getResidents() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.residents) || "[]"); },
  saveResidents(residents) { localStorage.setItem(STORAGE_KEYS.residents, JSON.stringify(residents)); },
  getFees() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.fees) || "[]"); },
  saveFees(fees) { localStorage.setItem(STORAGE_KEYS.fees, JSON.stringify(fees)); },
  getComplaints() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.complaints) || "[]"); },
  saveComplaints(complaints) { localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(complaints)); },
  resetAll() {
    localStorage.setItem(STORAGE_KEYS.rooms, JSON.stringify(DEFAULT_DATA.rooms));
    localStorage.setItem(STORAGE_KEYS.residents, JSON.stringify(DEFAULT_DATA.residents));
    localStorage.setItem(STORAGE_KEYS.fees, JSON.stringify(DEFAULT_DATA.fees));
    localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(DEFAULT_DATA.complaints));
  },
};
