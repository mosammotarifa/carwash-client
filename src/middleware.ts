import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, ROLE_DASHBOARD_PATHS, type UserRole } from "@/constants";

interface JwtPayload {
  userId?: string;
  role?: string;
  exp?: number;
}

function decodeJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}

function isTokenValid(payload: JwtPayload | null): payload is JwtPayload {
  if (!payload || !payload.role) return false;
  if (payload.exp && payload.exp * 1000 < Date.now()) return false;
  return true;
}

function normalizeRole(role?: string): UserRole | null {
  if (role === "user" || role === "customer") return "customer";
  if (role === "branch") return "branch";
  if (role === "admin") return "admin";
  return null;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rawToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const decoded = rawToken ? decodeJwtPayload(decodeURIComponent(rawToken)) : null;
  const valid = isTokenValid(decoded);
  const role = valid ? normalizeRole(decoded.role) : null;

  const isCustomerRoute = pathname.startsWith("/customer");
  const isBranchRoute = pathname.startsWith("/branch");
  const isAdminRoute = pathname.startsWith("/admin");
  const isProtected = isCustomerRoute || isBranchRoute || isAdminRoute;

  if (isProtected) {
    if (!valid || !role) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isCustomerRoute && role !== "customer") {
      return NextResponse.redirect(
        new URL(ROLE_DASHBOARD_PATHS[role], request.url),
      );
    }
    if (isBranchRoute && role !== "branch") {
      return NextResponse.redirect(
        new URL(ROLE_DASHBOARD_PATHS[role], request.url),
      );
    }
    if (isAdminRoute && role !== "admin") {
      return NextResponse.redirect(
        new URL(ROLE_DASHBOARD_PATHS[role], request.url),
      );
    }
  }

  if ((pathname === "/login" || pathname === "/register") && valid && role) {
    return NextResponse.redirect(
      new URL(ROLE_DASHBOARD_PATHS[role], request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/customer/:path*",
    "/branch/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
