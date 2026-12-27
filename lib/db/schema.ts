/**
 * Every table in the app, made automatically on first use.
 *
 * Written to work in SQLite and Postgres alike: dates are ISO text, which sorts
 * in the right order, lists are JSON text, and yes or no is 1 or 0.
 */
export const TABLES = `
  create table if not exists users (
    id text primary key,
    email text not null unique,
    password_hash text not null,
    name text,
    created_at text not null
  );

  create table if not exists demo_visitors (
    email text primary key,
    created_at text not null
  );

  create table if not exists doctors (
    id text primary key,
    name text not null,
    specialty text not null,
    credentials text not null,
    bio text not null,
    photo_url text not null,
    languages text not null,
    years_experience integer not null
  );

  create table if not exists chats (
    id text primary key,
    user_email text not null,
    title text not null,
    created_at text not null,
    updated_at text not null
  );
  create index if not exists chats_by_user on chats (user_email, updated_at);

  create table if not exists chat_messages (
    id text primary key,
    chat_id text not null references chats (id) on delete cascade,
    role text not null check (role in ('user', 'assistant')),
    content text not null,
    crisis integer not null default 0,
    created_at text not null
  );
  create index if not exists chat_messages_by_chat on chat_messages (chat_id, created_at);

  create table if not exists bookings (
    id text primary key,
    user_email text not null,
    doctor_id text not null references doctors (id) on delete cascade,
    scheduled_for text not null,
    notes text,
    status text not null check (status in ('booked', 'pending_payment', 'paid', 'cancelled')),
    stripe_session_id text,
    created_at text not null
  );
  create index if not exists bookings_by_user on bookings (user_email, scheduled_for);

  create table if not exists messages (
    id text primary key,
    user_email text not null,
    user_name text,
    content text not null,
    created_at text not null
  );
  create index if not exists messages_by_time on messages (created_at);
`;

/** The therapists a new database starts with. After that, the table is what counts. */
export const DOCTORS = [
  {
    id: "ayesha-khan",
    name: "Dr. Ayesha Khan",
    specialty: "Anxiety & Depression",
    credentials: "PhD, Licensed Clinical Psychologist",
    bio: "Dr. Khan helps adults navigate anxiety, depression, and major life transitions using evidence-based CBT and ACT approaches.\n\nShe believes therapy works best when it's practical, warm, and collaborative.",
    photo_url: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&q=80",
    languages: JSON.stringify(["English", "Urdu"]),
    years_experience: 12,
  },
  {
    id: "marcus-chen",
    name: "Dr. Marcus Chen",
    specialty: "Trauma & PTSD",
    credentials: "MD, Board-Certified Psychiatrist",
    bio: "Dr. Chen specializes in trauma recovery, EMDR, and medication management for PTSD, complex trauma, and dissociative disorders.\n\nHe takes a gentle, paced approach focused on safety and stabilization first.",
    photo_url: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&q=80",
    languages: JSON.stringify(["English", "Mandarin"]),
    years_experience: 9,
  },
  {
    id: "sofia-reyes",
    name: "Dr. Sofía Reyes",
    specialty: "Couples & Relationships",
    credentials: "PsyD, Licensed Marriage & Family Therapist",
    bio: "Dr. Reyes works with couples and families using the Gottman Method and emotionally focused therapy.\n\nShe helps partners rebuild trust, repair communication, and reconnect emotionally.",
    photo_url: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=600&q=80",
    languages: JSON.stringify(["English", "Spanish"]),
    years_experience: 15,
  },
  {
    id: "daniel-oconnor",
    name: "Dr. Daniel O'Connor",
    specialty: "Addiction Recovery",
    credentials: "PhD, Licensed Addiction Counselor",
    bio: "Dr. O'Connor supports clients through alcohol, substance, and behavioral addictions using motivational interviewing and harm-reduction principles.\n\nHis approach is non-judgmental, practical, and goal-oriented.",
    photo_url: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=600&q=80",
    languages: JSON.stringify(["English"]),
    years_experience: 18,
  },
  {
    id: "priya-sharma",
    name: "Dr. Priya Sharma",
    specialty: "Adolescents & Teens",
    credentials: "MD, Child & Adolescent Psychiatrist",
    bio: "Dr. Sharma works with teens and young adults on anxiety, identity, school stress, and family conflict.\n\nShe creates a calm, judgment-free space where young people feel genuinely heard.",
    photo_url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&q=80",
    languages: JSON.stringify(["English", "Hindi", "Urdu"]),
    years_experience: 7,
  },
  {
    id: "james-holloway",
    name: "Dr. James Holloway",
    specialty: "Mindfulness & Stress",
    credentials: "PhD, Licensed Psychologist",
    bio: "Dr. Holloway integrates mindfulness-based stress reduction (MBSR) with cognitive therapy to help busy professionals manage burnout, sleep, and chronic stress.\n\nExpect practical tools you can use the same day.",
    photo_url: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=600&q=80",
    languages: JSON.stringify(["English"]),
    years_experience: 20,
  },
];
