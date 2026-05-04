import { redirect } from "next/navigation";

// Root route redirects to login; dashboard will redirect back if already authenticated
export default function Home() {
  redirect("/login");
}
