import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import {
  BadgeDollarSign,
  Bell,
  CalendarDays,
  CheckCircle2,
  Download,
  FileText,
  Globe2,
  Home,
  KeyRound,
  Languages,
  LogOut,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserRound,
  WalletCards,
  Wrench
} from "lucide-react";
import { motion } from "framer-motion";
import "./styles.css";

const apiBase = "";
const statusStyles = {
  Available: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
  Occupied: "bg-rose-500/15 text-rose-300 ring-rose-400/30",
  Maintenance: "bg-amber-500/15 text-amber-200 ring-amber-400/30"
};

const labels = {
  en: {
    title: "Private Rental Manager",
    dashboard: "Dashboard",
    calendar: "Calendar",
    reservations: "Reservations",
    houses: "Houses",
    stats: "Statistics",
    login: "Private login",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    currentGuest: "Current guest",
    checkIn: "Check-in",
    checkOut: "Check-out",
    daysRemaining: "Days remaining",
    paid: "Paid",
    addReservation: "Add reservation",
    search: "Search guest, phone, house, date",
    payment: "Payment",
    all: "All",
    monthlyIncome: "Monthly income",
    totalIncome: "Total income",
    occupancy: "Occupancy",
    availableToday: "Available today",
    upcomingIn: "Upcoming check-ins",
    upcomingOut: "Upcoming check-outs",
    exportCsv: "CSV",
    exportExcel: "Excel",
    invoice: "Invoice",
    save: "Save",
    cancel: "Cancel",
    cleaning: "Cleaning notes",
    notes: "Notes",
    remaining: "Remaining",
    rooms: "Rooms",
    daily: "Daily",
    monthly: "Weekly",
    amenities: "Amenities",
    notifications: "Notifications"
  },
  fr: {
    title: "Gestion Privée des Locations",
    dashboard: "Tableau",
    calendar: "Calendrier",
    reservations: "Réservations",
    houses: "Maisons",
    stats: "Statistiques",
    login: "Connexion privée",
    email: "Email",
    password: "Mot de passe",
    signIn: "Connexion",
    currentGuest: "Client actuel",
    checkIn: "Arrivée",
    checkOut: "Départ",
    daysRemaining: "Jours restants",
    paid: "Payé",
    addReservation: "Ajouter",
    search: "Chercher client, téléphone, maison, date",
    payment: "Paiement",
    all: "Tous",
    monthlyIncome: "Revenu mensuel",
    totalIncome: "Revenu total",
    occupancy: "Occupation",
    availableToday: "Disponibles",
    upcomingIn: "Arrivées",
    upcomingOut: "Départs",
    exportCsv: "CSV",
    exportExcel: "Excel",
    invoice: "Facture",
    save: "Enregistrer",
    cancel: "Annuler",
    cleaning: "Nettoyage",
    notes: "Notes",
    remaining: "Reste",
    rooms: "Chambres",
    daily: "Jour",
    monthly: "Semaine",
    amenities: "Équipements",
    notifications: "Notifications"
  },
  ar: {
    title: "إدارة الكراء الخاصة",
    dashboard: "الرئيسية",
    calendar: "التقويم",
    reservations: "الحجوزات",
    houses: "المنازل",
    stats: "الإحصائيات",
    login: "دخول خاص",
    email: "البريد",
    password: "كلمة السر",
    signIn: "دخول",
    currentGuest: "الضيف الحالي",
    checkIn: "الدخول",
    checkOut: "الخروج",
    daysRemaining: "أيام متبقية",
    paid: "مدفوع",
    addReservation: "حجز جديد",
    search: "ابحث بالاسم أو الهاتف أو المنزل أو التاريخ",
    payment: "الدفع",
    all: "الكل",
    monthlyIncome: "دخل الشهر",
    totalIncome: "الدخل الكلي",
    occupancy: "الإشغال",
    availableToday: "متاحة اليوم",
    upcomingIn: "دخول قريب",
    upcomingOut: "خروج قريب",
    exportCsv: "CSV",
    exportExcel: "Excel",
    invoice: "فاتورة",
    save: "حفظ",
    cancel: "إلغاء",
    cleaning: "ملاحظات التنظيف",
    notes: "ملاحظات",
    remaining: "المتبقي",
    rooms: "غرف",
    daily: "يومي",
    monthly: "أسبوعي",
    amenities: "المرافق",
    notifications: "تنبيهات"
  }
};

