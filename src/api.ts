import { storage } from "@/src/utils/storage";

export const API_URL = "";
const TOKEN_KEY = "family_token";
const DB_KEY = "morocco_trip_db_v2";

let tokenCache: string | null = null;

export async function getToken(): Promise<string | null> {
  if (tokenCache) return tokenCache;
  tokenCache = await storage.secureGet<string | null>(TOKEN_KEY, null);
  return tokenCache;
}

export async function setToken(token: string | null) {
  tokenCache = token;
  if (token) await storage.secureSet(TOKEN_KEY, token);
  else await storage.secureRemove(TOKEN_KEY);
}

export type Task = {
  id: string;
  kind: "day" | "prep" | "pack";
  day: number | null;
  time: string | null;
  title: string;
  note: string | null;
  group: string | null;
  done: boolean;
  order: number;
};

export type Ticket = {
  id: string;
  traveler_id: string;
  storage_path: string;
  original_filename: string;
  size: number;
  created_at: string;
};

export type Traveler = {
  id: string;
  name: string;
  group: string;
  age: string;
  nationality: "IN" | "US";
  order: number;
  tickets: Ticket[];
};

export type Expense = {
  id: string;
  title: string;
  amount_mad: number;
  kind: "estimate" | "spent";
  created_at: string;
};

type DB = {
  tasks: Task[];
  travelers: Traveler[];
  expenses: Expense[];
};

