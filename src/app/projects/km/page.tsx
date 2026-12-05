import type { Metadata } from "next";
import HomePage from "@/app/page";

export const metadata: Metadata = {
  title: "គម្រោង និងបទពិសោធន៍អភិវឌ្ឍន៍",
  alternates: {
    canonical: "/projects/km",
    languages: { "en-US": "/projects", "km-KH": "/projects/km" },
  },
};

// Reserve the language route so the project slug route cannot capture "km".
export default function KhmerProjectsPage() {
  return <HomePage section="projects" />;
}
