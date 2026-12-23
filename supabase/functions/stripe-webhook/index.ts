import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

type EntitlementId = 'custom-title' | 'girlfriend-sharon' | 'pe-overlord';

const VALID_ENTITLEMENTS = new Set<EntitlementId>([
  'custom-title',
  'girlfriend-sharon',
  'pe-overlord',
]);

const MAX_SIGNATURE_AGE_SECONDS = 300;

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyStripeSignature(
  payload: string,
  sigHeader: string | null,
  secret: string
): Promise<boolean> {
  if (!sigHeader || !secret) return false;

  let timestamp = '';
  const signatures: string[] = [];

  for (const part of sigHeader.split(',')) {
    const [key, value] = part.split('=', 2);
    if (key === 't' && value) timestamp = value;
    if (key === 'v1' && value) signatures.push(value);
  }

  if (!timestamp || signatures.length === 0) return false;
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;

  const age = Math.abs(Math.floor(Date.now() / 1000) - tsNum);
  if (age > MAX_SIGNATURE_AGE_SECONDS) return false;

  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signedPayload = `${timestamp}.${payload}`;
  const macBuffer = await crypto.subtle.sign(
    'HMAC',
    cryptoKey,
    encoder.encode(signedPayload)
  );
  const expectedHex = Array.from(new Uint8Array(macBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return signatures.some((sig) => timingSafeEqual(sig, expectedHex));
}

function resolveEntitlementId(session: Record<string, unknown>): EntitlementId | null {
  // 1. Explicit Stripe metadata (highest priority)
  const metadata = session.metadata as Record<string, unknown> | undefined;
  const metaEntitlement =
    typeof metadata?.entitlement_id === 'string'
      ? metadata.entitlement_id.trim().toLowerCase()
      : '';
  if (VALID_ENTITLEMENTS.has(metaEntitlement as EntitlementId)) {
    return metaEntitlement as EntitlementId;
  }

  // 2. Payment Link success_url query param (?unlock=CLIVE-TITLE|CLIVE-SHARON|CLIVE-BOSS)
  const successUrl =
    typeof session.success_url === 'string' ? session.success_url : '';
  if (successUrl) {
    try {
      const unlock = (
        new URL(successUrl).searchParams.get('unlock') ?? ''
      )
        .trim()
        .toUpperCase();
      if (unlock === 'CLIVE-BOSS' || unlock === 'OVERLORD') return 'pe-overlord';
      if (unlock === 'CLIVE-SHARON' || unlock === 'SHARON') {
        return 'girlfriend-sharon';
      }
      if (unlock === 'CLIVE-TITLE' || unlock === 'TITLE') return 'custom-title';
    } catch {
      // Ignore malformed URL
    }
  }

  // 3. Fallback by paid amount (pence in GBP: £7 / £4 / £2)
  const amountTotal =
    typeof session.amount_total === 'number' ? session.amount_total : 0;
  if (amountTotal >= 700) return 'pe-overlord';
  if (amountTotal >= 400) return 'girlfriend-sharon';
  if (amountTotal >= 200) return 'custom-title';

  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'Webhook environment not configured' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const rawBody = await req.text();
  const sigHeader = req.headers.get('stripe-signature');
  const valid = await verifyStripeSignature(rawBody, sigHeader, webhookSecret);
  if (!valid) {
    return new Response(JSON.stringify({ error: 'Invalid Stripe signature' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let event: { type?: string; data?: { object?: Record<string, unknown> } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const eventType = event.type ?? '';
  if (
    eventType !== 'checkout.session.completed' &&
    eventType !== 'checkout.session.async_payment_succeeded'
  ) {
    return new Response(JSON.stringify({ received: true, ignored: eventType }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const session = event.data?.object ?? {};
  if (session.payment_status !== 'paid') {
    return new Response(
      JSON.stringify({ received: true, skipped: 'unpaid' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const customerDetails = session.customer_details as
    | Record<string, unknown>
    | undefined;
  const rawEmail =
    (typeof customerDetails?.email === 'string' && customerDetails.email) ||
    (typeof session.customer_email === 'string' && session.customer_email) ||
    '';
  const email = rawEmail.trim().toLowerCase();
  const sessionId = typeof session.id === 'string' ? session.id : '';
  const entitlementId = resolveEntitlementId(session);

  if (!email || !sessionId || !entitlementId) {
    return new Response(
      JSON.stringify({
        received: true,
        skipped: 'missing_email_or_entitlement',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.from('supporter_purchases').upsert(
    {
      email,
      entitlement_id: entitlementId,
      stripe_session_id: sessionId,
      stripe_payment_intent:
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : null,
      amount_total:
        typeof session.amount_total === 'number' ? session.amount_total : null,
      currency: typeof session.currency === 'string' ? session.currency : null,
    },
    { onConflict: 'stripe_session_id', ignoreDuplicates: true }
  );

  if (error) {
    console.error('Failed to record supporter purchase:', error);
    return new Response(JSON.stringify({ error: 'Database write failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(
    JSON.stringify({ received: true, recorded: true, entitlement_id: entitlementId }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
});
