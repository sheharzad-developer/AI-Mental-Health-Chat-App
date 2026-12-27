import { query, sql } from "@/lib/db";

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  credentials: string;
  bio: string;
  photo_url: string;
  languages: string[];
  years_experience: number;
};

type Row = Omit<Doctor, "languages"> & { languages: string };

const toDoctor = (row: Row): Doctor => ({ ...row, languages: JSON.parse(row.languages) });

export async function listDoctors(): Promise<Doctor[]> {
  return (await query<Row>(sql`select * from doctors order by name`)).map(toDoctor);
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  const [row] = await query<Row>(sql`select * from doctors where id = ${id}`);
  return row ? toDoctor(row) : null;
}
