import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type Route, type SetBaselineRequest, type BankRequest, type PoolCreationRequest } from "@shared/routes";
import { z } from "zod";

// --- ROUTES HOOKS ---

export function useRoutes(filters?: { vesselType?: string; fuelType?: string; year?: number }) {
  const queryKey = [api.routes.list.path, filters];
  return useQuery({
    queryKey,
    queryFn: async () => {
      let url = api.routes.list.path;
      if (filters) {
        const params = new URLSearchParams();
        if (filters.vesselType) params.append("vesselType", filters.vesselType);
        if (filters.fuelType) params.append("fuelType", filters.fuelType);
        if (filters.year) params.append("year", filters.year.toString());
        url += `?${params.toString()}`;
      }
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch routes");
      return api.routes.list.responses[200].parse(await res.json());
    },
  });
}

export function useSetBaseline() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id }: { id: number }) => {
      const url = buildUrl(api.routes.setBaseline.path, { id });
      const res = await fetch(url, {
        method: api.routes.setBaseline.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to set baseline");
      return api.routes.setBaseline.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.routes.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.routes.comparison.path] });
    },
  });
}

export function useRouteComparison() {
  return useQuery({
    queryKey: [api.routes.comparison.path],
    queryFn: async () => {
      const res = await fetch(api.routes.comparison.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch comparison");
      return api.routes.comparison.responses[200].parse(await res.json());
    },
  });
}

// --- COMPLIANCE HOOKS ---

export function useComplianceCb(shipId: string, year: number) {
  return useQuery({
    queryKey: [api.compliance.cb.path, shipId, year],
    queryFn: async () => {
      const params = new URLSearchParams({ shipId, year: year.toString() });
      const url = `${api.compliance.cb.path}?${params.toString()}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch compliance balance");
      return api.compliance.cb.responses[200].parse(await res.json());
    },
    enabled: !!shipId,
  });
}

// --- BANKING HOOKS ---

export function useBankingRecords(filters?: { shipId?: string; year?: number }) {
  return useQuery({
    queryKey: [api.banking.records.path, filters],
    queryFn: async () => {
      let url = api.banking.records.path;
      if (filters) {
        const params = new URLSearchParams();
        if (filters.shipId) params.append("shipId", filters.shipId);
        if (filters.year) params.append("year", filters.year.toString());
        url += `?${params.toString()}`;
      }
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch banking records");
      return api.banking.records.responses[200].parse(await res.json());
    },
  });
}

export function useBankSurplus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: BankRequest) => {
      const validated = api.banking.bank.input.parse(data);
      const res = await fetch(api.banking.bank.path, {
        method: api.banking.bank.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to bank surplus");
      }
      return api.banking.bank.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.banking.records.path] });
    },
  });
}

// --- POOLING HOOKS ---

export function usePools() {
  return useQuery({
    queryKey: [api.pools.list.path],
    queryFn: async () => {
      const res = await fetch(api.pools.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pools");
      return api.pools.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreatePool() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PoolCreationRequest) => {
      const validated = api.pools.create.input.parse(data);
      const res = await fetch(api.pools.create.path, {
        method: api.pools.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create pool");
      }
      return api.pools.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pools.list.path] });
    },
  });
}
