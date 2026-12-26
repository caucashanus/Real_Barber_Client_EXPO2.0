import type { Booking } from '@/api/bookings';
import { normalizeBookingCouponUsages } from '@/api/bookings';
import type { ClientCoupon } from '@/api/client-coupons';
import type { ClientPoster } from '@/api/client-posters';
import { CrmHttpError, fetchCrm } from '@/api/http';
import type {
  HomepageEmployeeAvailability,
  HomepageTodayTeamMember,
} from '@/api/homeTeamTypes';
import { HOME_AVAILABILITY_SERVICE_ID } from '@/constants/teamMemberPage';

export interface HomeResponseMeta {
  generatedAt?: string;
  date: string;
  serviceId: string;
  timezone?: string;
  locale?: string;
  authenticated: boolean;
}

export interface HomeReferralPromoRewards {
  referrerRbc: number;
  refereeRbc: number;
}

/** Top-level `referral` z GET /api/home — null = nezobrazovat (draft). */
export interface HomeReferralPromo {
  active: true;
  coverImageUrl: string | null;
  coverLinkUrl: string | null;
  rewards: HomeReferralPromoRewards;
  attributionTtlDays: number;
}

export type HomeReadyPickupOrder = {
  id: string;
  source: 'online';
  orderNumber: number | null;
  paymentState: string;
  productImageUrls: string[];
};

export interface HomeResponse {
  meta: HomeResponseMeta;
  todayTeam: HomepageTodayTeamMember[];
  availability: HomepageEmployeeAvailability[];
  posters: ClientPoster[];
  coupons: ClientCoupon[];
  referral: HomeReferralPromo | null;
  bookings: Booking[];
  readyPickupOrders: HomeReadyPickupOrder[];
}

const MAX_HOME_READY_PICKUP = 3;

function parseHomeReadyPickupOrders(raw: unknown): HomeReadyPickupOrder[] {
  if (!Array.isArray(raw)) return [];
  const out: HomeReadyPickupOrder[] = [];
  for (const item of raw) {
    if (out.length >= MAX_HOME_READY_PICKUP) break;
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    if (row.source !== 'online') continue;
    const id = typeof row.id === 'string' ? row.id.trim() : '';
    if (!id) continue;
    const urlsRaw = row.productImageUrls;
    if (!Array.isArray(urlsRaw)) continue;
    const productImageUrls = [
      ...new Set(
        urlsRaw
          .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
          .map((u) => u.trim())
      ),
    ];
    if (productImageUrls.length === 0) continue;
    const orderNumber =
      typeof row.orderNumber === 'number' && Number.isFinite(row.orderNumber)
        ? row.orderNumber
        : null;
    const paymentState =
      typeof row.paymentState === 'string' ? row.paymentState.trim() : 'unknown';
    out.push({ id, source: 'online', orderNumber, paymentState, productImageUrls });
  }
  return out;
}

export interface GetHomeOptions {
  date: string;
  serviceId?: string;
  locale?: string;
  apiToken?: string | null;
}

export const EMPTY_HOME_RESPONSE: HomeResponse = {
  meta: {
    date: '',
    serviceId: '',
    timezone: 'Europe/Prague',
    locale: 'cs',
    authenticated: false,
  },
  todayTeam: [],
  availability: [],
  posters: [],
  coupons: [],
  referral: null,
  bookings: [],
  readyPickupOrders: [],
};

function normalizeHomeReferralPromo(raw: unknown): HomeReferralPromo | null {
  if (raw == null || typeof raw !== 'object') return null;

  const record = raw as Record<string, unknown>;
  const rewardsRaw = record.rewards;
  if (rewardsRaw == null || typeof rewardsRaw !== 'object') return null;

  const rewards = rewardsRaw as Record<string, unknown>;
  const referrerRbc = Number(rewards.referrerRbc);
  const refereeRbc = Number(rewards.refereeRbc);

  return {
    active: true,
    coverImageUrl:
      typeof record.coverImageUrl === 'string' && record.coverImageUrl.trim()
        ? record.coverImageUrl.trim()
        : null,
    coverLinkUrl:
      typeof record.coverLinkUrl === 'string' && record.coverLinkUrl.trim()
        ? record.coverLinkUrl.trim()
        : null,
    rewards: {
      referrerRbc: Number.isFinite(referrerRbc) ? referrerRbc : 0,
      refereeRbc: Number.isFinite(refereeRbc) ? refereeRbc : 0,
    },
    attributionTtlDays: Number.isFinite(Number(record.attributionTtlDays))
      ? Number(record.attributionTtlDays)
      : 30,
  };
}

function normalizeHomeResponse(raw: HomeResponse | null | undefined): HomeResponse {
  if (!raw) return EMPTY_HOME_RESPONSE;
  return {
    meta: raw.meta ?? EMPTY_HOME_RESPONSE.meta,
    todayTeam: Array.isArray(raw.todayTeam) ? raw.todayTeam : [],
    availability: Array.isArray(raw.availability) ? raw.availability : [],
    posters: Array.isArray(raw.posters) ? raw.posters : [],
    coupons: Array.isArray(raw.coupons) ? raw.coupons : [],
    referral: normalizeHomeReferralPromo(raw.referral),
    bookings: Array.isArray(raw.bookings)
      ? raw.bookings.map((booking) => normalizeBookingCouponUsages(booking))
      : [],
    readyPickupOrders: parseHomeReadyPickupOrders(
      (raw as HomeResponse & { readyPickupOrders?: unknown }).readyPickupOrders
    ),
  };
}

/** GET /api/home — unified homepage (optional Bearer, invalid token = guest). */
export async function getHome(options: GetHomeOptions): Promise<HomeResponse> {
  const params = new URLSearchParams({ date: options.date });
  const serviceId = options.serviceId ?? HOME_AVAILABILITY_SERVICE_ID;
  if (serviceId) params.set('serviceId', serviceId);
  if (options.locale) params.set('locale', options.locale);

  const path = `/api/home?${params.toString()}`;

  try {
    const data = await fetchCrm<HomeResponse>(path, {
      apiToken: options.apiToken ?? undefined,
      checkAuth: false,
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-store',
      },
    });
    return normalizeHomeResponse(data);
  } catch (error) {
    if (error instanceof CrmHttpError && error.status === 401 && options.apiToken) {
      const data = await fetchCrm<HomeResponse>(path, {
        checkAuth: false,
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-store',
        },
      });
      return normalizeHomeResponse(data);
    }
    throw error;
  }
}
