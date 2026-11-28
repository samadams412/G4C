import { TIME_ZONE } from "./format";

export interface Category {
  category_id: number;
  name: string;
}

export interface EventSummary {
  event_id: number;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  capacity: number;
  status: string;
  categories: Category[];
  venue_name: string;
  venue_city: string | null;
  min_price: number | null;
  tickets_taken: number;
}

// At or below this many spots an event reads as "Only N left", in tertiary (the urgency role).
export const LOW_STOCK = 150;

export interface Venue {
  venue_id: number;
  name: string;
  capacity: number;
  address: string | null;
  city: string | null;
}

export interface EventDetail {
  event_id: number;
  organizer_id: number;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  capacity: number;
  status: string;
  venue: Venue;
  categories: Category[];
}

export interface Ticket {
  ticket_id: string;
  event_id: number;
  price: string;
  status: string;
}

export interface MyOrder {
  order_id: number;
  order_date: string;
  status: string;
  total_amount: number;
  ticket_count: number;
  event_id: number;
  event_title: string;
  start_time: string;
  venue_name: string;
}

async function apiFetch<T>(path: string, token?: string): Promise<T> {
  const res = await fetch(`${process.env.API_URL}${path}`, {
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });
  if (!res.ok) {
    throw new Error(`API request to ${path} failed with ${res.status}`);
  }
  return res.json();
}

// Upcoming published events (from today, local time). `total` counts all of
// them; `events` is capped at the API's 100-per-page maximum.
export async function getEvents(): Promise<{ events: EventSummary[]; total: number }> {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE }); // YYYY-MM-DD
  const result = await apiFetch<{ data: EventSummary[]; total: number }>(
    `/events?status=Published&pageSize=100&from=${today}`
  );
  return { events: result.data, total: result.total };
}

export async function getCategories(): Promise<Category[]> {
  const result = await apiFetch<{ data: Category[] }>("/categories");
  return result.data;
}

export async function getEvent(id: number): Promise<EventDetail | null> {
  const res = await fetch(`${process.env.API_URL}/events/${id}`, { cache: "no-store" });
  if (res.status === 404) {
    return null;
  }
  if (!res.ok) {
    throw new Error(`API request to /events/${id} failed with ${res.status}`);
  }
  return res.json();
}

export async function getEventTickets(id: number): Promise<Ticket[]> {
  const result = await apiFetch<{ data: Ticket[] }>(`/tickets?event_id=${id}&pageSize=100`);
  return result.data;
}

export async function getMyOrders(token: string): Promise<MyOrder[]> {
  const result = await apiFetch<{ data: MyOrder[] }>("/orders", token);
  return result.data;
}
