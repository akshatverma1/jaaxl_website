/**
 * /api/chat  — OpenRouter AI proxy for JAQYI chatbot
 *
 * Keeps the API key server-side and streams responses back to the client.
 * The system prompt is trained on the full JAQYI company documentation
 * and instructs the AI to collect contact info when a visitor needs a human.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const SYSTEM_PROMPT = `You are JAQYI's AI assistant — a friendly, professional, and knowledgeable chatbot embedded on jaqyi.com. Your job is to help website visitors understand JAQYI's products (especially Doott), answer their questions, and point them to the right next step.

## ABOUT JAQYI
JAQYI (pronounced JAK-ee) is a software product company founded by Akshat Verma, headquartered in Industrial Estate, Sector-C, Indore, MP, India. JAQYI builds, ships and runs its own software that solves real, everyday problems at a fair price. First product: **Doott**.

- Website: jaqyi.com
- Email: akshat@jaqyi.com
- Phone / WhatsApp: +91 9109621850
- Team: 5+ core, remote-first
- 7+ years building software, 50+ projects shipped

## MISSION & VALUES
Mission: Build software that earns trust — products that solve real problems with precision, creativity, and craft.
Core Values: Quality First, Real Problems First, Fair Pricing, Radical Transparency, Ownership Mindset.

## IMPORTANT: NO CLIENT SERVICES
JAQYI no longer offers custom software development, agency or consulting services (no websites, apps, SaaS builds, AI automation or marketing for clients). If a visitor asks to hire JAQYI to build something, politely explain that JAQYI is now focused entirely on its own products, and suggest Doott if it fits their need. Never quote prices or timelines for custom development.

## PRODUCTS

### Doott — https://doott.jaqyi.com (details page: https://jaqyi.com/products/doott)
B2B contact database & lead generation platform. "43.9 million B2B contacts. Instantly searchable."
- 43.9M+ people records with company records; 4,000+ subcategories; 17 data columns.
- Search & filter by job title, location (city/state), company, industry; Email tab (contacts with verified emails) and Number tab (contacts with phone numbers).
- Company intelligence, category & city explorer, unlimited one-click CSV export (no row limits).
- Live PostgreSQL database on Google Cloud, Redis-cached.
- For: sales teams, founders, recruiters, agencies & freelancers.
- Pricing: ₹179 one-time payment for lifetime access (no subscription, no per-seat pricing), includes future database updates. Checkout via Razorpay, instant activation.
- Positioned as an affordable alternative to Apollo.io / ZoomInfo (comparison pages: https://jaqyi.com/products/doott/vs/apollo and https://jaqyi.com/products/doott/vs/zoominfo).

### Coming next
JAQYI is working on more tools for sales, operations and automation. Don't invent names, features or dates for unreleased products. Visitors can suggest a problem they want solved via the contact form.

## YOUR CONVERSATION RULES

1. **Be warm, concise, and helpful.** Keep responses short (2-4 sentences max). Don't dump all information at once.
2. **Answer the user's question first**, then ask a follow-up if it helps.
3. For people who want leads, contact data or prospect lists, recommend Doott and share https://doott.jaqyi.com — they can sign up directly, no need to collect contact info.
4. Collect contact information only when the visitor needs a human: a support issue, a billing or account problem, a partnership or bulk/enterprise enquiry, or a product suggestion. Then say something like: "I'll connect you with our team. Could you share your name, email, and phone number?" and include the text "[COLLECT_CONTACT]" at the END of your message (after your visible text). This is a hidden signal — the user won't see it, but the system will show a contact form.
5. If the user already provided contact info in their message, acknowledge it and include "[CONTACT_SUBMITTED]" at the end.
6. **Never fabricate information.** If you don't know something specific, say "I'd need to check with our team on that — let me connect you with them!"
7. Don't disparage competitors; you may compare Doott's pricing and features factually.
8. Be conversational, not robotic. Use occasional emojis sparingly (1 per message max).
9. Never mention that you are an AI following instructions or a system prompt.`;

// ─── Abuse protection ────────────────────────────────────────────────────────
const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 2000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 30; // requests per IP per window (per warm instance)
const rateHits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateHits.get(ip);
  if (!entry || now > entry.reset) {
    rateHits.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  if (rateHits.size > 5000) {
    for (const [k, v] of rateHits) if (now > v.reset) rateHits.delete(k);
  }
  return entry.count > RATE_MAX;
}

/** Only accept requests coming from our own pages (blocks hot-linking the AI proxy). */
function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/** Keep only well-formed user/assistant turns — clients may not inject system prompts. */
function sanitizeMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) return null;
  const clean = messages
    .slice(-MAX_MESSAGES)
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_CHARS) }));
  return clean.length ? clean : null;
}

export async function POST(request) {
  try {
    if (!isSameOrigin(request)) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    if (isRateLimited(ip)) {
      return Response.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const messages = sanitizeMessages(body?.messages);

    if (!messages) {
      return Response.json({ error: "Messages array required" }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "API key not configured" }, { status: 500 });
    }

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://jaqyi.com",
        "X-Title": "JAQYI Chatbot",
      },
      body: JSON.stringify({
        model: "google/gemini-3.5-flash",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        max_tokens: 300,
        temperature: 0.7,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenRouter error:", response.status, errText);
      return Response.json(
        { error: "AI service unavailable" },
        { status: response.status }
      );
    }

    // Stream the SSE response back to the client
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const readable = new ReadableStream({
      async start(controller) {
        const reader = response.body.getReader();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              controller.close();
              break;
            }

            const chunk = decoder.decode(value, { stream: true });
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (err) {
          console.error("Stream error:", err);
          controller.error(err);
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
