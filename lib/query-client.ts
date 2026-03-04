import { fetch } from "expo/fetch";
import { Platform } from "react-native";
import { QueryClient, QueryFunction } from "@tanstack/react-query";

/**
 * Returns the base URL for the Express API server.
 *
 * - On **web** (Vercel or local Expo web): returns `window.location.origin` so
 *   that API calls use the same origin as the frontend (no CORS, no config needed).
 * - On **native**: reads `EXPO_PUBLIC_API_URL` (preferred) or the legacy
 *   `EXPO_PUBLIC_DOMAIN` variable.
 */
export function getApiUrl(): string {
  if (Platform.OS === "web") {
    // In a browser environment, use the current origin so requests go to the
    // same host (works for both Vercel production and local `expo start --web`).
    if (globalThis.window !== undefined) {
      return globalThis.window.location.origin;
    }
    return "";
  }

  // Native (iOS / Android) — needs an explicit server URL.
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (apiUrl) {
    return apiUrl.startsWith("http") ? apiUrl : `https://${apiUrl}`;
  }

  // Backward-compatible fallback.
  const host = process.env.EXPO_PUBLIC_DOMAIN;
  if (!host) {
    throw new Error(
      "EXPO_PUBLIC_API_URL is not set. Required for native builds."
    );
  }
  return `https://${host}`;
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  route: string,
  data?: unknown,
): Promise<Response> {
  const baseUrl = getApiUrl();
  const url = new URL(route, baseUrl);

  const res = await fetch(url.toString(), {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const baseUrl = getApiUrl();
    const url = new URL(queryKey.join("/") as string, baseUrl);

    const res = await fetch(url.toString(), {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
