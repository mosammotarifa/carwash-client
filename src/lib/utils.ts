import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import axios from "axios";
import { API_BASE_URL, AUTH_COOKIE_NAME, AUTH_TOKEN_KEY } from "@/constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "USD"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatTime(hhmm?: string | null): string {
  if (!hhmm) return "—";
  const parts = hhmm.split(":");
  if (parts.length !== 2) return hhmm;
  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return hhmm;
  const period = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function formatDuration(minutes?: number | null): string {
  if (!minutes || minutes <= 0) return "Flexible";
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function formatDistance(meters?: number | null): string {
  if (meters === undefined || meters === null) return "";
  if (meters < 1000) return `${Math.round(meters)} m away`;
  return `${(meters / 1000).toFixed(1)} km away`;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; errors?: Array<{ msg?: string; message?: string }> }
      | undefined;
    if (data?.errors && data.errors.length > 0) {
      const first = data.errors[0];
      if (first?.msg) return first.msg;
      if (first?.message) return first.message;
    }
    if (data?.message) return data.message;
    if (!error.response && typeof window !== "undefined") {
      const host = window.location.hostname;
      const isDeployedHost = host !== "localhost" && host !== "127.0.0.1";
      if (
        isDeployedHost &&
        (API_BASE_URL.includes("localhost") || API_BASE_URL.includes("127.0.0.1"))
      ) {
        return `Frontend API URL is still set to ${API_BASE_URL}. Configure NEXT_PUBLIC_API_URL to your deployed backend URL (e.g. https://your-api.com/api/v1) and redeploy.`;
      }
    }
    if (error.message) return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  const localToken = window.localStorage.getItem(AUTH_TOKEN_KEY);
  if (localToken) return localToken;
  const cookieMatch = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${AUTH_COOKIE_NAME}=`));
  return cookieMatch ? decodeURIComponent(cookieMatch.split("=")[1]) : null;
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  const maxAge = 7 * 24 * 60 * 60; // 7 days matching backend JWT expiration
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}
