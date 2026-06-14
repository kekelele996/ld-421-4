import { maintenanceController } from "../controllers/maintenance.controller.ts";

export function maintenanceRoutes(method: string, path: string, query: URLSearchParams, user: never, body: Record<string, unknown>) {
  if (method === "GET" && path === "/api/maintenance") return maintenanceController.list(query);
  if (method === "POST" && path === "/api/maintenance") return maintenanceController.create(user, body);
  if (method === "POST" && path === "/api/maintenance/faults") return maintenanceController.reportFault(user, body);
  if (method === "PATCH" && path.endsWith("/assign")) return maintenanceController.assignFault(user, path.split("/").at(-2) ?? "", body);
  if (method === "PATCH" && path.endsWith("/status")) return maintenanceController.updateFaultStatus(user, path.split("/").at(-2) ?? "", body);
  if (method === "PATCH" && path.endsWith("/resolve")) return maintenanceController.resolveFault(user, path.split("/").at(-2) ?? "", body);
  return undefined;
}
