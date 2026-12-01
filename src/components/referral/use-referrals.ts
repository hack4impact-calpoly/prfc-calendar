"use client";

import { useState, useEffect, useCallback } from "react";
import { z } from "zod";
import { ApiReferralSchema, type ApiReferral } from "@/schema/api";
import { toggleRedeemed as toggleRedeemedAction } from "@/actions/referral";

interface UseReferralsReturn {
  data: ApiReferral[];
  error: Error | null;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<void>;
  toggleRedeemed: (id: number, currentValue: boolean) => Promise<void>;
}

async function requestReferrals(): Promise<ApiReferral[]> {
  const response = await fetch("/api/referrals");
  if (!response.ok) {
    throw new Error(`Failed to fetch referrals: ${response.status}`);
  }
  const json = await response.json();
  return z.array(ApiReferralSchema).parse(json);
}

export function useReferrals(): UseReferralsReturn {
  const [data, setData] = useState<ApiReferral[]>([]);
  const [error, setError] = useState<Error | null>(null);
  const [isFetching, setIsFetching] = useState(true);
  const [hasFetched, setHasFetched] = useState(false);

  const isLoading = isFetching && !hasFetched;

  // State is only set in promise callbacks, after the request settles, so the
  // initial load can run from an effect (react-hooks/set-state-in-effect).
  const settle = useCallback((request: Promise<ApiReferral[]>) => {
    return request
      .then((referrals) => {
        setData(referrals);
        setHasFetched(true);
      })
      .catch((caughtError: unknown) => {
        const error = caughtError instanceof Error ? caughtError : new Error("Unknown error");
        setError(error);
        console.error("[useReferrals] Fetch error:", error);
      })
      .finally(() => setIsFetching(false));
  }, []);

  const fetchReferrals = useCallback(async () => {
    setIsFetching(true);
    setError(null);
    await settle(requestReferrals());
  }, [settle]);

  useEffect(() => {
    void settle(requestReferrals());
  }, [settle]);

  const toggleRedeemed = useCallback(async (id: number, currentValue: boolean) => {
    setData((prev) =>
      prev.map((referral) => (referral.id === id ? { ...referral, redeemed: !currentValue } : referral)),
    );

    const result = await toggleRedeemedAction(id);

    if (!result.success) {
      setData((prev) =>
        prev.map((referral) => (referral.id === id ? { ...referral, redeemed: currentValue } : referral)),
      );
      console.error("[useReferrals] Toggle error:", result.error);
    }
  }, []);

  return {
    data,
    error,
    isLoading,
    isFetching,
    refetch: fetchReferrals,
    toggleRedeemed,
  };
}
