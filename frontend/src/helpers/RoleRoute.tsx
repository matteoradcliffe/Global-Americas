import { Role } from "../types/Role.ts";
import { Navigate, Outlet } from "react-router-dom";
import { useAuthentication } from "./AuthContext.ts";

/**
 * Only allow users with a certain role to access a route
 */
export default function RoleRoute(props: { requiredRole: Role[] }) {
  const { requiredRole } = props;

  const { role } = useAuthentication();

  if (requiredRole.includes(role)) return <Outlet />;

  return <Navigate to="/" replace />;
}
