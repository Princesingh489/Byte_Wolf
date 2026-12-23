"use client";

import Index from "@/views/Index";
import { PageLoader } from "@/components/PageLoader";

export default function HomePage() {
  return (
    <>
      <PageLoader />
      <Index />
    </>
  );
}
