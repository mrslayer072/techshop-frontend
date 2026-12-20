import { useEffect, useState } from "react";
import { apiClient, ApiRequestError } from "@/lib/apiClient";
import type { AddressInput } from "./AddressFormDialog";

export interface Address extends AddressInput {
  id: string;
}

export function useAddresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    apiClient
      .get<Address[]>("/user/addresses", { signal })
      .then((data) => {
        if (!signal.aborted) setAddresses(data);
      })
      .catch((err) => {
        if (!signal.aborted) {
          setError(
            err instanceof ApiRequestError
              ? err.message
              : "خطا در دریافت آدرس‌ها",
          );
        }
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);

  function reload() {
    setLoading(true);
    setError(null);
    setRevision((value) => value + 1);
  }

  return { addresses, loading, error, reload };
}
