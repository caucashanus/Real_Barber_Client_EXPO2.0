import type { BranchInternalId } from '@/constants/crmBranchIds';
import { resolveInternalBranchIdFromCrmUuid } from '@/constants/crmBranchIds';
import { resolveBranchContactId } from '@/lib/rbicek/port/data/branchContacts';

/** Parita web `resolveBranchInternalKey` — CRM UUID nebo název pobočky → interní klíč skladu. */
export function resolveBranchInternalKey(branch: {
  id?: string | null;
  name?: string | null;
}): BranchInternalId | null {
  const id = branch.id?.trim();
  if (id) {
    const fromUuid = resolveInternalBranchIdFromCrmUuid(id);
    if (fromUuid) return fromUuid;
  }
  const name = branch.name?.trim();
  if (name) {
    const fromName = resolveBranchContactId(name);
    if (fromName) return fromName;
  }
  return null;
}