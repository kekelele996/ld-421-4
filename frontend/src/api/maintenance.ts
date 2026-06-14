import { API_PATHS } from "../constants/apiPaths";
import { request } from "../utils/request";
import type { MaintenanceRecord } from "../types/maintenance";
import type { FaultStatus, FaultUrgency } from "../types/enums";

export const maintenanceApi = {
  list: (status = "") => request<{ records: MaintenanceRecord[]; stats: { totalCost: number; upcoming: MaintenanceRecord[]; pendingFaults: number; inProgressFaults: number; resolvedFaults: number } }>(`${API_PATHS.maintenance}?status=${status}`),
  create: (payload: Partial<MaintenanceRecord>) => request<MaintenanceRecord>(API_PATHS.maintenance, { method: "POST", body: JSON.stringify(payload) }),
  reportFault: (payload: { equipmentId: string; phenomenon: string; faultUrgency: FaultUrgency }) => request<MaintenanceRecord>(`${API_PATHS.maintenance}/faults`, { method: "POST", body: JSON.stringify(payload) }),
  assignFault: (id: string, maintainerId: string) => request<MaintenanceRecord>(`${API_PATHS.maintenance}/${id}/assign`, { method: "PATCH", body: JSON.stringify({ maintainerId }) }),
  updateFaultStatus: (id: string, status: FaultStatus) => request<MaintenanceRecord>(`${API_PATHS.maintenance}/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  resolveFault: (id: string, payload: { content: string; cost: number; result: "Pass" | "Fail" | "NeedsFollowUp" }) => request<MaintenanceRecord>(`${API_PATHS.maintenance}/${id}/resolve`, { method: "PATCH", body: JSON.stringify(payload) })
};
