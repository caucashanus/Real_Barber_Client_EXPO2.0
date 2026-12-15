import {
  ALL_BRANCH_INTERNAL_IDS,
  getBranchContactMeta,
  type BranchContactMeta,
} from '@/constants/branchContacts';
import { resolveInternalBranchIdFromCrmUuid } from '@/constants/crmBranchIds';

export function pickupBranchMetaForCrmId(
  pickupBranchId: string | null
): BranchContactMeta {
  const internal =
    (pickupBranchId && resolveInternalBranchIdFromCrmUuid(pickupBranchId)) ??
    ALL_BRANCH_INTERNAL_IDS[0];
  return getBranchContactMeta(internal);
}