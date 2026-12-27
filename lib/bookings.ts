import { randomUUID } from "node:crypto";
import { query, sql } from "@/lib/db";
import type { Doctor } from "@/lib/doctors";

/** "booked" is for when no payment link is set, so there was nothing to pay. */
export type BookingStatus = "booked" | "pending_payment" | "paid" | "cancelled";

type TherapistSummary = Pick<Doctor, "name" | "specialty" | "photo_url">;

export type Booking = {
  id: string;
  scheduled_for: string;
  notes: string | null;
  status: BookingStatus;
  therapist: TherapistSummary;
};

export async function listBookings(userEmail: string): Promise<Booking[]> {
  const rows = await query<Omit<Booking, "therapist"> & TherapistSummary>(sql`
    select bookings.id, scheduled_for, notes, status, name, specialty, photo_url
    from bookings join doctors on doctors.id = doctor_id
    where user_email = ${userEmail}
    order by scheduled_for`);
  return rows.map(({ name, specialty, photo_url, ...booking }) => ({
    ...booking,
    therapist: { name, specialty, photo_url },
  }));
}

/** Saves a booking and returns its id. */
export async function addBooking(booking: {
  userEmail: string;
  doctorId: string;
  scheduledFor: Date;
  notes: string | null;
  status: BookingStatus;
}): Promise<string> {
  const id = randomUUID();
  await query(sql`
    insert into bookings (id, user_email, doctor_id, scheduled_for, notes, status, created_at)
    values (
      ${id}, ${booking.userEmail}, ${booking.doctorId}, ${booking.scheduledFor.toISOString()},
      ${booking.notes}, ${booking.status}, ${new Date().toISOString()}
    )`);
  return id;
}
