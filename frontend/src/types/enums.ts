export type AssetStatus = "Available" | "InUse" | "Maintenance" | "Retired" | "Lost";
export type BorrowStatus = "Pending" | "Approved" | "Rejected" | "Returned" | "Overdue";
export type MaintenanceType = "Preventive" | "Corrective" | "Calibration" | "Cleaning" | "FaultRepair";
export type FaultStatus = "Pending" | "Assigned" | "InProgress" | "Resolved" | "Closed";
export type FaultUrgency = "Low" | "Medium" | "High" | "Critical";
export type ReturnCondition = "Good" | "Damaged" | "Lost";
export type UserRole = "Admin" | "LabManager" | "Researcher" | "Student";
