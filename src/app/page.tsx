import type { Metadata } from "next";
import Home from "@/src/views/Home";

export const metadata: Metadata = {
  title: "Allmark | Find Trusted Local Businesses",
  description:
    "Search verified local businesses across major Indian cities with stronger trust signals, cleaner discovery, and better merchant onboarding.",
};

export default function HomePage() {
  return <Home />;
}

