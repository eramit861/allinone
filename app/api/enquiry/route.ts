import { NextResponse } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/data/site";
import { getService, services } from "@/data/services";

const rateLimit = new Map<string, { count: number; resetAt: number }>();

function tooManyRequests(ip: string) {
  const now = Date.now();
  const current = rateLimit.get(ip);

  if (!current || current.resetAt < now) {
    rateLimit.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }

  current.count += 1;
  return current.count > 5;
}

function isValidMobile(value: string) {
  return /^[6-9]\d{9}$/.test(value.replace(/\D/g, "").slice(-10));
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  if (tooManyRequests(ip)) {
    return NextResponse.json(
      { ok: false, message: "Too many enquiries from this connection. Please wait and try again." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;

  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, message: "The form data could not be read." }, { status: 400 });
  }

  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name ?? "").trim();
  const mobile = String(body.mobile ?? "").trim();
  const serviceSlug = String(body.service ?? "").trim();
  const area = String(body.area ?? "").trim();
  const preferredDate = String(body.preferredDate ?? "").trim();
  const message = String(body.message ?? "").trim();
  const consent = Boolean(body.consent);

  if (name.length < 2) {
    return NextResponse.json({ ok: false, message: "Please enter your name." }, { status: 400 });
  }

  if (!isValidMobile(mobile)) {
    return NextResponse.json(
      { ok: false, message: "Please enter a valid 10-digit Indian mobile number." },
      { status: 400 },
    );
  }

  if (!services.some((service) => service.slug === serviceSlug)) {
    return NextResponse.json({ ok: false, message: "Please select a service." }, { status: 400 });
  }

  if (!siteConfig.areas.includes(area as (typeof siteConfig.areas)[number])) {
    return NextResponse.json({ ok: false, message: "Please select an area." }, { status: 400 });
  }

  if (!preferredDate) {
    return NextResponse.json({ ok: false, message: "Please choose a preferred date." }, { status: 400 });
  }

  if (!consent) {
    return NextResponse.json(
      { ok: false, message: "Please confirm that we may contact you about this enquiry." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.ENQUIRY_TO_EMAIL;
  const fromEmail = process.env.ENQUIRY_FROM_EMAIL;

  if (!apiKey || !toEmail || !fromEmail) {
    return NextResponse.json(
      {
        ok: false,
        message: "Email is not configured yet. Please call or WhatsApp us, or add the email keys.",
      },
      { status: 503 },
    );
  }

  const serviceName = getService(serviceSlug)?.name ?? serviceSlug;
  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from: fromEmail,
    to: toEmail,
    subject: `New enquiry: ${serviceName} in ${area}`,
    text: [
      `Name: ${name}`,
      `Mobile: ${mobile}`,
      `Service: ${serviceName}`,
      `Area: ${area}`,
      `Preferred date: ${preferredDate}`,
      `Message: ${message || "(none)"}`,
    ].join("\n"),
  });

  if (error) {
    return NextResponse.json(
      { ok: false, message: "The enquiry could not be sent. Please call or WhatsApp us." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
