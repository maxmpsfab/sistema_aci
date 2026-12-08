export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ??
    "";

  const isPlaceholder =
    !url ||
    !publishableKey ||
    publishableKey.includes("coloque_sua_chave") ||
    publishableKey.includes("YOUR_SUPABASE");

  return {
    url,
    publishableKey,
    configured: !isPlaceholder && url.startsWith("https://"),
  };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig().configured;
}
