import type { Metadata } from "next";
import Favorites from "@/src/views/Favorites";

export const metadata: Metadata = {
  title: "Saved Businesses | Allmark",
  description:
    "Review and compare the local businesses you have shortlisted across the directory.",
};

export default function FavoritesPage() {
  return <Favorites />;
}

