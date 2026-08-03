// Telegram bot integration — sends order/inquiry notifications to the owner.
// Receives POST from the app with a message, forwards it to Telegram.
// Also handles incoming Telegram webhook messages (optional customer support).

import "jsr:@std/dotenv";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const TELEGRAM_CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID") ?? "";

async function sendTelegramMessage(text: string): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log("Telegram not configured — skipping message:", text);
    return false;
  }

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text,
      parse_mode: "HTML",
    }),
  });

  return res.ok;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json();

    // Handle incoming Telegram webhook (for customer support channel)
    if (body.update_id !== undefined) {
      const message = body.message;
      if (message?.text) {
        // Forward customer message to owner
        const customerText = `📨 <b>New customer message:</b>\n\n${message.text}`;
        await sendTelegramMessage(customerText);
      }
      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Handle app-originated notifications
    const { type, data } = body;

    let messageText = "";
    switch (type) {
      case "new_order":
        messageText = `🔔 <b>New Order #${data.id?.slice(0, 8)}</b>\n\n` +
          `👤 Customer: ${data.customerName ?? "Guest"}\n` +
          `💰 Total: $${data.total ?? "0.00"}\n` +
          `📦 Items: ${data.itemCount ?? 0}\n` +
          `🚚 Type: ${data.orderType ?? "pickup"}\n` +
          (data.notes ? `📝 Notes: ${data.notes}\n` : "") +
          `⏰ ${new Date().toLocaleString()}`;
        break;
      case "new_review":
        messageText = `⭐ <b>New Review</b>\n\n` +
          `👤 ${data.name ?? "Anonymous"}\n` +
          `⭐ ${"⭐".repeat(data.rating ?? 5)}\n` +
          `💬 "${data.comment ?? ""}"\n` +
          `⏰ ${new Date().toLocaleString()}`;
        break;
      case "new_user":
        messageText = `👋 <b>New User Registration</b>\n\n` +
          `👤 ${data.name ?? "Unknown"}\n` +
          `📧 ${data.email ?? ""}\n` +
          `⏰ ${new Date().toLocaleString()}`;
        break;
      default:
        messageText = `📢 ${data.message ?? "Notification"}`;
    }

    const sent = await sendTelegramMessage(messageText);

    return new Response(JSON.stringify({ success: sent, message: sent ? "Sent to Telegram" : "Telegram not configured" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: { message: err.message } }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
