import type { Metadata } from "next";
import { MatrimonialsClient } from "@/components/community/MatrimonialsClient";

export const metadata: Metadata = {
  title: "The Rishta Board — matrimonial proposals",
  description:
    "Consent-first matrimonial proposals from Aligarh Muslim University alumni and their families, reviewed and introduced by the Alumni Office.",
};

export default function MatrimonialsPage() {
  return (
    <main>
      <MatrimonialsClient />
    </main>
  );
}
