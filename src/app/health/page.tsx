import { Suspense } from "react";
import { connection } from "next/server";

type ConnectionResult = {
  status: "Connected" | "Not connected" | "Not tested";
  message?: string;
};

async function checkSupabase(
  supabaseUrl: string,
  publishableKey: string,
): Promise<ConnectionResult> {
  try {
    const response = await fetch(new URL("/auth/v1/settings", supabaseUrl), {
      headers: {
        Accept: "application/json",
        apikey: publishableKey,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        status: "Not connected",
        message: `Supabase returned HTTP ${response.status}. Check the project URL and publishable key.`,
      };
    }

    return { status: "Connected" };
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "Unknown error";

    return {
      status: "Not connected",
      message:
        `Supabase request failed (${errorType}). Check your internet connection and the project URL.`,
    };
  }
}

async function SupabaseStatus() {
  await connection();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const connectionResult = supabaseUrl && publishableKey
    ? await checkSupabase(supabaseUrl, publishableKey)
    : {
        status: "Not tested" as const,
        message:
          "Add the missing public Supabase variables to .env.local, then restart the development server.",
      };

  return (
    <>
      <h2 className="mt-8 text-lg font-medium">Environment variables</h2>
      <ul className="mt-2 list-inside list-disc">
        <li>
          NEXT_PUBLIC_SUPABASE_URL: {supabaseUrl ? "present" : "missing"}
        </li>
        <li>
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:{" "}
          {publishableKey ? "present" : "missing"}
        </li>
      </ul>

      <h2 className="mt-8 text-lg font-medium">Supabase connection</h2>
      <p className="mt-2">{connectionResult.status}</p>
      {connectionResult.message ? (
        <p className="mt-2 text-sm text-red-700" role="alert">
          {connectionResult.message}
        </p>
      ) : null}
    </>
  );
}

export default function HealthPage() {
  // TEMPORARY: Delete this page before launch.
  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Temporary Supabase health check</h1>
      <p className="mt-2 text-sm text-zinc-600">
        This diagnostic page must be deleted before launch.
      </p>
      <Suspense fallback={<p className="mt-8">Checking Supabase connection...</p>}>
        <SupabaseStatus />
      </Suspense>
    </main>
  );
}
