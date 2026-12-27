"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { addBooking } from "@/lib/bookings";
import { isDemo } from "@/lib/demo";

export async function bookSession(doctorId: string, formData: FormData) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) redirect("/");

  const date = String(formData.get("date") ?? "").trim();
  const time = String(formData.get("time") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  // Combine date + time into an ISO timestamp
  const scheduledFor = new Date(`${date}T${time}:00`);
  if (!date || !time || Number.isNaN(scheduledFor.getTime())) {
    redirect(`/doctors/${doctorId}?error=when`);
  }

  // Without a payment link there is nothing to pay, so the session is simply booked.
  const paymentLink = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK;
  const bookingId = await addBooking({
    userEmail: email,
    doctorId,
    scheduledFor,
    notes: notes || null,
    status: paymentLink ? "pending_payment" : "booked",
  }).catch(() => redirect(`/doctors/${doctorId}?error=save`));

  if (!paymentLink) redirect(`/bookings?new=${bookingId}`);

  // client_reference_id ties the Stripe payment back to this booking row.
  // prefilled_email saves the user a step in checkout.
  const url = new URL(paymentLink);
  url.searchParams.set("client_reference_id", bookingId);
  if (!isDemo(email)) url.searchParams.set("prefilled_email", email);

  redirect(url.toString());
}
