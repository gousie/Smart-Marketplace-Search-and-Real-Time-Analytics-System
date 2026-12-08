import { db } from "@/db";
import { experimentNotes } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const note = typeof body.note === "string" ? body.note.trim() : "";
    if (note.length < 15 || note.length > 2000) throw new Error("Write at least 15 characters (maximum 2,000). ");
    const [saved] = await db.insert(experimentNotes).values({ note }).returning();
    return Response.json({ note: { ...saved, createdAt: saved.createdAt.toISOString() } }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Could not save your note." }, { status: 400 });
  }
}
