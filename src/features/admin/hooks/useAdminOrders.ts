"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  fetchAdminOrders,
  AdminApiError,
} from "../services/adminService";

import {
  parseAdminOrder,
  type AdminOrderRecord,
} from "../utils/orderMapper";

import type {
  AdminPagination,
} from "../types/admin";

export function useAdminOrders(
  enabled = true
) {
  const [orders, setOrders] =
    useState<AdminOrderRecord[]>([]);

  const [loading, setLoading] =
    useState(enabled);

  const [error, setError] = useState("");

  const [errorStatus, setErrorStatus] =
    useState<number | null>(null);

  const [pagination, setPagination] =
    useState<AdminPagination | null>(null);

  const [revision, setRevision] =
    useState(0);

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setOrders([]);
      setLoading(false);
      setError("");
      setErrorStatus(null);
      setPagination(null);
      return;
    }

    const controller = new AbortController();

    const loadOrders = async () => {
      setLoading(true);
      setError("");
      setErrorStatus(null);

      try {
        const allOrders: AdminOrderRecord[] =
          [];

        let page = 1;
        let totalPages = 1;

        do {
          const result = await fetchAdminOrders(
            controller.signal,
            {
              page,
              limit: 20,
            }
          );

          if (controller.signal.aborted) {
            return;
          }

          if (
            typeof result !== "object" ||
            result === null ||
            !("items" in result) ||
            !Array.isArray(result.items) ||
            !("pagination" in result)
          ) {
            throw new Error(
              "Format data pesanan admin tidak sesuai."
            );
          }

          const parsedOrders =
            result.items.map(parseAdminOrder);

          allOrders.push(...parsedOrders);

          const info = result.pagination;

          if (
            typeof info !== "object" ||
            info === null ||
            !("page" in info) ||
            !("limit" in info) ||
            !("total" in info) ||
            !("totalPages" in info) ||
            typeof info.page !== "number" ||
            typeof info.limit !== "number" ||
            typeof info.total !== "number" ||
            typeof info.totalPages !== "number" ||
            !Number.isInteger(info.totalPages) ||
            info.totalPages < 0
          ) {
            throw new Error(
              "Format pagination tidak valid."
            );
          }

          totalPages = info.totalPages;

          setPagination({
            page: info.page,
            limit: info.limit,
            total: info.total,
            totalPages: info.totalPages,
          });

          page += 1;
        } while (page <= totalPages);

        if (!controller.signal.aborted) {
          const uniqueOrders = Array.from(
            new Map(
              allOrders.map((order) => [
                order.id,
                order,
              ])
            ).values()
          );

          setOrders(uniqueOrders);
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        setOrders([]);
        setPagination(null);

        setError(
          err instanceof Error
            ? err.message
            : "Gagal mengambil pesanan admin."
        );

        setErrorStatus(
          err instanceof AdminApiError
            ? err.status
            : null
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadOrders();

    return () => controller.abort();
  }, [enabled, revision]);

  return {
    orders,
    loading,
    error,
    errorStatus,
    pagination,
    refresh,
  };
}