"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { deleteChat as deleteChatDb } from "@/lib/chats";

export async function newChatAction() {
  redirect("/chat");
}

export async function deleteChatAction(chatId: string) {
  const session = await auth();
  if (!session?.user?.email) return;
  await deleteChatDb(chatId, session.user.email);
  // The sidebar leaves the page only if the open chat was the one deleted.
  revalidatePath("/chat");
}
