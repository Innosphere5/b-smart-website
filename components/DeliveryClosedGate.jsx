"use client";

import React from "react";
import { useShopStatus } from "@/lib/ShopStatusContext";
import DeliveryClosedPage from "@/components/DeliveryClosedPage";

export default function DeliveryClosedGate({ children }) {
  const { isDeliveryClosed, isLoading, shopStatus } = useShopStatus();

  // Only show neutral loading state if SSR failed to provide initialStatus and client fetch hasn't finished yet
  if (isLoading && !shopStatus) {
    return (
      <div className="min-h-screen w-full bg-[#FEF8E7] flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-4 border-[#FACC15] border-t-[#881337] animate-spin" />
      </div>
    );
  }

  // When admin has closed delivery orders, show ONLY the dedicated notice page and not the rest of the site!
  if (isDeliveryClosed) {
    return <DeliveryClosedPage />;
  }

  // When delivery orders are open, render the regular website
  return <>{children}</>;
}