const emptyReservation = {
  houseId: 1,
  guestName: "",
  phone: "",
  whatsapp: "",
  guests: 1,
  checkIn: new Date().toISOString().slice(0, 10),
  checkOut: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
  totalPrice: 0,
  depositPaid: 0,
  paymentStatus: "Unpaid",
  notes: "",
  cleaningNotes: "",
  guestIdPhoto: null
};

const emptyHouse = {
  name: "",
  status: "Available",
  color: "#ff5a5f",
  address: "",
  rooms: 1,
  dailyPrice: 0,
  monthlyPrice: 0,
  description: "",
  amenities: ""
};

function money(value) {
  return `${Number(value || 0).toLocaleString()} TND`;
}

function daysBetween(start, end) {
  return Math.max(0, Math.ceil((new Date(end) - new Date(start)) / 86400000));
}

async function api(path, options = {}) {
  const token = localStorage.getItem("rental-token");
  const headers = options.body instanceof FormData ? {} : { "Content-Type": "application/json" };
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: { ...headers, Authorization: `Bearer ${token}`, ...(options.headers || {}) }
  });
  if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || "Request failed");
  return response.json();
}

function Login({ onLogin, t }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!response.ok) throw new Error("Invalid email or password");
      const data = await response.json();
      localStorage.setItem("rental-token", data.token);
      onLogin();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="min-h-screen bg-ink text-white">
      <section className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-5 py-10 lg:grid-cols-[1fr_420px]">
        <div>
          <div className="mb-8 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-brand text-white">
            <Home size={24} />
          </div>
          <h1 className="max-w-2xl text-5xl font-semibold tracking-tight md:text-7xl">{t.title}</h1>
          <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
            {["Private", "Your houses only", "PostgreSQL"].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/[.04] px-4 py-3 text-sm text-slate-300">
                {item}
              </div>
            ))}
          </div>
        </div>
        <form onSubmit={submit} className="rounded-lg border border-white/10 bg-white/[.06] p-6 shadow-glow backdrop-blur">
          <h2 className="mb-5 text-2xl font-semibold">{t.login}</h2>
          <label className="field-label">{t.email}</label>
          <input className="input" value={email} onChange={(event) => setEmail(event.target.value)} />
          <label className="field-label mt-4">{t.password}</label>
          <input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
          <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 font-semibold text-white transition hover:bg-rose-500">
            <KeyRound size={18} /> {t.signIn}
          </button>
        </form>
      </section>
    </main>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-white/10 bg-white/[.045] p-4">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-brand">
        <Icon size={20} />
      </div>
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </motion.div>
  );
}

