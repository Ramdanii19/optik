"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  fetchAdminCustomers,
  AdminApiError,
} from "../services/adminService";

import type {
  Customer,
  CustomerStats,
  AdminPagination,
} from "../types/admin";

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function parseCustomer(
  value: unknown
): Customer {
  if (
    !isRecord(value) ||
    typeof value.id !== "string"
  ) {
    throw new Error(
      "Format data pelanggan tidak valid."
    );
  }

  return {
    id: value.id,

    name:
      typeof value.name === "string"
        ? value.name
        : "Nama belum tersedia",

    phone:
      typeof value.phone === "string"
        ? value.phone
        : "",

    email:
      typeof value.email === "string"
        ? value.email
        : null,

    hasAccount:
      value.hasAccount === true,

    orderCount:
      typeof value.orderCount === "number"
        ? value.orderCount
        : undefined,

    lastOrderAt:
      typeof value.lastOrderAt === "string"
        ? value.lastOrderAt
        : null,

    createdAt:
      typeof value.createdAt === "string"
        ? value.createdAt
        : undefined,
  };
}

export function useAdminCustomers(
  search = ""
) {
  const [customers, setCustomers] =
    useState<Customer[]>([]);

  const [stats, setStats] =
    useState<CustomerStats | null>(null);

  const [pagination, setPagination] =
    useState<AdminPagination | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [errorStatus, setErrorStatus] =
    useState<number | null>(null);

  const [revision, setRevision] =
    useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setError("");
    setErrorStatus(null);
    setRevision((value) => value + 1);
  }, []);

  const [lastSearch, setLastSearch] =
    useState(search);

  if (lastSearch !== search) {
    setLastSearch(search);
    setLoading(true);
    setError("");
    setErrorStatus(null);
  }

  useEffect(() => {
    const controller =
      new AbortController();

    const loadCustomers = async () => {
      try {
        const result =
          await fetchAdminCustomers(
            controller.signal,
            search
          );

        if (controller.signal.aborted) {
          return;
        }

        if (
          !isRecord(result) ||
          !Array.isArray(result.items)
        ) {
          throw new Error(
            "Format respons pelanggan tidak sesuai."
          );
        }

        const rawStats = result.stats;
        const rawPagination = result.pagination;

        if (
          !isRecord(rawStats) ||
          typeof rawStats.total !== "number" ||
          typeof rawStats.activeThisMonth !== "number" ||
          typeof rawStats.newCustomers !== "number"
        ) {
          throw new Error(
            "Format statistik pelanggan tidak valid."
          );
        }

        if (
          !isRecord(rawPagination) ||
          typeof rawPagination.page !== "number" ||
          typeof rawPagination.limit !== "number" ||
          typeof rawPagination.total !== "number" ||
          typeof rawPagination.totalPages !== "number"
        ) {
          throw new Error(
            "Format pagination pelanggan tidak valid."
          );
        }

        setCustomers(
          result.items.map(parseCustomer)
        );

        setStats({
          total: rawStats.total,

          activeThisMonth:
            rawStats.activeThisMonth,

          newCustomers:
            rawStats.newCustomers,
        });

        setPagination({
          page: rawPagination.page,
          limit: rawPagination.limit,
          total: rawPagination.total,
          totalPages: rawPagination.totalPages,
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setCustomers([]);
        setStats(null);
        setPagination(null);

        setError(
          error instanceof Error
            ? error.message
            : "Gagal mengambil data pelanggan."
        );

        setErrorStatus(
          error instanceof AdminApiError
            ? error.status
            : null
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timeout = setTimeout(
      () => void loadCustomers(),
      search.trim() ? 350 : 0
    );

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, revision]);

  return {
    customers,
    stats,
    pagination,
    loading,
    error,
    errorStatus,
    refresh,
  };
}