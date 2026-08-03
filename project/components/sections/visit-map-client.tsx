"use client";

import dynamicImport from "next/dynamic";

const VisitMap = dynamicImport(
  () => import("@/components/sections/visit-map").then((m) => m.VisitMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
      </div>
    ),
  }
);

export function VisitMapClient() {
  return <VisitMap />;
}
