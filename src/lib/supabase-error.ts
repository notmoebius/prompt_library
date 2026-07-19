type SupabaseLikeError = {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
};

function normalize(text: string) {
  return text.toLowerCase();
}

export function formatSupabaseError(context: string, error: SupabaseLikeError) {
  const message = error.message ?? "Unknown error";
  const details = error.details ?? "";
  const hint = error.hint ?? "";
  const code = error.code ?? "";
  const raw = normalize(`${message} ${details} ${hint} ${code}`);

  if (raw.includes("fetch failed") || raw.includes("failed to fetch")) {
    return `${context}: connexion a Supabase impossible (fetch failed). Verifie internet/proxy/firewall et l'URL NEXT_PUBLIC_SUPABASE_URL.`;
  }

  if (
    raw.includes("invalid api key") ||
    raw.includes("no api key found") ||
    raw.includes("jwt") ||
    raw.includes("pgrst301")
  ) {
    return `${context}: cle API Supabase invalide ou manquante. Verifie NEXT_PUBLIC_SUPABASE_ANON_KEY et SUPABASE_SERVICE_ROLE_KEY dans .env.local.`;
  }

  if (raw.includes("42p01") || raw.includes("relation") && raw.includes("does not exist")) {
    return `${context}: table absente en base. Execute supabase/schema.sql (et optionnellement supabase/seed.sql).`;
  }

  return `${context}: ${message}`;
}