const SEED_DB: DB = {
  tasks: [
    { id: "d1-1", kind: "day", day: 0, time: "Morning", title: "Fly Doha (DOH) → Casablanca (CMN)", note: "Check in 3 hrs early with all 10 passports & e-Visas", group: null, done: false, order: 1 },
    { id: "d1-2", kind: "day", day: 0, time: "Afternoon", title: "Private Vito vans: Casablanca Airport → Marrakech", note: "~3 hrs drive via highway; settle into Palmeraie villa", group: null, done: false, order: 2 },
    { id: "d1-3", kind: "day", day: 0, time: "Evening", title: "Welcome dinner at the villa", note: "Relax after travel; pool check for kids", group: null, done: false, order: 3 },
    { id: "d2-1", kind: "day", day: 1, time: "09:30", title: "Jardin Majorelle & YSL Museum", note: "Pre-booked timed tickets required", group: null, done: false, order: 4 },
    { id: "d2-2", kind: "day", day: 1, time: "13:00", title: "Lunch near the Medina", note: "Kid-friendly rooftop terrace", group: null, done: false, order: 5 },
    { id: "d2-3", kind: "day", day: 1, time: "16:30", title: "Bahia Palace & Jemaa el-Fnaa square", note: "Horse carriage option for seniors & kids", group: null, done: false, order: 6 },
    { id: "d3-1", kind: "day", day: 2, time: "09:00", title: "Atlas Mountains & Ourika Valley day trip", note: "Private driver-at-disposal; Berber village tea stop", group: null, done: false, order: 7 },
    { id: "d3-2", kind: "day", day: 2, time: "13:30", title: "Riverside tagine lunch in Setti Fatma", note: "Easy-access terrace without steep hikes", group: null, done: false, order: 8 },
    { id: "d4-1", kind: "day", day: 3, time: "10:30", title: "Relaxed morning at the villa heated pool", note: "Optional souk shopping or hammam for adults", group: null, done: false, order: 9 },
    { id: "d4-2", kind: "day", day: 3, time: "16:00", title: "Agafay Desert sunset, camel ride & dinner show", note: "45 min from Marrakech; bring warm jackets for night", group: null, done: false, order: 10 },
    { id: "d5-1", kind: "day", day: 4, time: "10:00", title: "Check out & drive Marrakech → Casablanca", note: "2 Vito vans (~3 hrs)", group: null, done: false, order: 11 },
    { id: "d5-2", kind: "day", day: 4, time: "15:00", title: "Hassan II Mosque guided tour", note: "Check Ramadan/Eid tour schedule in advance", group: null, done: false, order: 12 },
    { id: "d5-3", kind: "day", day: 4, time: "19:30", title: "Corniche walk & farewell seafood dinner", note: "Near Ain Diab", group: null, done: false, order: 13 },
    { id: "d6-1", kind: "day", day: 5, time: "Morning", title: "Transfer to CMN Airport & fly Casablanca → Doha", note: "Tax-free shopping & lounge", group: null, done: false, order: 14 },

    { id: "p-1", kind: "prep", day: null, time: null, title: "Apply for Morocco e-Visas (Indian passports)", note: null, group: null, done: false, order: 1 },
    { id: "p-2", kind: "prep", day: null, time: null, title: "Book Marrakech 5+ BR villa with heated pool", note: null, group: null, done: false, order: 2 },
    { id: "p-3", kind: "prep", day: null, time: null, title: "Confirm 2 Mercedes Vito vans with drivers", note: null, group: null, done: false, order: 3 },
    { id: "p-4", kind: "prep", day: null, time: null, title: "Book Jardin Majorelle & Hassan II Mosque slots", note: null, group: null, done: false, order: 4 },
    { id: "p-5", kind: "prep", day: null, time: null, title: "Print e-Visas, hotel vouchers & travel insurance", note: null, group: null, done: false, order: 5 },

    { id: "pk-1", kind: "pack", day: null, time: null, title: "Passports + printed e-Visa approvals", note: null, group: "Docs", done: false, order: 1 },
    { id: "pk-2", kind: "pack", day: null, time: null, title: "Warm jackets & sweaters for cool March evenings", note: null, group: "Clothes", done: false, order: 2 },
    { id: "pk-3", kind: "pack", day: null, time: null, title: "Modest outfits (shoulders/knees covered) for mosque", note: null, group: "Clothes", done: false, order: 3 },
    { id: "pk-4", kind: "pack", day: null, time: null, title: "Swimwear & goggles for heated villa pool", note: null, group: "Kids", done: false, order: 4 },
    { id: "pk-5", kind: "pack", day: null, time: null, title: "Type C/E travel adapters & regular medications", note: null, group: "Health", done: false, order: 5 },
  ],
   travelers: [
    { id: "t-1", name: "Senior 1 (Tap to rename)", group: "Seniors", age: "68", nationality: "IN", order: 1, tickets: [] },
    { id: "t-2", name: "Senior 2 (Tap to rename)", group: "Seniors", age: "65", nationality: "IN", order: 2, tickets: [] },
    { id: "t-3", name: "Adult 1 (Tap to rename)", group: "Adults", age: "42", nationality: "IN", order: 3, tickets: [] },
    { id: "t-4", name: "Adult 2 (Tap to rename)", group: "Adults", age: "40", nationality: "IN", order: 4, tickets: [] },
    { id: "t-5", name: "Adult 3 (Tap to rename)", group: "Adults", age: "38", nationality: "IN", order: 5, tickets: [] },
    { id: "t-6", name: "Adult 4 (Tap to rename)", group: "Adults", age: "36", nationality: "IN", order: 6, tickets: [] },
    { id: "t-7", name: "Teenager 1 (Tap to rename)", group: "Teenagers", age: "15", nationality: "US", order: 7, tickets: [] },
    { id: "t-8", name: "Teenager 2 (Tap to rename)", group: "Teenagers", age: "13", nationality: "US", order: 8, tickets: [] },
    { id: "t-9", name: "Kid 1 (Tap to rename)", group: "Kids", age: "10", nationality: "IN", order: 9, tickets: [] },
    { id: "t-10", name: "Kid 2 (Tap to rename)", group: "Kids", age: "8", nationality: "IN", order: 10, tickets: [] },
  ],
  expenses: [
    { id: "e-1", title: "Marrakech villa (4 nights · 10 guests)", amount_mad: 24000, kind: "estimate", created_at: new Date().toISOString() },
    { id: "e-2", title: "Casablanca hotel (1 night · 3–4 rooms)", amount_mad: 6500, kind: "estimate", created_at: new Date().toISOString() },
    { id: "e-3", title: "2 Vito vans + drivers (airport + Atlas + Agafay)", amount_mad: 14000, kind: "estimate", created_at: new Date().toISOString() },
    { id: "e-4", title: "Meals, groceries & Agafay desert dinner", amount_mad: 12000, kind: "estimate", created_at: new Date().toISOString() },
    { id: "e-5", title: "Tickets & e-Visas (Majorelle, Hassan II, visas)", amount_mad: 6000, kind: "estimate", created_at: new Date().toISOString() },
  ],
};

