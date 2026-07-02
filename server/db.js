import pg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "..", "data");
const dataFile = path.join(dataDir, "database.json");

export const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined
    })
  : null;

export const houseColors = ["#ff5a5f", "#00a699", "#fc642d", "#8b5cf6", "#38bdf8"];

export const seedHouses = [];

export const seedReservations = [];

function readLocalData() {
  fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify({ houses: [], reservations: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeLocalData(data) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

const toCamelHouse = (row) => ({
  id: row.id,
  name: row.name,
  status: row.status,
  color: row.color,
  photos: row.photos || [],
  address: row.address,
  rooms: Number(row.rooms),
  dailyPrice: Number(row.daily_price),
  monthlyPrice: Number(row.monthly_price),
  description: row.description,
  amenities: row.amenities || []
});

const toCamelReservation = (row) => ({
  id: row.id,
  houseId: row.house_id,
  guestName: row.guest_name,
  phone: row.phone,
  whatsapp: row.whatsapp,
  guests: Number(row.guests),
  checkIn: row.check_in,
  checkOut: row.check_out,
  totalPrice: Number(row.total_price),
  depositPaid: Number(row.deposit_paid),
  paymentStatus: row.payment_status,
  notes: row.notes || "",
  cleaningNotes: row.cleaning_notes || "",
  guestIdPhoto: row.guest_id_photo || ""
});

export async function initDatabase() {
  if (!pool) {
    readLocalData();
    return;
  }

  await pool.query(`
    create table if not exists houses (
      id serial primary key,
      name text not null,
      status text not null default 'Available',
      color text not null,
      photos text[] not null default '{}',
      address text not null default '',
      rooms integer not null default 1,
      daily_price numeric not null default 0,
      monthly_price numeric not null default 0,
      description text not null default '',
      amenities text[] not null default '{}'
    );

    create table if not exists reservations (
      id serial primary key,
      house_id integer references houses(id) on delete cascade,
      guest_name text not null,
      phone text not null default '',
      whatsapp text not null default '',
      guests integer not null default 1,
      check_in date not null,
      check_out date not null,
      total_price numeric not null default 0,
      deposit_paid numeric not null default 0,
      payment_status text not null default 'Unpaid',
      notes text not null default '',
      cleaning_notes text not null default '',
      guest_id_photo text not null default '',
      created_at timestamptz not null default now()
    );
  `);

}

export async function getHouses() {
  if (!pool) return readLocalData().houses;
  const { rows } = await pool.query("select * from houses order by id");
  return rows.map(toCamelHouse);
}

export async function getReservations() {
  if (!pool) return readLocalData().reservations;
  const { rows } = await pool.query(`
    select id, house_id, guest_name, phone, whatsapp, guests, check_in::text as check_in, check_out::text as check_out,
           total_price, deposit_paid, payment_status, notes, cleaning_notes, guest_id_photo
    from reservations
    order by reservations.check_in
  `);
  return rows.map(toCamelReservation);
}

export async function createReservation(input) {
  if (!pool) {
    const reservation = { ...input, id: Date.now(), houseId: Number(input.houseId) };
    const data = readLocalData();
    data.reservations.push(reservation);
    writeLocalData(data);
    return reservation;
  }

  const { rows } = await pool.query(
    `insert into reservations (house_id, guest_name, phone, whatsapp, guests, check_in, check_out, total_price, deposit_paid, payment_status, notes, cleaning_notes, guest_id_photo)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     returning id, house_id, guest_name, phone, whatsapp, guests, check_in::text as check_in, check_out::text as check_out,
               total_price, deposit_paid, payment_status, notes, cleaning_notes, guest_id_photo`,
    [
      input.houseId,
      input.guestName,
      input.phone,
      input.whatsapp,
      input.guests,
      input.checkIn,
      input.checkOut,
      input.totalPrice,
      input.depositPaid,
      input.paymentStatus,
      input.notes,
      input.cleaningNotes,
      input.guestIdPhoto || ""
    ]
  );
  return toCamelReservation(rows[0]);
}

export async function createHouse(input) {
  const amenities = String(input.amenities || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const house = {
    id: Date.now(),
    name: input.name,
    status: input.status || "Available",
    color: input.color || houseColors[seedHouses.length % houseColors.length],
    photos: [],
    address: input.address || "",
    rooms: Number(input.rooms || 1),
    dailyPrice: Number(input.dailyPrice || 0),
    monthlyPrice: Number(input.monthlyPrice || 0),
    description: input.description || "",
    amenities
  };

  if (!pool) {
    const data = readLocalData();
    data.houses.push(house);
    writeLocalData(data);
    return house;
  }

  const { rows } = await pool.query(
    `insert into houses (name, status, color, photos, address, rooms, daily_price, monthly_price, description, amenities)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
     returning *`,
    [
      house.name,
      house.status,
      house.color,
      house.photos,
      house.address,
      house.rooms,
      house.dailyPrice,
      house.monthlyPrice,
      house.description,
      house.amenities
    ]
  );
  return toCamelHouse(rows[0]);
}

export async function updateHouse(id, input) {
  const amenities = Array.isArray(input.amenities)
    ? input.amenities
    : String(input.amenities || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

  if (!pool) {
    const data = readLocalData();
    const index = data.houses.findIndex((house) => Number(house.id) === Number(id));
    if (index < 0) return null;
    data.houses[index] = {
      ...data.houses[index],
      name: input.name,
      status: input.status || "Available",
      color: input.color || data.houses[index].color,
      address: input.address || "",
      rooms: Number(input.rooms || 1),
      dailyPrice: Number(input.dailyPrice || 0),
      monthlyPrice: Number(input.monthlyPrice || 0),
      description: input.description || "",
      amenities
    };
    writeLocalData(data);
    return data.houses[index];
  }

  const { rows } = await pool.query(
    `update houses
     set name=$1, status=$2, color=$3, address=$4, rooms=$5, daily_price=$6, monthly_price=$7, description=$8, amenities=$9
     where id=$10
     returning *`,
    [
      input.name,
      input.status || "Available",
      input.color || "#ff5a5f",
      input.address || "",
      input.rooms || 1,
      input.dailyPrice || 0,
      input.monthlyPrice || 0,
      input.description || "",
      amenities,
      id
    ]
  );
  return rows[0] ? toCamelHouse(rows[0]) : null;
}

export async function deleteHouse(id) {
  if (!pool) {
    const data = readLocalData();
    const before = data.houses.length;
    data.houses = data.houses.filter((house) => Number(house.id) !== Number(id));
    data.reservations = data.reservations.filter((reservation) => Number(reservation.houseId) !== Number(id));
    writeLocalData(data);
    return data.houses.length !== before;
  }

  const { rowCount } = await pool.query("delete from houses where id=$1", [id]);
  return rowCount > 0;
}

export async function updateReservation(id, input) {
  if (!pool) {
    const data = readLocalData();
    const index = data.reservations.findIndex((item) => Number(item.id) === Number(id));
    if (index >= 0) data.reservations[index] = { ...data.reservations[index], ...input, id: data.reservations[index].id };
    writeLocalData(data);
    return data.reservations[index];
  }

  const { rows } = await pool.query(
    `update reservations
     set house_id=$1, guest_name=$2, phone=$3, whatsapp=$4, guests=$5, check_in=$6, check_out=$7,
         total_price=$8, deposit_paid=$9, payment_status=$10, notes=$11, cleaning_notes=$12, guest_id_photo=coalesce($13, guest_id_photo)
     where id=$14
     returning id, house_id, guest_name, phone, whatsapp, guests, check_in::text as check_in, check_out::text as check_out,
               total_price, deposit_paid, payment_status, notes, cleaning_notes, guest_id_photo`,
    [
      input.houseId,
      input.guestName,
      input.phone,
      input.whatsapp,
      input.guests,
      input.checkIn,
      input.checkOut,
      input.totalPrice,
      input.depositPaid,
      input.paymentStatus,
      input.notes,
      input.cleaningNotes,
      input.guestIdPhoto,
      id
    ]
  );
  return rows[0] ? toCamelReservation(rows[0]) : null;
}

export async function deleteReservation(id) {
  if (!pool) {
    const data = readLocalData();
    const before = data.reservations.length;
    data.reservations = data.reservations.filter((reservation) => Number(reservation.id) !== Number(id));
    writeLocalData(data);
    return data.reservations.length !== before;
  }

  const { rowCount } = await pool.query("delete from reservations where id=$1", [id]);
  return rowCount > 0;
}

export async function updateReservationDates(id, checkIn, checkOut, houseId) {
  if (!pool) {
    const data = readLocalData();
    const reservation = data.reservations.find((item) => Number(item.id) === Number(id));
    if (reservation) Object.assign(reservation, { checkIn, checkOut, houseId: Number(houseId || reservation.houseId) });
    writeLocalData(data);
    return reservation;
  }

  const { rows } = await pool.query(
    `update reservations set check_in=$1, check_out=$2, house_id=coalesce($3, house_id)
     where id=$4 returning id, house_id, guest_name, phone, whatsapp, guests, check_in::text as check_in, check_out::text as check_out,
               total_price, deposit_paid, payment_status, notes, cleaning_notes, guest_id_photo`,
    [checkIn, checkOut, houseId || null, id]
  );
  return rows[0] ? toCamelReservation(rows[0]) : null;
}

