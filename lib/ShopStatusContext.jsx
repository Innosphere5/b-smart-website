"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { supabase } from '@/lib/supabase';

const ShopStatusContext = createContext(null);

export function ShopStatusProvider({ children, initialStatus = null }) {
  const [shopStatus, setShopStatus] = useState(initialStatus);
  const [isLoading, setIsLoading] = useState(!initialStatus);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const [dismissedKey, setDismissedKey] = useState(null);
  const latestUpdatedAtRef = useRef(
    initialStatus?.updatedAt ? new Date(initialStatus.updatedAt).getTime() : 0
  );

  // Monotonic state updater: prevents older in-flight polls from overwriting newer realtime updates
  const applyShopStatus = useCallback((incoming) => {
    if (!incoming || typeof incoming !== 'object') return;
    const incomingTs = incoming.updatedAt ? new Date(incoming.updatedAt).getTime() : 0;

    if (incomingTs && latestUpdatedAtRef.current && incomingTs < latestUpdatedAtRef.current) {
      return;
    }
    if (incomingTs) {
      latestUpdatedAtRef.current = incomingTs;
    }

    setShopStatus(incoming);
    setCurrentTime(Date.now());
  }, []);

  const ackKey = `bsmart_closure_ack_${shopStatus?.updatedAt || shopStatus?.reopenDate || 'default'}`;

  const isSessionAcknowledged = useMemo(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem(ackKey) === 'true';
    }
    return false;
  }, [ackKey]);

  const hasAcknowledged = isSessionAcknowledged || dismissedKey === ackKey;

  // Fetch fresh shop status from route handler (bypassing any cache)
  const fetchStatus = useCallback(async () => {
    try {
      const timestamp = Date.now();
      const res = await fetch(`/api/shop-status?fresh=1&t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Pragma': 'no-cache',
          'Cache-Control': 'no-cache',
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.shopStatus) {
          applyShopStatus(data.shopStatus);
          return data.shopStatus;
        }
      }
    } catch (err) {
      console.warn('Error fetching shop status:', err);
    } finally {
      setIsLoading(false);
    }
    return null;
  }, [applyShopStatus]);

  // Update currentTime clock periodically
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Initial client mount fetch & Real-time subscriptions (Supabase CDC + SSE + focus/polling)
  useEffect(() => {
    let isMounted = true;

    // 1. Always fetch latest live status on mount
    const initFetch = async () => {
      try {
        const timestamp = Date.now();
        const res = await fetch(`/api/shop-status?fresh=1&t=${timestamp}`, {
          cache: 'no-store',
          headers: {
            'Pragma': 'no-cache',
            'Cache-Control': 'no-cache',
          },
        });
        if (res.ok && isMounted) {
          const data = await res.json();
          if (data?.success && data?.shopStatus) {
            applyShopStatus(data.shopStatus);
          }
        }
      } catch (err) {
        console.warn('Error on initial shop status fetch:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    initFetch();

    const handleRealtimePayload = (parsed) => {
      if (!parsed || typeof parsed !== 'object' || !isMounted) return;
      applyShopStatus(parsed);

      const reopenMs = parsed.reopenDate ? new Date(parsed.reopenDate).getTime() : NaN;
      const expired = !isNaN(reopenMs) && reopenMs <= Date.now();
      if (parsed.isClosed && !expired && parsed.showPopup !== false) {
        setIsPopupOpen(true);
      } else if (!parsed.isClosed || expired) {
        setIsPopupOpen(false);
      }
    };

    // 2. Supabase Realtime CDC (Postgres Changes)
    let cdcChannel;
    try {
      cdcChannel = supabase
        .channel('public:sys_shop_status')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'notifications', filter: 'id=eq.sys_shop_status' },
          (payload) => {
            if (payload?.new?.message && isMounted) {
              try {
                const parsed = typeof payload.new.message === 'string'
                  ? JSON.parse(payload.new.message)
                  : payload.new.message;
                handleRealtimePayload(parsed);
              } catch (e) {
                console.warn('Error parsing realtime status update:', e);
              }
            }
          }
        )
        .subscribe();
    } catch (e) {
      console.warn('Realtime subscription notice for shop status:', e);
    }

    // 3. Express SSE stream listener for shop_status_updated
    let eventSource;
    try {
      if (typeof window !== 'undefined' && window.EventSource) {
        eventSource = new EventSource('/api/realtime/stream');
        eventSource.addEventListener('shop_status_updated', (e) => {
          try {
            const parsed = JSON.parse(e.data);
            handleRealtimePayload(parsed);
          } catch (err) {}
        });
      }
    } catch (e) {}

    // 4. Re-fetch immediately when user returns to tab or window gains focus
    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        fetchStatus();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('visibilitychange', handleVisibilityOrFocus);
      window.addEventListener('focus', handleVisibilityOrFocus);
    }

    // 5. Fast polling fallback every 4 seconds for live sync
    const pollInterval = setInterval(() => {
      fetchStatus();
    }, 4000);

    return () => {
      isMounted = false;
      if (cdcChannel) supabase.removeChannel(cdcChannel);
      if (eventSource) eventSource.close();
      if (typeof window !== 'undefined') {
        window.removeEventListener('visibilitychange', handleVisibilityOrFocus);
        window.removeEventListener('focus', handleVisibilityOrFocus);
      }
      clearInterval(pollInterval);
    };
  }, [fetchStatus, applyShopStatus]);

  // Auto-expiration timer: if reopening date arrives while user is on the site, auto-refresh to OPEN
  useEffect(() => {
    if (shopStatus?.reopenDate && shopStatus?.isClosed) {
      const reopenTime = new Date(shopStatus.reopenDate).getTime();
      const now = Date.now();
      const diff = reopenTime - now;

      if (diff > 0 && diff < 86400000) {
        const timer = setTimeout(() => {
          fetchStatus();
          setCurrentTime(Date.now());
        }, diff + 500);
        return () => clearTimeout(timer);
      }
    }
  }, [shopStatus?.reopenDate, shopStatus?.isClosed, fetchStatus]);

  // Auto-open popup on arrival if shop is closed and visitor has not acknowledged in this session
  useEffect(() => {
    const rawReopen = shopStatus?.reopenDate;
    const isExpired = rawReopen ? new Date(rawReopen).getTime() <= Date.now() : false;
    const isActuallyClosed = Boolean(shopStatus?.isClosed) && !isExpired;

    if (isActuallyClosed && shopStatus?.showPopup !== false && !hasAcknowledged) {
      const timer = setTimeout(() => {
        setIsPopupOpen(true);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [shopStatus, hasAcknowledged]);

  const openPopup = useCallback(() => {
    setIsPopupOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    setIsPopupOpen(false);
  }, []);

  const acknowledgePopup = useCallback(() => {
    setIsPopupOpen(false);
    setDismissedKey(ackKey);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem(ackKey, 'true');
    }
  }, [ackKey]);

  // Expiration-aware status resolution (using pure currentTime state)
  const rawReopenDate = shopStatus?.reopenDate;
  const isExpired = Boolean(
    rawReopenDate && new Date(rawReopenDate).getTime() <= currentTime
  );

  // If reopening date has passed, the store is naturally open!
  const isClosed = Boolean(shopStatus?.isClosed) && !isExpired;
  const allowOrders = shopStatus?.allowOrders !== false;
  const deliveryOrdersClosed = Boolean(shopStatus?.deliveryOrdersClosed) && !isExpired;

  // The website is locked to DeliveryClosedPage ONLY if delivery orders are closed AND ordering is disallowed:
  const isDeliveryClosed = Boolean(
    (isClosed && !allowOrders) ||
    (deliveryOrdersClosed && !allowOrders)
  );

  const closureDays = Number(shopStatus?.closureDays) || 2;
  const reopenDate = shopStatus?.reopenDate;
  const reopenDateFormatted = shopStatus?.reopenDateFormatted || '';
  const bannerTitle = shopStatus?.bannerTitle || `Shop Temporarily Closed for ${closureDays} Days`;
  const bannerMessage =
    shopStatus?.bannerMessage ||
    `We are currently not processing any online orders, Please revisit our website after a few business days.`;
  const showTopBanner = isClosed && shopStatus?.showTopBanner !== false;

  return (
    <ShopStatusContext.Provider
      value={{
        shopStatus,
        isLoading,
        isClosed,
        isDeliveryClosed,
        deliveryOrdersClosed,
        closureDays,
        reopenDate,
        reopenDateFormatted,
        bannerTitle,
        bannerMessage,
        allowOrders,
        showTopBanner,
        isPopupOpen,
        openPopup,
        closePopup,
        acknowledgePopup,
        refreshStatus: () => fetchStatus(),
      }}
    >
      {children}
    </ShopStatusContext.Provider>
  );
}

export function useShopStatus() {
  const context = useContext(ShopStatusContext);
  if (!context) {
    throw new Error('useShopStatus must be used within a ShopStatusProvider');
  }
  return context;
}
