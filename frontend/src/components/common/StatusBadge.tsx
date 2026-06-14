import { Tag } from "antd";

const colorMap: Record<string, string> = {
  Available: "green",
  Approved: "green",
  Returned: "green",
  Resolved: "green",
  Closed: "green",
  Pending: "gold",
  Assigned: "blue",
  InProgress: "cyan",
  InUse: "blue",
  Maintenance: "orange",
  Rejected: "red",
  Lost: "red",
  Critical: "red",
  High: "orange",
  Medium: "gold",
  Low: "green",
  FaultRepair: "red",
  Preventive: "blue",
  Corrective: "orange",
  Calibration: "cyan",
  Cleaning: "green"
};

export function StatusBadge({ value }: { value: string }) {
  return <Tag color={colorMap[value] ?? "default"}>{value}</Tag>;
}
