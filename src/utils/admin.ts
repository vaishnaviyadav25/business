export const ADMIN_EMAILS = [
  "vaishnaviyadav25march@gmail.com",
  "vaishnaviyada25march@gmail.com",
];

export const ADMIN_UIDS = [
  "St2c5SF4MPXWHilp4a1C6HZNACF3"
];

export function isAdminUser(user?: { uid?: string; email?: string | null } | null): boolean {
  if (!user) return false;
  if (user.uid && ADMIN_UIDS.includes(user.uid)) {
    return true;
  }
  if (user.email && ADMIN_EMAILS.includes(user.email.toLowerCase().trim())) {
    return true;
  }
  return false;
}
