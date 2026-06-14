import { create } from "zustand";
import { maintenanceApi } from "../api/maintenance";
import type { MaintenanceRecord } from "../types/maintenance";
import type { FaultStatus, FaultUrgency } from "../types/enums";

type State = {
  records: MaintenanceRecord[];
  totalCost: number;
  pendingFaults: number;
  inProgressFaults: number;
  resolvedFaults: number;
  load: (status?: string) => Promise<void>;
  reportFault: (payload: { equipmentId: string; phenomenon: string; faultUrgency: FaultUrgency }) => Promise<MaintenanceRecord>;
  assignFault: (id: string, maintainerId: string) => Promise<MaintenanceRecord>;
  updateFaultStatus: (id: string, status: FaultStatus) => Promise<MaintenanceRecord>;
  resolveFault: (id: string, payload: { content: string; cost: number; result: "Pass" | "Fail" | "NeedsFollowUp" }) => Promise<MaintenanceRecord>;
};
export const useMaintenanceStore = create<State>((set) => ({
  records: [],
  totalCost: 0,
  pendingFaults: 0,
  inProgressFaults: 0,
  resolvedFaults: 0,
  load: async (status = "") => {
    const data = await maintenanceApi.list(status);
    set({
      records: data.records,
      totalCost: data.stats.totalCost,
      pendingFaults: data.stats.pendingFaults,
      inProgressFaults: data.stats.inProgressFaults,
      resolvedFaults: data.stats.resolvedFaults
    });
  },
  reportFault: async (payload) => {
    const record = await maintenanceApi.reportFault(payload);
    set((state) => ({ records: [record, ...state.records] }));
    return record;
  },
  assignFault: async (id, maintainerId) => {
    const record = await maintenanceApi.assignFault(id, maintainerId);
    set((state) => ({ records: state.records.map((r) => (r.id === id ? record : r)) }));
    return record;
  },
  updateFaultStatus: async (id, status) => {
    const record = await maintenanceApi.updateFaultStatus(id, status);
    set((state) => ({ records: state.records.map((r) => (r.id === id ? record : r)) }));
    return record;
  },
  resolveFault: async (id, payload) => {
    const record = await maintenanceApi.resolveFault(id, payload);
    set((state) => ({ records: state.records.map((r) => (r.id === id ? record : r)) }));
    return record;
  }
}));
