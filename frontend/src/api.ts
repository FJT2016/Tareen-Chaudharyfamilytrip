import { router } from "expo-router";
import { storage } from "@/src/utils/storage";
import { uploadForm } from "@/src/utils/upload";

export const API_URL = `${process.env.EXPO_PUBLIC_BACKEND_URL}/api`;
const TOKEN_KEY = "family_token";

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

async function handle(res: Response) {
  if (res.status === 401) {
    await setToken(null);
    router.replace("/unlock");
    throw new Error("Locked");
  }
  if (!res.ok) {
    let msg = "Something went wrong";
    try {
      const body = await res.json();
      msg = typeof body.detail === "string" ? body.detail : msg;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}

export async function api<T = any>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${API_URL}${path}`, {
    method: opts.method ?? "GET",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return handle(res);
}

export async function uploadTicket(travelerId: string, file: { uri: string; name: string; mimeType?: string }) {
  const token = await getToken();
  const res = await uploadForm(`${API_URL}/travelers/${travelerId}/tickets`, {
    headers: { Authorization: `Bearer ${token}` },
    files: { file: { uri: file.uri, name: file.name, mimeType: file.mimeType ?? "application/pdf" } },
  });
  return handle(res as unknown as Response);
}

export async function ticketUrl(storagePath: string) {
  const token = await getToken();
  return `${API_URL}/files/${storagePath}?auth=${encodeURIComponent(token ?? "")}`;
}

export type Task = {
  id: string; kind: "day" | "prep" | "pack"; day: number | null; time: string | null;
  title: string; note: string | null; group: string | null; done: boolean; order: number;
};
export type Ticket = { id: string; traveler_id: string; storage_path: string; original_filename: string; size: number; created_at: string };
export type Traveler = { id: string; name: string; group: string; age: string; nationality: "IN" | "US"; order: number; tickets: Ticket[] };
export type Expense = { id: string; title: string; amount_mad: number; kind: "estimate" | "spent"; created_at: string };
