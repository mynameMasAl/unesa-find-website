export function isCampusEmail(email: string | null | undefined) {
  const normalized = (email ?? "").trim().toLowerCase();
  return (
    normalized.endsWith("@unesa.ac.id") ||
    normalized.endsWith("@mhs.unesa.ac.id")
  );
}

export function homeForRole(role: string | null | undefined) {
  if (role === "admin") return "/admin";
  if (role === "security") return "/security";
  return "/";
}
