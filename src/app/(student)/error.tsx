"use client";

import { toast } from "sonner";
import { ErrorState } from "@/components/states";

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return <ErrorState retry={() => {
    toast("Retrying…");
    reset();
  }} />;
}
