import { auth } from "@/auth";
import { listMessages } from "@/lib/community";
import { DB_UNAVAILABLE } from "@/lib/db";

/** What's new in the community room. The room asks every couple of seconds. */
export async function GET(req: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return Response.json({ error: "Please sign in." }, { status: 401 });

  try {
    const since = new URL(req.url).searchParams.get("since");
    return Response.json(await listMessages(email, since), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: DB_UNAVAILABLE }, { status: 503 });
  }
}
