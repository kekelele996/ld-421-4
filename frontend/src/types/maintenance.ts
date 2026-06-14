import type { FaultStatus, FaultUrgency, MaintenanceType } from "./enums";

export type MaintenanceRecord = {
  id: string;
  equipmentId: string;
  type: MaintenanceType;
  content: string;
  maintenanceDate: string;
  nextMaintenanceDate: string;
  cost: number;
  maintainerId: string;
  result: "Pass" | "Fail" | "NeedsFollowUp";
  reporterId?: string;
  faultStatus?: FaultStatus;
  faultUrgency?: FaultUrgency;
  reportedAt?: string;
  assignedTo?: string;
  resolvedAt?: string;
  phenomenon?: string;
};
