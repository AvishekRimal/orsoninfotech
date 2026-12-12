import AboutClient from "@/components/pages/AboutClient";
import { fetchTeamMembers } from "@/lib/server/queries";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { team } = await fetchTeamMembers();
  return <AboutClient team={team} />;
}
