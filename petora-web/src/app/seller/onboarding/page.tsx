import { redirect } from "next/navigation";

export default function SellerOnboardingPage() {
  redirect("/auth/register?role=SELLER");
}
