import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default function middleware(request: NextRequest) {
  const token = request.cookies.get("company_token")?.value;
  const path = request.nextUrl.pathname;

  // Protect payment and company mutation actions
  if (path.startsWith("/api/payment") || (path.startsWith("/api/company") && request.method !== "GET")) {
    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized: Missing authentication token cookie" },
        { status: 401 }
      );
    }

    // Forward the token in headers to downstream Route Handlers if needed
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-company-token", token);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/payment/:path*", "/api/company/:path*"],
};