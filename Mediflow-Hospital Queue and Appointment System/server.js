const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = process.env.PORT || 5000;
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({
    users: [],
    appointments: [
      { id: "apt-demo-1", token: "CARD-03", patient: "Demo Patient", doctorId: 1, doctor: "Dr. Aditi Sharma", department: "Cardiology", date: new Date().toISOString().slice(0,10), time: "10:30", status: "Waiting", createdAt: new Date().toISOString() },
      { id: "apt-demo-2", token: "ORTH-01", patient: "Demo Patient", doctorId: 2, doctor: "Dr. Rohan Verma", department: "Orthopedics", date: new Date().toISOString().slice(0,10), time: "11:00", status: "In consultation", createdAt: new Date().toISOString() }
    ]
  }, null, 2));
}

const doctors = [
  { id: 1, name: "Dr. Aditi Sharma", specialty: "Cardiologist", department: "Cardiology", experience: "12 years", rating: "4.9", fee: 600, initials: "AS", color: "mint", available: "Today, 10:30 AM" },
  { id: 2, name: "Dr. Rohan Verma", specialty: "Orthopedic Surgeon", department: "Orthopedics", experience: "9 years", rating: "4.8", fee: 500, initials: "RV", color: "violet", available: "Today, 11:00 AM" },
  { id: 3, name: "Dr. Meera Kapoor", specialty: "Neurologist", department: "Neurology", experience: "15 years", rating: "5.0", fee: 800, initials: "MK", color: "peach", available: "Today, 12:15 PM" },
  { id: 4, name: "Dr. Kabir Singh", specialty: "Dermatologist", department: "Dermatology", experience: "7 years", rating: "4.7", fee: 450, initials: "KS", color: "blue", available: "Tomorrow, 09:30 AM" },
  { id: 5, name: "Dr. Nisha Rao", specialty: "Pediatrician", department: "Pediatrics", experience: "11 years", rating: "4.9", fee: 550, initials: "NR", color: "pink", available: "Tomorrow, 10:00 AM" },
  { id: 6, name: "Dr. Arjun Das", specialty: "ENT Specialist", department: "ENT", experience: "8 years", rating: "4.8", fee: 500, initials: "AD", color: "gold", available: "Tomorrow, 11:30 AM" }
];

function readDB() { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
function writeDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function send(res, status, data, type = "application/json") {
  res.writeHead(status, { "Content-Type": type, "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" });
  res.end(type.includes("json") ? JSON.stringify(data) : data);
}
function body(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => raw += chunk);
    req.on("end", () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); } });
  });
}
function tokenFor(department, db) {
  const prefix = department.replace(/[^a-z]/gi, "").slice(0,4).toUpperCase();
  const count = db.appointments.filter(a => a.department === department).length + 1;
  return `${prefix}-${String(count).padStart(2,"0")}`;
}
const mime = { ".html":"text/html", ".css":"text/css", ".js":"application/javascript", ".json":"application/json", ".svg":"image/svg+xml" };

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname === "/api/doctors" && req.method === "GET") return send(res, 200, doctors);
    if (url.pathname === "/api/stats" && req.method === "GET") {
      const db = readDB();
      return send(res, 200, { doctors: doctors.length + 2, patients: 1250 + db.users.length, waiting: db.appointments.filter(a => a.status === "Waiting").length + 13, satisfaction: "4.9/5" });
    }
    if (url.pathname === "/api/track" && req.method === "GET") {
      const code = (url.searchParams.get("token") || "").trim().toUpperCase();
      const found = readDB().appointments.find(a => a.token.toUpperCase() === code);
      if (!found) return send(res, 404, { message: "Token not found. Please check the code and try again." });
      const queue = readDB().appointments.filter(a => a.department === found.department && a.status === "Waiting");
      return send(res, 200, { ...found, peopleAhead: Math.max(0, queue.findIndex(a => a.id === found.id)), estimatedWait: found.status === "In consultation" ? "Your turn is now" : "About 15–25 minutes" });
    }
    if (url.pathname === "/api/register" && req.method === "POST") {
      const input = await body(req);
      if (!input.name || !input.email || !input.password) return send(res, 400, { message: "Please complete all fields." });
      const db = readDB();
      if (db.users.some(u => u.email.toLowerCase() === input.email.toLowerCase())) return send(res, 409, { message: "An account with this email already exists." });
      db.users.push({ id: crypto.randomUUID(), name: input.name, email: input.email, password: input.password });
      writeDB(db);
      return send(res, 201, { message: "Account created successfully. You can now book an appointment." });
    }
    if (url.pathname === "/api/login" && req.method === "POST") {
      const input = await body(req);
      const user = readDB().users.find(u => u.email.toLowerCase() === String(input.email || "").toLowerCase() && u.password === input.password);
      if (!user) return send(res, 401, { message: "Invalid email or password." });
      return send(res, 200, { name: user.name, email: user.email, message: "Welcome back!" });
    }
    if (url.pathname === "/api/appointments" && req.method === "GET") {
      const email = url.searchParams.get("email");
      const db = readDB();
      return send(res, 200, db.appointments.filter(a => !email || a.email === email));
    }
    if (url.pathname === "/api/appointments" && req.method === "POST") {
      const input = await body(req);
      const doctor = doctors.find(d => d.id === Number(input.doctorId));
      if (!doctor || !input.patient || !input.date || !input.time) return send(res, 400, { message: "Please fill all appointment details." });
      const db = readDB();
      const appointment = {
        id: crypto.randomUUID(), token: tokenFor(doctor.department, db),
        patient: input.patient, email: input.email || "", phone: input.phone || "",
        doctorId: doctor.id, doctor: doctor.name, department: doctor.department,
        date: input.date, time: input.time, status: "Waiting", createdAt: new Date().toISOString()
      };
      db.appointments.push(appointment); writeDB(db);
      return send(res, 201, appointment);
    }
    if (url.pathname.startsWith("/api/")) return send(res, 404, { message: "API route not found." });

    let filePath = path.join(PUBLIC, url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname));
    if (!filePath.startsWith(PUBLIC)) return send(res, 403, "Forbidden", "text/plain");
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return send(res, 404, "Page not found", "text/plain");
    send(res, 200, fs.readFileSync(filePath), mime[path.extname(filePath)] || "application/octet-stream");
  } catch (error) {
    console.error(error);
    send(res, 500, { message: "Something went wrong. Please try again." });
  }
});
server.listen(PORT, () => console.log(`Mediflow is running at http://localhost:${PORT}`));
