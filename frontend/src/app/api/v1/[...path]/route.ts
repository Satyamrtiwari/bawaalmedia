import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_PREFIXES = new Set(["auth", "admin"]);

function getBackendBaseUrl(): string {
  const raw =
    process.env.BACKEND_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    "http://127.0.0.1:8000";
  // Avoid Node.js resolving "localhost" to IPv6 (::1) when uvicorn binds 127.0.0.1
  return raw.replace(/\/$/, "").replace(/^http:\/\/localhost(?=:|$)/i, "http://127.0.0.1");
}

function stripCookieDomain(cookieHeader: string): string {
  return cookieHeader.replace(/;\s*Domain=[^;]*/gi, "");
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  if (!path || path.length === 0 || !ALLOWED_PREFIXES.has(path[0] ?? "")) {
    return NextResponse.json(
      { error: { code: "not_found", message: "Not found." } },
      { status: 404 }
    );
  }

  const backendUrl = new URL(
    `${getBackendBaseUrl()}/api/v1/${path.map(encodeURIComponent).join("/")}`
  );
  backendUrl.search = request.nextUrl.search;

  const forwardHeaders = new Headers();
  for (const headerName of ["cookie", "content-type", "origin", "accept"]) {
    const value = request.headers.get(headerName);
    if (value) forwardHeaders.set(headerName, value);
  }

  const incomingForwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  if (incomingForwardedFor) {
    forwardHeaders.set("x-forwarded-for", incomingForwardedFor);
  } else if (realIp) {
    forwardHeaders.set("x-forwarded-for", realIp);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let backendResponse: Response;
  try {
    backendResponse = await fetch(backendUrl.toString(), {
      method: request.method,
      headers: forwardHeaders,
      body,
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "backend_unreachable",
          message: "Couldn't reach the backend server. Please try again shortly.",
        },
      },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  const contentType = backendResponse.headers.get("content-type");
  if (contentType) responseHeaders.set("content-type", contentType);
  const contentDisposition = backendResponse.headers.get("content-disposition");
  if (contentDisposition) {
    responseHeaders.set("content-disposition", contentDisposition);
  }
  const retryAfter = backendResponse.headers.get("retry-after");
  if (retryAfter) responseHeaders.set("retry-after", retryAfter);
  responseHeaders.set("cache-control", "no-store");

  const getSetCookie = (
    backendResponse.headers as Headers & { getSetCookie?: () => string[] }
  ).getSetCookie;
  if (typeof getSetCookie === "function") {
    for (const cookie of getSetCookie.call(backendResponse.headers)) {
      responseHeaders.append("set-cookie", stripCookieDomain(cookie));
    }
  } else {
    const singleCookie = backendResponse.headers.get("set-cookie");
    if (singleCookie) {
      responseHeaders.append("set-cookie", stripCookieDomain(singleCookie));
    }
  }

  const responseBody = await backendResponse.arrayBuffer();
  return new NextResponse(responseBody, {
    status: backendResponse.status,
    headers: responseHeaders,
  });
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
