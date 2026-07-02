import "dotenv/config";
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import multer from "multer";
import PDFDocument from "pdfkit";
import ExcelJS from "exceljs";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import {
  createHouse,
  createReservation,
  deleteHouse,
  deleteReservation,
  getHouses,
  getReservations,
  initDatabase,
  updateHouse,
  updateReservation,
  updateReservationDates
} from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const port = Number(process.env.PORT || 4000);
const jwtSecret = process.env.JWT_SECRET || "dev-private-secret";
const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({ dest: uploadDir });

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(uploadDir));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.replace("Bearer ", "") || req.query.token;
  if (!token) return res.status(401).json({ error: "Missing token" });
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

const dayMs = 24 * 60 * 60 * 1000;
const todayText = () => new Date().toISOString().slice(0, 10);
const addDaysText = (date, days) => new Date(new Date(date).getTime() + days * dayMs).toISOString().slice(0, 10);

function decorateHouses(houses, reservations) {
  const today = todayText();
  return houses.map((house) => {
    const active = reservations.find((reservation) => {
      return Number(reservation.houseId) === Number(house.id) && reservation.checkIn <= today && reservation.checkOut > today;
    });

    return {
      ...house,
      status: house.status === "Maintenance" ? "Maintenance" : active ? "Occupied" : "Available",
      currentGuest: active?.guestName || "No guest",
      checkIn: active?.checkIn || "",
      checkOut: active?.checkOut || "",
      daysRemaining: active ? Math.max(0, Math.ceil((new Date(active.checkOut) - new Date(today)) / dayMs)) : 0,
      totalPaid: active?.depositPaid || 0
    };
  });
}

function buildStats(houses, reservations) {
  const today = todayText();
  const tomorrow = addDaysText(today, 1);
  const month = today.slice(0, 7);
  const totalIncome = reservations.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);
  const monthlyIncome = reservations
    .filter((item) => item.checkIn.startsWith(month))
    .reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);
  const decorated = decorateHouses(houses, reservations);

  const occupancy = houses.map((house) => {
    const occupiedDays = reservations
      .filter((item) => Number(item.houseId) === Number(house.id))
      .reduce((sum, item) => {
        const start = new Date(item.checkIn);
        const end = new Date(item.checkOut);
        return sum + Math.max(0, Math.ceil((end - start) / dayMs));
      }, 0);
    return {
      houseId: house.id,
      houseName: house.name,
      color: house.color,
      rate: Math.min(100, Math.round((occupiedDays / 30) * 100))
    };
  });

  return {
    monthlyIncome,
    totalIncome,
    reservationsCount: reservations.length,
    availableToday: decorated.filter((house) => house.status === "Available").length,
    upcomingCheckIns: reservations.filter((item) => item.checkIn >= today).slice(0, 5),
    upcomingCheckOuts: reservations.filter((item) => item.checkOut >= today).slice(0, 5),
    tomorrowCheckIns: reservations.filter((item) => item.checkIn === tomorrow),
    tomorrowCheckOuts: reservations.filter((item) => item.checkOut === tomorrow),
    unpaidGuests: reservations.filter((item) => Number(item.totalPrice) > Number(item.depositPaid)),
    occupancy
  };
}

app.post("/api/auth/login", (req, res) => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    return res.status(500).json({ error: "Admin login is not configured" });
  }
  if (req.body.email === email && req.body.password === password) {
    const token = jwt.sign({ email }, jwtSecret, { expiresIn: "12h" });
    return res.json({ token, user: { email } });
  }
  res.status(401).json({ error: "Invalid email or password" });
});

app.get("/api/bootstrap", auth, async (_req, res) => {
  const [houses, reservations] = await Promise.all([getHouses(), getReservations()]);
  res.json({ houses: decorateHouses(houses, reservations), reservations, stats: buildStats(houses, reservations) });
});

app.get("/api/houses", auth, async (_req, res) => {
  const [houses, reservations] = await Promise.all([getHouses(), getReservations()]);
  res.json(decorateHouses(houses, reservations));
});

app.post("/api/houses", auth, async (req, res) => {
  res.status(201).json(await createHouse(req.body));
});

app.put("/api/houses/:id", auth, async (req, res) => {
  const house = await updateHouse(req.params.id, req.body);
  if (!house) return res.status(404).json({ error: "House not found" });
  res.json(house);
});

