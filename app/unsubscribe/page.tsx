import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function Unsubscribe({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token || !UUID.test(token)) {
    return <p>This unsubscribe link is not valid.</p>;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("subscribers")
    .update({ is_active: false })
    .eq("unsubscribe_token", token)
    .select("id");

  if (error) return <p>Something went wrong. Please try again.</p>;
  if (!data || data.length === 0) {
    return <p>This unsubscribe link is not valid.</p>;
  }
  return <p>You have been unsubscribed. You won&apos;t receive further emails.</p>;
}

export default function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <main className="p-8">
      <Suspense fallback={<p>Unsubscribing...</p>}>
        <Unsubscribe searchParams={searchParams} />
      </Suspense>
    </main>
  );
}