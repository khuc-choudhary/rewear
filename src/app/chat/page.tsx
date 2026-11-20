import { Suspense } from "react";
import type { Metadata } from "next";
import { ChatClient } from "./chat-client";

export const metadata: Metadata = { title: "Messages" };

export default function ChatPage() {
  return (
    <Suspense>
      <ChatClient />
    </Suspense>
  );
}
