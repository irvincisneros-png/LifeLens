export const PROGRESS_SESSION_AUTHORITY_KEY = "lifelens:v2:progress-evidence:session-authoritative";

export function progressSessionAuthorityActive(session: Pick<Storage, "getItem">): boolean {
  try { return session.getItem(PROGRESS_SESSION_AUTHORITY_KEY) === "true"; }
  catch { return false; }
}
