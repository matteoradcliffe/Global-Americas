import { getDefaultRole, Role } from "../types/Role.ts";
import { ReactNode, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.ts";

export function AuthProvider(props: { children: ReactNode }) {
  const [role] = useState<Role>(getDefaultRole());

  const value = useMemo(
    () => ({
      role,
    }),
    [role],
  );

  return (
    <AuthContext.Provider value={value}>{props.children}</AuthContext.Provider>
  );
}
