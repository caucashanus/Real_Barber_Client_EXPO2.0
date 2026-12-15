import type { BranchInternalId } from '@/constants/crmBranchIds';
import { resolveCrmBranchId } from '@/constants/crmBranchIds';
import { getBranchContactMeta } from '@/constants/branchContacts';
import { resolveBranchContactId } from '@/lib/rbicek/port/data/branchContacts';

export function resolveShopBranchVisualFromWarehouseName(warehouseName: string) {
  const contactId = resolveBranchContactId(warehouseName);
  if (!contactId) return null;
  const internal = contactId as BranchInternalId;
  return {
    internalId: internal,
    meta: getBranchContactMeta(internal),
    crmBranchId: resolveCrmBranchId(internal),
  };
}