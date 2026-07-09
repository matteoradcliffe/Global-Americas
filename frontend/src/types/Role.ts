export enum Role {
  GUEST,
  ADMIN,
}

/**
 * Returns the default role
 */
export const getDefaultRole = (): Role => Role.GUEST;
