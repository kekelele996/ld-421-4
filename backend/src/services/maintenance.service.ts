import { maintenanceRecords, equipment } from "../database/seeds/seed.ts";
import { AssetStatus, FaultStatus, FaultUrgency, MaintenanceType } from "../types/enums.ts";
import type { FaultStatusValue, FaultUrgencyValue, MaintenanceRecord } from "../types/interfaces.ts";
import { ApiError } from "../utils/response.ts";

export const maintenanceService = {
  list(status = "") {
    return status ? maintenanceRecords.filter((record) => record.faultStatus === status) : maintenanceRecords;
  },
  create(input: Partial<MaintenanceRecord>) {
    if (!input.equipmentId) throw new ApiError(400, "EQUIPMENT_REQUIRED", "必须选择维护设备");
    const record: MaintenanceRecord = {
      id: `mt-${Date.now()}`,
      equipmentId: input.equipmentId,
      type: input.type ?? MaintenanceType.Preventive,
      content: input.content ?? "例行维护",
      maintenanceDate: input.maintenanceDate ?? new Date().toISOString().slice(0, 10),
      nextMaintenanceDate: input.nextMaintenanceDate ?? new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
      cost: Number(input.cost ?? 0),
      maintainerId: input.maintainerId ?? "u-manager",
      result: input.result ?? "Pass"
    };
    maintenanceRecords.unshift(record);
    const item = equipment.find((entry) => entry.id === record.equipmentId);
    if (item) item.status = record.result === "NeedsFollowUp" ? AssetStatus.Maintenance : AssetStatus.Available;
    return record;
  },
  reportFault(input: Partial<MaintenanceRecord>) {
    if (!input.equipmentId) throw new ApiError(400, "EQUIPMENT_REQUIRED", "必须选择报修设备");
    if (!input.phenomenon) throw new ApiError(400, "PHENOMENON_REQUIRED", "必须描述故障现象");
    const record: MaintenanceRecord = {
      id: `ft-${Date.now()}`,
      equipmentId: input.equipmentId,
      type: MaintenanceType.FaultRepair,
      content: input.phenomenon,
      phenomenon: input.phenomenon,
      maintenanceDate: new Date().toISOString().slice(0, 10),
      nextMaintenanceDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      cost: 0,
      maintainerId: "",
      result: "NeedsFollowUp",
      reporterId: input.reporterId ?? "u-student",
      faultStatus: FaultStatus.Pending,
      faultUrgency: (input.faultUrgency as FaultUrgencyValue) ?? FaultUrgency.Medium,
      reportedAt: new Date().toISOString()
    };
    maintenanceRecords.unshift(record);
    const item = equipment.find((entry) => entry.id === record.equipmentId);
    if (item) item.status = AssetStatus.Maintenance;
    return record;
  },
  assignFault(id: string, maintainerId: string) {
    const record = maintenanceRecords.find((item) => item.id === id);
    if (!record) throw new ApiError(404, "FAULT_NOT_FOUND", "故障记录不存在");
    if (record.type !== MaintenanceType.FaultRepair) throw new ApiError(400, "NOT_FAULT_RECORD", "不是故障报修记录");
    record.maintainerId = maintainerId;
    record.assignedTo = maintainerId;
    record.faultStatus = FaultStatus.Assigned;
    return record;
  },
  updateFaultStatus(id: string, status: FaultStatusValue) {
    const record = maintenanceRecords.find((item) => item.id === id);
    if (!record) throw new ApiError(404, "FAULT_NOT_FOUND", "故障记录不存在");
    record.faultStatus = status;
    if (status === FaultStatus.Resolved || status === FaultStatus.Closed) {
      record.resolvedAt = new Date().toISOString();
      record.result = "Pass";
      const item = equipment.find((entry) => entry.id === record.equipmentId);
      if (item) item.status = AssetStatus.Available;
    }
    return record;
  },
  resolveFault(id: string, input: Partial<MaintenanceRecord>) {
    const record = maintenanceRecords.find((item) => item.id === id);
    if (!record) throw new ApiError(404, "FAULT_NOT_FOUND", "故障记录不存在");
    if (record.type !== MaintenanceType.FaultRepair) throw new ApiError(400, "NOT_FAULT_RECORD", "不是故障报修记录");
    record.content = input.content ?? record.content;
    record.cost = Number(input.cost ?? 0);
    record.result = input.result ?? "Pass";
    record.faultStatus = FaultStatus.Resolved;
    record.resolvedAt = new Date().toISOString();
    const item = equipment.find((entry) => entry.id === record.equipmentId);
    if (item && record.result !== "NeedsFollowUp") item.status = AssetStatus.Available;
    return record;
  },
  stats() {
    const faults = maintenanceRecords.filter((r) => r.type === MaintenanceType.FaultRepair);
    return {
      totalCost: maintenanceRecords.reduce((sum, record) => sum + record.cost, 0),
      upcoming: maintenanceRecords.filter((record) => new Date(record.nextMaintenanceDate).getTime() < Date.now() + 30 * 86400000),
      pendingFaults: faults.filter((r) => r.faultStatus === FaultStatus.Pending).length,
      inProgressFaults: faults.filter((r) => r.faultStatus === FaultStatus.Assigned || r.faultStatus === FaultStatus.InProgress).length,
      resolvedFaults: faults.filter((r) => r.faultStatus === FaultStatus.Resolved || r.faultStatus === FaultStatus.Closed).length
    };
  }
};
