import type { Metadata } from "next";
import AboutUs from "@/src/views/AboutUs";

export const metadata: Metadata = {
  title: "About Us | Allmark",
  description:
    "Enquire and Learn how Allmark helps people discover trusted local businesses, services, professionals and city-based solutions faster.",
};

export default function AboutUsPage() {
  return <AboutUs />;
}
