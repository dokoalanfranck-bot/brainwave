import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/components/providers";

export const metadata: Metadata = {
  title: "Brainwave AI — Your AI Support Agent That Knows Your Business",
  description:
    "Transform your documentation into an AI support agent that answers your customers 24/7. Setup in 5 minutes. No code required.",
  keywords: [
    "AI customer support",
    "chatbot",
    "AI agent",
    "customer service automation",
    "support chatbot",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
