export type CommercePayResponse = {
    paymentId: string;
    redirectUrl: string;
    paymentDeadlineAt: string;
};
export type CommerceOrderDetail = {
    id: string;
    status: string;
    paymentState?: string;
    totalAmountMinor: number;
    remainderDueMinor?: number;
    currency: string;
    payment?: {
        deadlineAt?: string | null;
        method?: string | null;
        status?: string | null;
    };
    [key: string]: unknown;
};
//# sourceMappingURL=types.d.ts.map