app.delete("/api/houses/:id", auth, async (req, res) => {
  const deleted = await deleteHouse(req.params.id);
  if (!deleted) return res.status(404).json({ error: "House not found" });
  res.json({ ok: true });
});

app.get("/api/reservations", auth, async (_req, res) => {
  res.json(await getReservations());
});

app.post("/api/reservations", auth, upload.single("guestIdPhoto"), async (req, res) => {
  const body = req.file ? { ...req.body, guestIdPhoto: `/uploads/${req.file.filename}` } : req.body;
  res.status(201).json(await createReservation(body));
});

app.put("/api/reservations/:id", auth, upload.single("guestIdPhoto"), async (req, res) => {
  const body = req.file ? { ...req.body, guestIdPhoto: `/uploads/${req.file.filename}` } : req.body;
  const reservation = await updateReservation(req.params.id, body);
  if (!reservation) return res.status(404).json({ error: "Reservation not found" });
  res.json(reservation);
});

app.delete("/api/reservations/:id", auth, async (req, res) => {
  const deleted = await deleteReservation(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Reservation not found" });
  res.json({ ok: true });
});

app.patch("/api/reservations/:id/dates", auth, async (req, res) => {
  const reservation = await updateReservationDates(req.params.id, req.body.checkIn, req.body.checkOut, req.body.houseId);
  if (!reservation) return res.status(404).json({ error: "Reservation not found" });
  res.json(reservation);
});

app.get("/api/export/reservations.csv", auth, async (_req, res) => {
  const reservations = await getReservations();
  const headers = ["Guest", "Phone", "WhatsApp", "House ID", "Guests", "Check-in", "Check-out", "Total", "Deposit", "Remaining", "Payment"];
  const rows = reservations.map((item) => [
    item.guestName,
    item.phone,
    item.whatsapp,
    item.houseId,
    item.guests,
    item.checkIn,
    item.checkOut,
    item.totalPrice,
    item.depositPaid,
    Number(item.totalPrice) - Number(item.depositPaid),
    item.paymentStatus
  ]);
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=reservations.csv");
  res.send(csv);
});

app.get("/api/export/reservations.xlsx", auth, async (_req, res) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Reservations");
  sheet.columns = [
    { header: "Guest", key: "guestName", width: 24 },
    { header: "Phone", key: "phone", width: 20 },
    { header: "House", key: "houseId", width: 12 },
    { header: "Check-in", key: "checkIn", width: 14 },
    { header: "Check-out", key: "checkOut", width: 14 },
    { header: "Total", key: "totalPrice", width: 12 },
    { header: "Deposit", key: "depositPaid", width: 12 },
    { header: "Payment", key: "paymentStatus", width: 14 }
  ];
  (await getReservations()).forEach((reservation) => sheet.addRow(reservation));
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=reservations.xlsx");
  await workbook.xlsx.write(res);
  res.end();
});

app.get("/api/invoices/:id", auth, async (req, res) => {
  const [houses, reservations] = await Promise.all([getHouses(), getReservations()]);
  const reservation = reservations.find((item) => Number(item.id) === Number(req.params.id));
  if (!reservation) return res.status(404).json({ error: "Reservation not found" });
  const house = houses.find((item) => Number(item.id) === Number(reservation.houseId));
  const doc = new PDFDocument({ margin: 48 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=invoice-${reservation.id}.pdf`);
  doc.pipe(res);
  doc.fontSize(24).text("Rental Invoice", { align: "right" });
  doc.moveDown();
  doc.fontSize(12).text(`Guest: ${reservation.guestName}`);
  doc.text(`House: ${house?.name || reservation.houseId}`);
  doc.text(`Stay: ${reservation.checkIn} to ${reservation.checkOut}`);
  doc.text(`Guests: ${reservation.guests}`);
  doc.moveDown();
  doc.fontSize(14).text(`Total price: ${reservation.totalPrice} TND`);
  doc.text(`Deposit paid: ${reservation.depositPaid} TND`);
  doc.text(`Remaining: ${Number(reservation.totalPrice) - Number(reservation.depositPaid)} TND`);
  doc.text(`Payment status: ${reservation.paymentStatus}`);
  doc.end();
});

const distDir = path.join(__dirname, "..", "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

initDatabase()
  .then(() => {
    app.listen(port, () => console.log(`Rental manager API running on http://localhost:${port}`));
  })
  .catch((error) => {
    console.error("Failed to start API", error);
    process.exit(1);
  });
