export const AssetStatus = {
  Available: "Available",
  InUse: "InUse",
  Maintenance: "Maintenance",
  Retired: "Retired",
  Lost: "Lost"
} as const;

export const BorrowStatus = {
  Pending: "Pending",
  Approved: "Approved",
  Rejected: "Rejected",
  Returned: "Returned",
  Overdue: "Overdue"
} as const;

export const MaintenanceType = {
  Preventive: "Preventive",
  Corrective: "Corrective",
  Calibration: "Calibration",
  Cleaning: "Cleaning",
  FaultRepair: "FaultRepair"
} as const;

export const FaultStatus = {
  Pending: "Pending",
  Assigned: "Assigned",
  InProgress: "InProgress",
  Resolved: "Resolved",
  Closed: "Closed"
} as const;

export const FaultUrgency = {
  Low: "Low",
  Medium: "Medium",
  High: "High",
  Critical: "Critical"
} as const;

export const ReturnCondition = {
  Good: "Good",
  Damaged: "Damaged",
  Lost: "Lost"
} as const;

export type AssetStatusValue = (typeof AssetStatus)[keyof typeof AssetStatus];
export type BorrowStatusValue = (typeof BorrowStatus)[keyof typeof BorrowStatus];
export type MaintenanceTypeValue = (typeof MaintenanceType)[keyof typeof MaintenanceType];
export type FaultStatusValue = (typeof FaultStatus)[keyof typeof FaultStatus];
export type FaultUrgencyValue = (typeof FaultUrgency)[keyof typeof FaultUrgency];
export type ReturnConditionValue = (typeof ReturnCondition)[keyof typeof ReturnCondition];
export type UserRole = "Admin" | "LabManager" | "Researcher" | "Student";
