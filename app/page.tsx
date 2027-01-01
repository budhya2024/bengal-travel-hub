import FleetLandingPage from "@/components/home/FleetLandingPage";
import { getGoogleReviews } from "@/lib/server/content";

export default async function Home() {
  return <FleetLandingPage googleReviews={await getGoogleReviews()} />;
}