function HouseCard({ house, t }) {
  const statusIcon = house.status === "Maintenance" ? <Wrench size={16} /> : house.status === "Available" ? <CheckCircle2 size={16} /> : <UserRound size={16} />;
  return (
    <motion.article whileHover={{ y: -3 }} className="rounded-lg border border-white/10 bg-panel p-4 shadow-glow">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-3 h-1.5 w-16 rounded-full" style={{ backgroundColor: house.color }} />
          <h3 className="text-lg font-semibold text-white">{house.name}</h3>
          <p className="text-sm text-slate-400">{house.address}</p>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs ring-1 ${statusStyles[house.status]}`}>{statusIcon}{house.status}</span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Info label={t.currentGuest} value={house.currentGuest} />
        <Info label={t.daysRemaining} value={house.daysRemaining} />
        <Info label={t.checkIn} value={house.checkIn || "-"} />
        <Info label={t.checkOut} value={house.checkOut || "-"} />
      </div>
      <div className="mt-4 rounded-lg bg-white/[.04] p-3">
        <p className="text-xs text-slate-400">{t.paid}</p>
        <p className="text-xl font-semibold text-white">{money(house.totalPaid)}</p>
      </div>
    </motion.article>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="truncate font-medium text-slate-200">{value}</p>
    </div>
  );
}

function ReservationModal({ open, reservation, houses, onClose, onSave, t }) {
  const [form, setForm] = useState(emptyReservation);
  useEffect(() => {
    setForm({ ...emptyReservation, houseId: houses[0]?.id || "", ...(reservation || {}), guestIdPhoto: null });
  }, [reservation, houses, open]);
  if (!open) return null;

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!houses.length) return;
    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== null && value !== undefined) data.append(key, value);
    });
    onSave(data, form.id);
  }

  const remaining = Number(form.totalPrice || 0) - Number(form.depositPaid || 0);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <form onSubmit={submit} className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-white/10 bg-[#101725] p-5 shadow-glow">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">{t.addReservation}</h2>
          <button type="button" onClick={onClose} className="icon-button">×</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Guest full name" value={form.guestName} onChange={(value) => change("guestName", value)} />
          <label>
            <span className="field-label">House</span>
            <select className="input" value={form.houseId} onChange={(event) => change("houseId", event.target.value)}>
              {houses.length ? houses.map((house) => <option key={house.id} value={house.id}>{house.name}</option>) : <option>Add a house first</option>}
            </select>
          </label>
          <Field label="Phone number" value={form.phone} onChange={(value) => change("phone", value)} />
          <Field label="WhatsApp number" value={form.whatsapp} onChange={(value) => change("whatsapp", value)} />
          <Field label="Number of guests" type="number" value={form.guests} onChange={(value) => change("guests", value)} />
          <Field label="Check-in date" type="date" value={form.checkIn} onChange={(value) => change("checkIn", value)} />
          <Field label="Check-out date" type="date" value={form.checkOut} onChange={(value) => change("checkOut", value)} />
          <Field label="Total price" type="number" value={form.totalPrice} onChange={(value) => change("totalPrice", value)} />
          <Field label="Deposit paid" type="number" value={form.depositPaid} onChange={(value) => change("depositPaid", value)} />
          <label>
            <span className="field-label">Payment status</span>
            <select className="input" value={form.paymentStatus} onChange={(event) => change("paymentStatus", event.target.value)}>
              <option>Paid</option>
              <option>Partial</option>
              <option>Unpaid</option>
            </select>
          </label>
          <label className="md:col-span-2">
            <span className="field-label">Upload guest ID/passport photo</span>
            <div className="flex items-center gap-3 rounded-lg border border-dashed border-white/20 bg-white/[.03] p-3">
              <Upload size={18} className="text-slate-400" />
              <input type="file" accept="image/*" onChange={(event) => change("guestIdPhoto", event.target.files?.[0] || null)} />
            </div>
          </label>
          <TextArea label={t.notes} value={form.notes} onChange={(value) => change("notes", value)} />
          <TextArea label={t.cleaning} value={form.cleaningNotes} onChange={(value) => change("cleaningNotes", value)} />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm text-slate-200">{t.remaining}: {money(remaining)}</span>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="secondary-button">{t.cancel}</button>
            <button className="primary-button" disabled={!houses.length}>{t.save}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

function HouseModal({ open, house, onClose, onSave, t }) {
  const [form, setForm] = useState(emptyHouse);
  useEffect(() => {
    if (house) {
      setForm({
        ...emptyHouse,
        ...house,
        amenities: Array.isArray(house.amenities) ? house.amenities.join(", ") : house.amenities || ""
      });
    } else {
      setForm(emptyHouse);
    }
  }, [house, open]);
  if (!open) return null;

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSave(form, house?.id);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <form onSubmit={submit} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-white/10 bg-[#101725] p-5 shadow-glow">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">{house ? "Modify house" : "Add house"}</h2>
          <button type="button" onClick={onClose} className="icon-button">×</button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="House name" value={form.name} onChange={(value) => change("name", value)} />
          <Field label="Address" value={form.address} onChange={(value) => change("address", value)} />
          <Field label="Number of rooms" type="number" value={form.rooms} onChange={(value) => change("rooms", value)} />
          <Field label="Daily rental price" type="number" value={form.dailyPrice} onChange={(value) => change("dailyPrice", value)} />
          <Field label="Weekly rental price" type="number" value={form.monthlyPrice} onChange={(value) => change("monthlyPrice", value)} />
          <label>
            <span className="field-label">Status</span>
            <select className="input" value={form.status} onChange={(event) => change("status", event.target.value)}>
              <option>Available</option>
              <option>Occupied</option>
              <option>Maintenance</option>
            </select>
          </label>
          <Field label="Color" type="color" value={form.color} onChange={(value) => change("color", value)} />
          <Field label="Amenities, comma separated" value={form.amenities} onChange={(value) => change("amenities", value)} />
          <div className="md:col-span-2">
            <TextArea label="Description" value={form.description} onChange={(value) => change("description", value)} />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="secondary-button">{t.cancel}</button>
          <button className="primary-button">{house ? "Save changes" : "Save house"}</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <label>
      <span className="field-label">{label}</span>
      <input className="input" type={type} value={value ?? ""} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <label>
      <span className="field-label">{label}</span>
      <textarea className="input min-h-24 resize-none" value={value ?? ""} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("rental-token"));
  const [tab, setTab] = useState("dashboard");
  const [lang, setLang] = useState("en");
  const [houses, setHouses] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState(null);
  const [query, setQuery] = useState("");
  const [payment, setPayment] = useState("All");
  const [modal, setModal] = useState({ open: false, reservation: null });
  const [houseModal, setHouseModal] = useState({ open: false, house: null });
  const [selected, setSelected] = useState(null);
  const t = labels[lang];

  async function load() {
    const data = await api("/api/bootstrap");
    setHouses(data.houses);
    setReservations(data.reservations);
    setStats(data.stats);
  }

  useEffect(() => {
    if (token) load().catch(() => localStorage.removeItem("rental-token"));
  }, [token]);

  const houseById = useMemo(() => Object.fromEntries(houses.map((house) => [house.id, house])), [houses]);

  const analytics = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const currentMonth = today.slice(0, 7);
    const monthReservations = reservations.filter((item) => item.checkIn?.startsWith(currentMonth));
    const totalIncome = reservations.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);
    const totalPaid = reservations.reduce((sum, item) => sum + Number(item.depositPaid || 0), 0);
    const totalRemaining = reservations.reduce((sum, item) => sum + Math.max(0, Number(item.totalPrice || 0) - Number(item.depositPaid || 0)), 0);
    const totalNights = reservations.reduce((sum, item) => sum + daysBetween(item.checkIn, item.checkOut), 0);
    const upcomingCheckIns = reservations
      .filter((item) => item.checkIn >= today)
      .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
      .slice(0, 5);
    const upcomingCheckOuts = reservations
      .filter((item) => item.checkOut >= today)
      .sort((a, b) => a.checkOut.localeCompare(b.checkOut))
      .slice(0, 5);

    const perHouse = houses.map((house) => {
      const houseReservations = reservations.filter((item) => Number(item.houseId) === Number(house.id));
      const income = houseReservations.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0);
      const paid = houseReservations.reduce((sum, item) => sum + Number(item.depositPaid || 0), 0);
      const nights = houseReservations.reduce((sum, item) => sum + daysBetween(item.checkIn, item.checkOut), 0);
      return {
        ...house,
        reservations: houseReservations.length,
        income,
        paid,
        remaining: Math.max(0, income - paid),
        nights,
        occupancy: Math.min(100, Math.round((nights / 30) * 100))
      };
    });

    return {
      totalIncome,
      totalPaid,
      totalRemaining,
      monthlyIncome: monthReservations.reduce((sum, item) => sum + Number(item.totalPrice || 0), 0),
      reservationsCount: reservations.length,
      totalNights,
      averageStay: reservations.length ? Math.round((totalNights / reservations.length) * 10) / 10 : 0,
      averageBooking: reservations.length ? Math.round(totalIncome / reservations.length) : 0,
      paidCount: reservations.filter((item) => item.paymentStatus === "Paid").length,
      partialCount: reservations.filter((item) => item.paymentStatus === "Partial").length,
      unpaidCount: reservations.filter((item) => item.paymentStatus === "Unpaid").length,
      availableCount: houses.filter((house) => house.status === "Available").length,
      occupiedCount: houses.filter((house) => house.status === "Occupied").length,
      maintenanceCount: houses.filter((house) => house.status === "Maintenance").length,
      upcomingCheckIns,
      upcomingCheckOuts,
      perHouse
    };
  }, [houses, reservations]);

  const filteredReservations = reservations.filter((reservation) => {
    const house = houseById[reservation.houseId];
    const text = `${reservation.guestName} ${reservation.phone} ${reservation.whatsapp} ${house?.name} ${reservation.checkIn} ${reservation.checkOut}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (payment === "All" || reservation.paymentStatus === payment);
  });

  const events = reservations.map((reservation) => {
    const house = houseById[reservation.houseId];
    return {
      id: String(reservation.id),
      title: `${house?.name || "House"} · ${reservation.guestName}`,
      start: reservation.checkIn,
      end: reservation.checkOut,
      backgroundColor: house?.color || "#ff5a5f",
      borderColor: house?.color || "#ff5a5f",
      extendedProps: reservation
    };
  });

  async function saveReservation(formData, id) {
    await api(id ? `/api/reservations/${id}` : "/api/reservations", { method: id ? "PUT" : "POST", body: formData });
    setModal({ open: false, reservation: null });
    await load();
  }

  async function saveHouse(form, id) {
    await api(id ? `/api/houses/${id}` : "/api/houses", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(form)
    });
    setHouseModal({ open: false, house: null });
    await load();
  }

  async function removeReservation(reservation) {
    const ok = window.confirm(`Delete reservation for ${reservation.guestName}?`);
    if (!ok) return;
    await api(`/api/reservations/${reservation.id}`, { method: "DELETE" });
    if (selected?.id === reservation.id) setSelected(null);
    await load();
  }

  async function removeHouse(house) {
    const ok = window.confirm(`Delete ${house.name}? This also deletes its reservations.`);
    if (!ok) return;
    await api(`/api/houses/${house.id}`, { method: "DELETE" });
    await load();
  }

  async function moveReservation(info) {
    await api(`/api/reservations/${info.event.id}/dates`, {
      method: "PATCH",
      body: JSON.stringify({
        checkIn: info.event.startStr,
        checkOut: info.event.endStr || info.event.startStr,
        houseId: info.event.extendedProps.houseId
      })
    });
    await load();
  }

  function exportFile(kind) {
    window.location.href = `/api/export/reservations.${kind}?token=${token}`;
  }

  if (!token) return <Login t={t} onLogin={() => setToken(localStorage.getItem("rental-token"))} />;

  const nav = [
    ["dashboard", Home, t.dashboard],
    ["calendar", CalendarDays, t.calendar],
    ["reservations", WalletCards, t.reservations],
    ["houses", KeyRound, t.houses],
    ["stats", BadgeDollarSign, t.stats]
  ];

  return (
    <main className={`min-h-screen bg-ink text-slate-100 ${lang === "ar" ? "rtl" : ""}`}>
      <aside className="relative z-40 border-b border-white/10 bg-[#0e1423]/95 p-3 backdrop-blur lg:fixed lg:bottom-auto lg:right-auto lg:top-0 lg:h-screen lg:w-72 lg:border-b-0 lg:border-r lg:p-5">
        <div className="mb-4 flex items-center gap-3 lg:mb-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand"><Home size={22} /></div>
          <div>
            <p className="text-sm text-slate-400">Private</p>
            <h1 className="font-semibold">{t.title}</h1>
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-1 lg:gap-2">
          {nav.map(([key, Icon, label]) => (
            <button key={key} onClick={() => setTab(key)} className={`nav-button ${tab === key ? "active" : ""}`}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <section className="pb-6 lg:ml-72 lg:pb-0">
        <header className="relative z-30 border-b border-white/10 bg-ink/85 px-4 py-4 backdrop-blur sm:px-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-400">Airbnb-style operations</p>
              <h2 className="text-xl font-semibold text-white sm:text-2xl">{nav.find(([key]) => key === tab)?.[2]}</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button className="secondary-button flex-1 sm:flex-none" onClick={() => setHouseModal({ open: true, house: null })}><Home size={18} />Add house</button>
              <button className="secondary-button flex-1 sm:flex-none" onClick={() => setModal({ open: true, reservation: null })} disabled={!houses.length}><Plus size={18} />{t.addReservation}</button>
              <button className="icon-button" onClick={() => setLang(lang === "en" ? "fr" : lang === "fr" ? "ar" : "en")} title="Language"><Languages size={18} /></button>
              <button className="icon-button" onClick={() => { localStorage.removeItem("rental-token"); setToken(null); }} title="Logout"><LogOut size={18} /></button>
            </div>
          </div>
        </header>

        <div className="space-y-6 p-4 sm:p-5">
          <Notifications stats={stats} t={t} />

          {tab === "dashboard" && (
            <>
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={BadgeDollarSign} label={t.monthlyIncome} value={money(stats?.monthlyIncome)} />
                <StatCard icon={WalletCards} label={t.totalIncome} value={money(stats?.totalIncome)} />
                <StatCard icon={CalendarDays} label={t.reservations} value={stats?.reservationsCount || 0} />
                <StatCard icon={Home} label={t.availableToday} value={stats?.availableToday || 0} />
              </div>
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {houses.map((house) => <HouseCard key={house.id} house={house} t={t} />)}
              </div>
              {!houses.length && <EmptyState title="No houses yet" text="Add your real rental houses to start managing reservations." action={() => setHouseModal({ open: true, house: null })} />}
            </>
          )}

          {tab === "calendar" && (
            <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
              <div className="calendar-shell">
                <FullCalendar
                  plugins={[dayGridPlugin, interactionPlugin]}
                  initialView="dayGridMonth"
                  editable
                  eventDrop={moveReservation}
                  eventResize={moveReservation}
                  events={events}
                  eventClick={(info) => setSelected(info.event.extendedProps)}
                  height="auto"
                />
              </div>
              <ReservationDetails
                reservation={selected}
                house={selected && houseById[selected.houseId]}
                t={t}
                onEdit={() => setModal({ open: true, reservation: selected })}
                onDelete={() => selected && removeReservation(selected)}
              />
            </div>
          )}

          {tab === "reservations" && (
            <section className="rounded-lg border border-white/10 bg-panel p-3 sm:p-4">
              <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-3 text-slate-500" size={18} />
                  <input className="input pl-10" placeholder={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
                </div>
                <select className="input lg:w-40" value={payment} onChange={(event) => setPayment(event.target.value)}>
                  <option>All</option><option>Paid</option><option>Partial</option><option>Unpaid</option>
                </select>
                <div className="flex gap-2">
                  <button className="secondary-button flex-1 lg:flex-none" onClick={() => exportFile("csv")}><Download size={17} />{t.exportCsv}</button>
                  <button className="secondary-button flex-1 lg:flex-none" onClick={() => exportFile("xlsx")}><Download size={17} />{t.exportExcel}</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm sm:min-w-[900px]">
                  <thead className="text-slate-400">
                    <tr><th>Guest</th><th>House</th><th>Stay</th><th>Guests</th><th>Total</th><th>{t.remaining}</th><th>{t.payment}</th><th></th></tr>
                  </thead>
                  <tbody>
                    {filteredReservations.map((reservation) => (
                      <tr key={reservation.id} className="border-t border-white/10">
                        <td className="py-3"><b>{reservation.guestName}</b><p className="text-slate-400">{reservation.phone}</p></td>
                        <td>{houseById[reservation.houseId]?.name}</td>
                        <td>{reservation.checkIn} → {reservation.checkOut}<p className="text-slate-500">{daysBetween(reservation.checkIn, reservation.checkOut)} nights</p></td>
                        <td>{reservation.guests}</td>
                        <td>{money(reservation.totalPrice)}</td>
                        <td>{money(Number(reservation.totalPrice) - Number(reservation.depositPaid))}</td>
                        <td><span className="badge">{reservation.paymentStatus}</span></td>
                        <td className="flex gap-2 py-3">
                          <button className="icon-button" onClick={() => setModal({ open: true, reservation })}><SlidersHorizontal size={16} /></button>
                          <button className="icon-button danger" onClick={() => removeReservation(reservation)}><Trash2 size={16} /></button>
                          <a className="icon-button" href={`/api/invoices/${reservation.id}?token=${token}`}><FileText size={16} /></a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "houses" && (
            <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
              {houses.map((house) => (
                <article key={house.id} className="rounded-lg border border-white/10 bg-panel p-4">
                  <div className="mb-4 h-36 rounded-lg bg-gradient-to-br from-white/12 to-white/[.03]" />
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="text-xl font-semibold">{house.name}</h3><p className="text-slate-400">{house.address}</p></div>
                    <span className="badge">{house.status}</span>
                  </div>
                  <p className="mt-4 text-sm text-slate-300">{house.description}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                    <Info label={t.rooms} value={house.rooms} />
                    <Info label={t.daily} value={money(house.dailyPrice)} />
                    <Info label={t.monthly} value={money(house.monthlyPrice)} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {house.amenities.map((item) => <span className="badge" key={item}>{item}</span>)}
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <button className="secondary-button" onClick={() => setHouseModal({ open: true, house })}><Pencil size={17} />Modify</button>
                    <button className="secondary-button danger" onClick={() => removeHouse(house)}><Trash2 size={17} />Delete</button>
                  </div>
                </article>
              ))}
              {!houses.length && <EmptyState title="No houses yet" text="No sample houses are included. Add only your real properties." action={() => setHouseModal({ open: true, house: null })} />}
            </div>
          )}

          {tab === "stats" && stats && (
            <div className="space-y-5">
              <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={BadgeDollarSign} label="Total booking value" value={money(analytics.totalIncome)} />
                <StatCard icon={WalletCards} label="Money received" value={money(analytics.totalPaid)} />
                <StatCard icon={Bell} label="Still unpaid" value={money(analytics.totalRemaining)} />
                <StatCard icon={CalendarDays} label="This month" value={money(analytics.monthlyIncome)} />
              </div>

              <div className="grid gap-5 xl:grid-cols-[1.35fr_.9fr]">
                <section className="rounded-lg border border-white/10 bg-panel p-4">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold">Business summary</h3>
                      <p className="text-sm text-slate-400">Clear totals across all houses and reservations.</p>
                    </div>
                    <span className="badge">{analytics.reservationsCount} reservations</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg bg-white/[.04] p-4">
                      <p className="text-sm text-slate-400">Booked nights</p>
                      <p className="mt-1 text-2xl font-semibold">{analytics.totalNights}</p>
                    </div>
                    <div className="rounded-lg bg-white/[.04] p-4">
                      <p className="text-sm text-slate-400">Average stay</p>
                      <p className="mt-1 text-2xl font-semibold">{analytics.averageStay} nights</p>
                    </div>
                    <div className="rounded-lg bg-white/[.04] p-4">
                      <p className="text-sm text-slate-400">Average booking</p>
                      <p className="mt-1 text-2xl font-semibold">{money(analytics.averageBooking)}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg bg-emerald-500/10 p-4 text-emerald-200">
                      <p className="text-sm">Available houses</p>
                      <p className="mt-1 text-2xl font-semibold">{analytics.availableCount}</p>
                    </div>
                    <div className="rounded-lg bg-rose-500/10 p-4 text-rose-200">
                      <p className="text-sm">Occupied houses</p>
                      <p className="mt-1 text-2xl font-semibold">{analytics.occupiedCount}</p>
                    </div>
                    <div className="rounded-lg bg-amber-500/10 p-4 text-amber-100">
                      <p className="text-sm">Maintenance</p>
                      <p className="mt-1 text-2xl font-semibold">{analytics.maintenanceCount}</p>
                    </div>
                  </div>
                </section>

                <section className="rounded-lg border border-white/10 bg-panel p-4">
                  <h3 className="mb-4 text-lg font-semibold">Payment status</h3>
                  <div className="space-y-3">
                    <StatusRow label="Paid" count={analytics.paidCount} total={analytics.reservationsCount} color="bg-emerald-400" />
                    <StatusRow label="Partial" count={analytics.partialCount} total={analytics.reservationsCount} color="bg-amber-300" />
                    <StatusRow label="Unpaid" count={analytics.unpaidCount} total={analytics.reservationsCount} color="bg-rose-400" />
                  </div>
                  <div className="mt-5 rounded-lg bg-white/[.04] p-4">
                    <p className="text-sm text-slate-400">Collection progress</p>
                    <p className="mt-1 text-xl font-semibold">
                      {analytics.totalIncome ? Math.round((analytics.totalPaid / analytics.totalIncome) * 100) : 0}% received
                    </p>
                    <div className="mt-3 h-3 rounded-full bg-white/10">
                      <div
                        className="h-3 rounded-full bg-emerald-400"
                        style={{ width: `${analytics.totalIncome ? Math.min(100, Math.round((analytics.totalPaid / analytics.totalIncome) * 100)) : 0}%` }}
                      />
                    </div>
                  </div>
                </section>
              </div>

              <section className="rounded-lg border border-white/10 bg-panel p-4">
                <h3 className="mb-4 text-lg font-semibold">Per-house performance</h3>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-sm sm:min-w-[900px]">
                    <thead className="text-slate-400">
                      <tr>
                        <th>House</th>
                        <th>Reservations</th>
                        <th>Nights</th>
                        <th>Booking value</th>
                        <th>Received</th>
                        <th>Unpaid</th>
                        <th>Occupancy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.perHouse.map((house) => (
                        <tr key={house.id} className="border-t border-white/10">
                          <td className="py-3"><b>{house.name}</b><p className="text-slate-500">{house.address}</p></td>
                          <td>{house.reservations}</td>
                          <td>{house.nights}</td>
                          <td>{money(house.income)}</td>
                          <td className="text-emerald-300">{money(house.paid)}</td>
                          <td className={house.remaining ? "text-rose-300" : "text-slate-300"}>{money(house.remaining)}</td>
                          <td>
                            <div className="flex items-center gap-3">
                              <div className="h-2 min-w-28 flex-1 rounded-full bg-white/10">
                                <div className="h-2 rounded-full" style={{ width: `${house.occupancy}%`, backgroundColor: house.color }} />
                              </div>
                              <span>{house.occupancy}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="grid gap-5 xl:grid-cols-2">
                <UpcomingList title={t.upcomingIn} items={analytics.upcomingCheckIns} dateKey="checkIn" houseById={houseById} />
                <UpcomingList title={t.upcomingOut} items={analytics.upcomingCheckOuts} dateKey="checkOut" houseById={houseById} />
              </div>
            </div>
          )}
        </div>
      </section>

      <ReservationModal open={modal.open} reservation={modal.reservation} houses={houses} t={t} onClose={() => setModal({ open: false, reservation: null })} onSave={saveReservation} />
      <HouseModal open={houseModal.open} house={houseModal.house} t={t} onClose={() => setHouseModal({ open: false, house: null })} onSave={saveHouse} />
    </main>
  );
}

function EmptyState({ title, text, action }) {
  return (
    <section className="rounded-lg border border-dashed border-white/15 bg-white/[.035] p-8 text-center md:col-span-2 xl:col-span-3">
      <Home className="mx-auto mb-4 text-slate-400" size={28} />
      <h3 className="text-xl font-semibold text-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">{text}</p>
      <button className="primary-button mt-5" onClick={action}><Plus size={18} />Add house</button>
    </section>
  );
}

function StatusRow({ label, count, total, color }) {
  const percent = total ? Math.round((count / total) * 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="text-slate-400">{count} / {total}</span>
      </div>
      <div className="h-3 rounded-full bg-white/10">
        <div className={`h-3 rounded-full ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function UpcomingList({ title, items, dateKey, houseById }) {
  return (
    <section className="rounded-lg border border-white/10 bg-panel p-4">
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      {items.length ? (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={`${dateKey}-${item.id}`} className="flex items-center justify-between gap-3 rounded-lg bg-white/[.04] p-3">
              <div>
                <p className="font-semibold">{item.guestName}</p>
                <p className="text-sm text-slate-400">{houseById[item.houseId]?.name || "House"} · {item.guests} guests</p>
              </div>
              <span className="badge">{item[dateKey]}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg bg-white/[.04] p-4 text-sm text-slate-400">Nothing scheduled.</p>
      )}
    </section>
  );
}

function Notifications({ stats, t }) {
  const items = [
    ...(stats?.tomorrowCheckIns || []).map((item) => `Check-in tomorrow: ${item.guestName}`),
    ...(stats?.tomorrowCheckOuts || []).map((item) => `Check-out tomorrow: ${item.guestName}`),
    ...(stats?.unpaidGuests || []).map((item) => `${item.guestName} still owes ${money(Number(item.totalPrice) - Number(item.depositPaid))}`)
  ];
  if (!items.length) return null;
  return (
    <section className="rounded-lg border border-amber-300/20 bg-amber-300/10 p-4">
      <div className="mb-2 flex items-center gap-2 text-amber-100"><Bell size={18} /><h3 className="font-semibold">{t.notifications}</h3></div>
      <div className="grid gap-2 md:grid-cols-3">{items.slice(0, 6).map((item) => <p key={item} className="rounded-lg bg-black/20 px-3 py-2 text-sm text-amber-50">{item}</p>)}</div>
    </section>
  );
}

function ReservationDetails({ reservation, house, t, onEdit, onDelete }) {
  if (!reservation) {
    return <aside className="rounded-lg border border-white/10 bg-panel p-5 text-slate-400">Select a reservation</aside>;
  }
  return (
    <aside className="rounded-lg border border-white/10 bg-panel p-5">
      <div className="mb-4 h-1.5 w-20 rounded-full" style={{ backgroundColor: house?.color }} />
      <h3 className="text-2xl font-semibold">{reservation.guestName}</h3>
      <p className="text-slate-400">{house?.name}</p>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Info label={t.checkIn} value={reservation.checkIn} />
        <Info label={t.checkOut} value={reservation.checkOut} />
        <Info label="Phone" value={reservation.phone} />
        <Info label="WhatsApp" value={reservation.whatsapp} />
        <Info label="Guests" value={reservation.guests} />
        <Info label={t.payment} value={reservation.paymentStatus} />
      </div>
      <div className="mt-5 rounded-lg bg-white/[.04] p-4">
        <p>{money(reservation.totalPrice)} total</p>
        <p className="text-slate-400">{money(reservation.depositPaid)} paid</p>
        <p className="font-semibold text-brand">{money(Number(reservation.totalPrice) - Number(reservation.depositPaid))} {t.remaining}</p>
      </div>
      <p className="mt-4 text-sm text-slate-300">{reservation.notes}</p>
      <p className="mt-2 text-sm text-slate-400">{reservation.cleaningNotes}</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button className="primary-button" onClick={onEdit}>{t.save}</button>
        <button className="secondary-button danger" onClick={onDelete}><Trash2 size={17} />Delete</button>
      </div>
    </aside>
  );
}

createRoot(document.getElementById("root")).render(<App />);
