import type { User } from "../types/interfaces.ts";
import { maintenanceService } from "../services/maintenance.service.ts";
import { auditLogMiddleware } from "../middlewares/auditLog.middleware.ts";
import { rbacMiddleware } from "../middlewares/rbac.middleware.ts";
import type { FaultStatusValue } from "../types/enums.ts";

export const maintenanceController = {
  list(query: URLSearchParams) {
    return { records: maintenanceService.list(query.get("status") ?? ""), stats: maintenanceService.stats() };
  },
  create(user: User, body: Record<string, unknown>) {
    rbacMiddleware(user, ["Admin", "LabManager"]);
    const record = maintenanceService.create(body);
    auditLogMiddleware(user, "CREATE_MAINTENANCE", "MaintenanceRecord", record.id);
    return record;
  },
  reportFault(user: User, body: Record<string, unknown>) {
    const record = maintenanceService.reportFault({ ...body, reporterId: user.id });
    auditLogMiddleware(user, "REPORT_FAULT", "MaintenanceRecord", record.id);
    return record;
  },
  assignFault(user: User, id: string, body: Record<string, unknown>) {
    rbacMiddleware(user, ["Admin", "LabManager"]);
    const record = maintenanceService.assignFault(id, String(body.maintainerId));
    auditLogMiddleware(user, "ASSIGN_FAULT", "MaintenanceRecord", record.id);
    return record;
  },
  updateFaultStatus(user: User, id: string, body: Record<string, unknown>) {
    rbacMiddleware(user, ["Admin", "LabManager", "Researcher"]);
    const record = maintenanceService.updateFaultStatus(id, body.status as FaultStatusValue);
    auditLogMiddleware(user, `UPDATE_FAULT_STATUS_${body.status}`, "MaintenanceRecord", record.id);
    return record;
  },
  resolveFault(user: User, id: string, body: Record<string, unknown>) {
    rbacMiddleware(user, ["Admin", "LabManager", "Researcher"]);
    const record = maintenanceService.resolveFault(id, body);
    auditLogMiddleware(user, "RESOLVE_FAULT", "MaintenanceRecord", record.id);
    return record;
  }
};
