import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase/admin";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Sends the "new blog" email once per post, to all active subscribers.
// Safe to call more than once: notified_at makes sure it only runs once.
export async function sendPublishEmail(blogId: string) {
  const admin = createAdminClient();

  // Claim the post: only one caller can flip notified_at from null.
  const { data: claimed, error: claimError } = await admin
    .from("blogs")
    .update({ notified_at: new Date().toISOString() })
    .eq("id", blogId)
    .eq("status", "published")
    .is("notified_at", null)
    .select("id, title, slug, excerpt");

  if (claimError) throw claimError;
  if (!claimed || claimed.length === 0) {
    return { skipped: true as const };
  }
  const post = claimed[0];

  // Undo the claim if nothing could be sent, so it can be retried.
  async function release() {
    await admin.from("blogs").update({ notified_at: null }).eq("id", post.id);
  }

  const { data: subscribers, error: subError } = await admin
    .from("subscribers")
    .select("email, unsubscribe_token")
    .eq("is_active", true);

  if (subError) {
    await release();
    throw subError;
  }
  if (!subscribers || subscribers.length === 0) {
    return { skipped: false as const, total: 0, sent: 0, failed: 0 };
  }

  const siteUrl = process.env.SITE_URL!;
  const from = process.env.RESEND_FROM!;
  const resend = new Resend(process.env.RESEND_API_KEY!);
  const postUrl = `${siteUrl}/blogs/${post.slug}`;

  const messages = subscribers.map((s) => ({
    from,
    to: s.email,
    subject: `New blog: ${post.title}`,
    html: `
      <h2>${escapeHtml(post.title)}</h2>
      ${post.excerpt ? `<p>${escapeHtml(post.excerpt)}</p>` : ""}
      <p><a href="${postUrl}">Read the new blog</a></p>
      <hr />
      <p style="font-size:12px">
        You are receiving this because you subscribed to FIS blogs.
        <a href="${siteUrl}/unsubscribe?token=${s.unsubscribe_token}">Unsubscribe</a>
      </p>
    `,
  }));

  let sent = 0;
  let failed = 0;
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100);
    const { error } = await resend.batch.send(chunk);
    if (error) {
      console.error("Resend batch failed:", error);
      failed += chunk.length;
    } else {
      sent += chunk.length;
    }
  }

  if (sent === 0) await release();

  return { skipped: false as const, total: messages.length, sent, failed };
}