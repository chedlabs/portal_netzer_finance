import { redirect } from "next/navigation";
import { getAuthProfile } from "@/lib/auth";

export default async function Home() {
  const profile = await getAuthProfile();

  if (profile.role === "INVESTOR") {
    redirect("/visao-geral");
  }

  redirect("/dashboard");
}
