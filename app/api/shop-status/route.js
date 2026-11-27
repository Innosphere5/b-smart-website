import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

let fallbackShopStatusCache = null;

function formatIndianDate(dateInput) {
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch (e) {
    return '';
  }
}

function normalizeShopStatus(raw) {
  if (!raw || typeof raw !== 'object') {
    return getDefaultShopStatus();
  }

  const result = { ...raw };

  // Check if reopening date has arrived or passed
  if (result.reopenDate) {
    const reopenTime = new Date(result.reopenDate).getTime();
    if (!isNaN(reopenTime) && reopenTime <= Date.now()) {
      result.isClosed = false;
      result.deliveryOrdersClosed = false;
      result.allowOrders = true;
      result.isExpired = true;
    }
  }

  if (result.isClosed === false) {
    result.deliveryOrdersClosed = false;
    result.allowOrders = true;
  }

  if (result.reopenDate && !result.reopenDateFormatted) {
    result.reopenDateFormatted = formatIndianDate(result.reopenDate);
  }

  return result;
}

function getDefaultShopStatus() {
  const now = new Date();
  const reopen = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const formatted = formatIndianDate(reopen);

  return {
    isClosed: false,
    deliveryOrdersClosed: false,
    closureDays: 2,
    startDate: now.toISOString(),
    reopenDate: reopen.toISOString(),
    reopenDateFormatted: formatted,
    bannerTitle: 'Shop Temporarily Closed for 2 Days',
    bannerMessage: `We are currently not processing any online orders, Please revisit our website after a few business days.`,
    allowOrders: true,
    showPopup: true,
    showTopBanner: true,
    updatedAt: now.toISOString(),
  };
}

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
  'Surrogate-Control': 'no-store',
  'Pragma': 'no-cache',
  'Expires': '0',
};

async function readCurrentFromSupabase() {
  const { data, error } = await supabase
    .from('notifications')
    .select('message, created_at')
    .eq('id', 'sys_shop_status')
    .maybeSingle();

  if (!error && data && data.message) {
    const parsed = typeof data.message === 'string' ? JSON.parse(data.message) : data.message;
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
  }
  return null;
}

export async function GET() {
  try {
    try {
      const dbRaw = await readCurrentFromSupabase();
      if (dbRaw) {
        const normalized = normalizeShopStatus(dbRaw);
        const responsePayload = {
          success: true,
          source: 'Supabase Database',
          shopStatus: normalized,
        };
        fallbackShopStatusCache = responsePayload;
        return NextResponse.json(responsePayload, {
          headers: NO_CACHE_HEADERS,
        });
      }
    } catch (dbErr) {
      console.warn('Supabase Shop Status fetch notice:', dbErr.message);
      if (fallbackShopStatusCache) {
        return NextResponse.json(fallbackShopStatusCache, {
          headers: NO_CACHE_HEADERS,
        });
      }
    }

    const fallbackPayload = {
      success: true,
      source: 'Default Fallback',
      shopStatus: getDefaultShopStatus(),
    };
    return NextResponse.json(fallbackPayload, {
      headers: NO_CACHE_HEADERS,
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err.message,
        shopStatus: getDefaultShopStatus(),
      },
      {
        status: 500,
        headers: NO_CACHE_HEADERS,
      }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    // Always read latest persisted row from Supabase so cold lambdas don't clobber custom text or newer writes
    let current = null;
    try {
      current = await readCurrentFromSupabase();
    } catch (e) {}
    current = current || fallbackShopStatusCache?.shopStatus || getDefaultShopStatus();

    // Optimistic timestamp guard: ignore out-of-order stale mirror writes
    const currentTs = current?.updatedAt ? new Date(current.updatedAt).getTime() : 0;
    const incomingTs = body?.updatedAt ? new Date(body.updatedAt).getTime() : 0;
    if (incomingTs && currentTs && incomingTs < currentTs) {
      const normalizedCurrent = normalizeShopStatus(current);
      return NextResponse.json(
        { success: true, shopStatus: normalizedCurrent, staleIgnored: true },
        { headers: NO_CACHE_HEADERS }
      );
    }

    let effStartDate = body.startDate || current.startDate;
    if (!effStartDate || new Date(effStartDate).getTime() < Date.now() - 24 * 60 * 60 * 1000) {
      effStartDate = new Date().toISOString();
    }

    const merged = {
      ...current,
      ...body,
      startDate: effStartDate,
      updatedAt: body.updatedAt || new Date().toISOString(),
    };
    delete merged.isExpired;

    if (merged.isClosed === false) {
      merged.deliveryOrdersClosed = false;
      merged.allowOrders = true;
    }

    if (merged.reopenDate) {
      merged.reopenDateFormatted = formatIndianDate(merged.reopenDate);
    }

    const payload = {
      id: 'sys_shop_status',
      order_id: 'SYSTEM',
      type: 'shop_status',
      title: 'Shop Status & Closure Banner',
      message: JSON.stringify(merged),
      target_role: 'all',
      read: true,
      created_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('notifications')
      .upsert([payload], { onConflict: 'id' });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        {
          status: 500,
          headers: NO_CACHE_HEADERS,
        }
      );
    }

    const normalized = normalizeShopStatus(merged);
    fallbackShopStatusCache = { success: true, shopStatus: normalized };

    return NextResponse.json(
      { success: true, shopStatus: normalized },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err.message },
      {
        status: 500,
        headers: NO_CACHE_HEADERS,
      }
    );
  }
}
