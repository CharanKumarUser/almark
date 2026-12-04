import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserSupabaseClient: SupabaseClient | null = null;
let serverSupabaseClient: SupabaseClient | null = null;
let serviceRoleSupabaseClient: SupabaseClient | null = null;

function getRuntimeLabel() {
  return typeof window === "undefined" ? "server" : "browser";
}

function getSupabaseEnv() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    const errorMessage =
      "Supabase environment variables are missing. Next.js only auto-loads `.env.local` from the project root, not from `src/.env.local`. Move the file to the workspace root and restart the dev server.";

    console.error("[supabase] client initialization failed", {
      runtime: getRuntimeLabel(),
      hasSupabaseUrl: Boolean(supabaseUrl),
      hasSupabaseAnonKey: Boolean(supabaseAnonKey),
      hasSupabaseServiceRoleKey: Boolean(supabaseServiceRoleKey),
      expectedEnvFileLocation: ".env.local",
    });

    throw new Error(errorMessage);
  }

  return {
    supabaseUrl,
    supabaseAnonKey,
    supabaseServiceRoleKey,
  };
}

export function createSupabaseAuthClient() {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseEnv();

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

export function createSupabaseBrowserAuthClient(options?: {
  detectSessionInUrl?: boolean;
  persistSession?: boolean;
}) {
  const { supabaseUrl, supabaseAnonKey } = getSupabaseEnv();

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: options?.detectSessionInUrl ?? false,
      persistSession: options?.persistSession ?? false,
    },
  });
}

export function getSupabaseServiceRoleClient() {
  if (typeof window !== "undefined") {
    throw new Error("The Supabase service role client is only available on the server.");
  }

  const { supabaseUrl, supabaseServiceRoleKey } = getSupabaseEnv();

  if (!supabaseServiceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for server-side admin access checks and privileged writes.",
    );
  }

  if (!serviceRoleSupabaseClient) {
    console.info("[supabase] initializing service role client", {
      runtime: getRuntimeLabel(),
      supabaseUrlHost: supabaseUrl.replace(/^https?:\/\//, "").split("/")[0],
    });

    serviceRoleSupabaseClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });
  }

  return serviceRoleSupabaseClient;
}

export function getSupabaseClient() {
  const { supabaseUrl, supabaseAnonKey, supabaseServiceRoleKey } = getSupabaseEnv();
  const isServerRuntime = typeof window === "undefined";
  const activeKey = isServerRuntime && supabaseServiceRoleKey ? supabaseServiceRoleKey : supabaseAnonKey;

  if (!activeKey) {
    throw new Error(
      "Supabase environment variables are missing. Add NEXT_PUBLIC_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY before using Supabase clients.",
    );
  }

  const cachedClient = isServerRuntime ? serverSupabaseClient : browserSupabaseClient;

  if (!cachedClient) {
    console.info("[supabase] initializing client", {
      runtime: getRuntimeLabel(),
      keyType: isServerRuntime && supabaseServiceRoleKey ? "service_role" : "anon",
      supabaseUrlHost: supabaseUrl.replace(/^https?:\/\//, "").split("/")[0],
    });

    const nextClient = createClient(supabaseUrl, activeKey);

    if (isServerRuntime) {
      serverSupabaseClient = nextClient;
    } else {
      browserSupabaseClient = nextClient;
    }
  }

  return isServerRuntime ? serverSupabaseClient! : browserSupabaseClient!;
}
