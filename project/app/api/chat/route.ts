// Chat API — POST saves a chat message to the chat_sessions table.
// GET retrieves chat history for a session.

import { NextRequest } from "next/server";
import { rateLimit, getClientIP } from "@/lib/api/middleware";
import { ok, validationError, serverError } from "@/lib/api/responses";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request);
    const { allowed } = rateLimit(`chat:${ip}`, 30, 60_000);
    if (!allowed) {
      return Response.json(
        { error: { message: "Too many messages. Please slow down.", code: "RATE_LIMIT" } },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { sessionId, role, content } = body;

    if (!sessionId || !role || !content) {
      return validationError("sessionId, role, and content are required");
    }

    if (!["user", "assistant"].includes(role)) {
      return validationError("Role must be 'user' or 'assistant'");
    }

    const client = getClient();
    const id = `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const { error } = await client.from("chat_sessions").insert({
      id,
      sessionId,
      role,
      content,
    });

    if (error) throw error;
    return ok({ id, sessionId, role, content });
  } catch {
    return serverError();
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    if (!sessionId) return validationError("sessionId is required");

    const client = getClient();
    const { data, error } = await client
      .from("chat_sessions")
      .select("*")
      .eq("sessionId", sessionId)
      .order("createdAt", { ascending: true })
      .limit(50);

    if (error) throw error;
    return ok(data ?? []);
  } catch {
    return serverError();
  }
}
