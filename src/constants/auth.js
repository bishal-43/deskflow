import { ROUTES } from "./routes";

export const DASHBOARD_MAP = {
  employee: ROUTES.EMPLOYEE_DASHBOARD,
  agent: ROUTES.AGENT_DASHBOARD,
  admin: ROUTES.ADMIN_SETTINGS_SLA_ROUTING,
};

export const STORAGE_KEYS = {
  TOKEN: "deskflow_auth_token",
  TOKEN_TYPE: "deskflow_auth_token_type",
  ROLE: "deskflow_auth_role",
  USER_ID: "deskflow_auth_user_id",
  EMAIL: "deskflow_auth_email",
  FULL_NAME: "deskflow_auth_full_name",
};