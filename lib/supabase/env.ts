// Supabase connection settings, validated once.
// NEXT_PUBLIC_ variables are inlined into the browser bundle at build time,
// so they must be read with literal `process.env.NAME` access (no dynamic keys).

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`${name} is missing. Copy .env.example to .env.local and fill it in.`);
  }
  return value;
}

export const supabaseUrl = required(
  "NEXT_PUBLIC_SUPABASE_URL",
  process.env.NEXT_PUBLIC_SUPABASE_URL,
);

export const supabasePublishableKey = required(
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
);
