import { cookies,headers } from "next/headers";
import { HabitForgeDashboard } from "@/components/HabitForgeDashboard";
import { AccountRoot } from "@/components/Account";

export default async function HomePage() {
  const local=!process.env.VERCEL && /^127\.0\.0\.1:\d+$/.test((await headers()).get("host")||"");
  const signed=local&&(await cookies()).has("kairo_signed");
  return <AccountRoot local={local} signed={signed}><HabitForgeDashboard/></AccountRoot>;
}
