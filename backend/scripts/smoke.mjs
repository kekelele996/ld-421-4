import { strict as assert } from "node:assert";
import { dashboardService } from "../src/services/dashboard.service.ts";
import { equipmentRoutes } from "../src/routes/equipment.routes.ts";
import { borrowRoutes } from "../src/routes/borrow.routes.ts";
import { reservationRoutes } from "../src/routes/reservation.routes.ts";
import { maintenanceRoutes } from "../src/routes/maintenance.routes.ts";
import { categoryRoutes } from "../src/routes/category.routes.ts";
import { auditLogs } from "../src/database/seeds/seed.ts";

const manager = { id: "u-manager", name: "实验室经理 林", role: "LabManager" };
const query = new URLSearchParams();

const dashboard = dashboardService.summary();
assert.equal(dashboard.stats.totalEquipment >= 3, true);

const categories = categoryRoutes("GET", "/api/categories");
assert.equal(Array.isArray(categories), true);

const equipment = equipmentRoutes("GET", "/api/equipment", query, manager, {});
assert.equal(equipment.length >= 3, true);

const newEquipment = equipmentRoutes("POST", "/api/equipment", query, manager, {
  name: "烟雾测试设备",
  equipmentNo: "LAB-SMOKE-001",
  purchasePrice: 1000
});
assert.equal(newEquipment.name, "烟雾测试设备");

const borrow = borrowRoutes("POST", "/api/borrow", query, manager, {
  equipmentId: equipment[0].id,
  purpose: "smoke borrow"
});
assert.equal(borrow.status, "Pending");

const approvedBorrow = borrowRoutes("PATCH", `/api/borrow/${borrow.id}/approve`, query, manager, { approved: true });
assert.equal(approvedBorrow.status, "Approved");

const returnedBorrow = borrowRoutes("PATCH", `/api/borrow/${borrow.id}/return`, query, manager, { condition: "Good" });
assert.equal(returnedBorrow.status, "Returned");

const reservation = reservationRoutes("POST", "/api/reservations", query, manager, {
  equipmentId: equipment[0].id,
  startsAt: "2026-06-16T09:00:00+08:00",
  endsAt: "2026-06-16T11:00:00+08:00"
});
assert.equal(reservation.status, "Pending");

const maintenance = maintenanceRoutes("POST", "/api/maintenance", query, manager, {
  equipmentId: equipment[0].id,
  type: "Cleaning",
  content: "smoke maintenance"
});
assert.equal(maintenance.result, "Pass");

const faultReport = maintenanceRoutes("POST", "/api/maintenance/faults", query, manager, {
  equipmentId: equipment[1].id,
  phenomenon: "烟雾测试故障，设备无法启动",
  faultUrgency: "High"
});
assert.equal(faultReport.type, "FaultRepair");
assert.equal(faultReport.faultStatus, "Pending");
assert.equal(faultReport.faultUrgency, "High");
assert.equal(faultReport.phenomenon, "烟雾测试故障，设备无法启动");

const assignedFault = maintenanceRoutes("PATCH", `/api/maintenance/${faultReport.id}/assign`, query, manager, {
  maintainerId: "u-researcher"
});
assert.equal(assignedFault.faultStatus, "Assigned");
assert.equal(assignedFault.maintainerId, "u-researcher");

const inProgressFault = maintenanceRoutes("PATCH", `/api/maintenance/${faultReport.id}/status`, query, manager, {
  status: "InProgress"
});
assert.equal(inProgressFault.faultStatus, "InProgress");

const resolvedFault = maintenanceRoutes("PATCH", `/api/maintenance/${faultReport.id}/resolve`, query, manager, {
  content: "更换电源模块，设备已恢复正常",
  cost: 1500,
  result: "Pass"
});
assert.equal(resolvedFault.faultStatus, "Resolved");
assert.equal(resolvedFault.cost, 1500);
assert.equal(resolvedFault.result, "Pass");

const maintenanceList = maintenanceRoutes("GET", "/api/maintenance", query, manager, {});
assert.equal(maintenanceList.records.length >= 3, true);
assert.equal(maintenanceList.stats.pendingFaults >= 0, true);
assert.equal(maintenanceList.stats.resolvedFaults >= 1, true);

assert.equal(auditLogs.length >= 5, true);

console.log("ld-421 backend route smoke passed");
