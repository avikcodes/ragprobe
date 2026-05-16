import type { HealthResponse } from "@/types/api";
import { apiClient } from "@/services/api-client";

export async function getHealthStatus() {
  const { data } = await apiClient.get<HealthResponse>("/health");
  return data;
}