let memoryDB: DB | null = null;

async function loadDB(): Promise<DB> {
  if (memoryDB) return memoryDB;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.tasks && parsed?.travelers && parsed?.expenses) {
          memoryDB = parsed;
          return memoryDB!;
        }
      }
    }
  } catch {}
  memoryDB = JSON.parse(JSON.stringify(SEED_DB));
  await saveDB(memoryDB!);
  return memoryDB!;
}

async function saveDB(db: DB) {
  memoryDB = db;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(DB_KEY, JSON.stringify(db));
    }
  } catch {}
}


const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export async function api<T = any>(path: string, opts: { method?: string; body?: any } = {}): Promise<T> {
  const method = (opts.method ?? "GET").toUpperCase();
  const db = await loadDB();

  if (path.startsWith("/tasks")) {
    if (method === "GET") {
      const kind = new URLSearchParams(path.split("?")[1] || "").get("kind");
      const list = kind ? db.tasks.filter((t) => t.kind === kind) : db.tasks;
      return list as unknown as T;
    }
    if (method === "POST") {
      const b = opts.body || {};
      const item: Task = {
        id: uid(),
        kind: b.kind ?? "day",
        day: b.day ?? 0,
        time: b.time ?? null,
        title: b.title ?? "New item",
        note: b.note ?? null,
        group: b.group ?? null,
        done: false,
        order: db.tasks.length + 1,
      };
      db.tasks.push(item);
      await saveDB(db);
      return item as unknown as T;
    }
    const id = path.split("/tasks/")[1];
    if (id && method === "PATCH") {
      const t = db.tasks.find((x) => x.id === id);
      if (t) Object.assign(t, opts.body);
      await saveDB(db);
      return t as unknown as T;
    }
    if (id && method === "DELETE") {
      db.tasks = db.tasks.filter((x) => x.id !== id);
      await saveDB(db);
      return { ok: true } as unknown as T;
    }
  }

  if (path.startsWith("/travelers")) {
    if (method === "GET") return db.travelers as unknown as T;
    const id = path.split("/travelers/")[1];
    if (id && method === "PATCH") {
      const tr = db.travelers.find((x) => x.id === id);
      if (tr) Object.assign(tr, opts.body);
      await saveDB(db);
      return tr as unknown as T;
    }
  }

  if (path.startsWith("/tickets/") && method === "DELETE") {
    const ticketId = path.split("/tickets/")[1];
    for (const tr of db.travelers) {
      tr.tickets = tr.tickets.filter((tk) => tk.id !== ticketId);
    }
    await saveDB(db);
    return { ok: true } as unknown as T;
  }

  if (path.startsWith("/expenses")) {
if (method === "GET") return db.expenses as unknown as T;
if (method === "POST") {
const b = opts.body || {};
const exp: Expense = {
id: uid(),
title: b.title ?? "Expense",
amount_mad: Number(b.amount_mad) || 0,
kind: b.kind === "spent" ? "spent" : "estimate",
created_at: new Date().toISOString(),
};
db.expenses.push(exp);
await saveDB(db);
return exp as unknown as T;
}
const id = path.split("/expenses/")[1];
if (id && method === "DELETE") {
db.expenses = db.expenses.filter((x) => x.id !== id);
await saveDB(db);
return { ok: true } as unknown as T;
}
}
return [] as unknown as T;
}
export async function uploadTicket(travelerId: string, file: { uri: string; name: string; mimeType?: string }) {
const db = await loadDB();
const tr = db.travelers.find((x) => x.id === travelerId);
if (!tr) throw new Error("Traveler not found");
const tk: Ticket = {
id: uid(),
traveler_id: travelerId,
storage_path: file.uri,
original_filename: file.name,
size: 0,
created_at: new Date().toISOString(),
};
tr.tickets.push(tk);
await saveDB(db);
return tk;
}
export async function ticketUrl(storagePath: string) {
return storagePath;
}
