// Types match the back end's DTOs in back-end/src/interfaces/discount.interface.ts.

export const CATEGORIES = ["Clothing", "Accessories", "Electronics"] as const;
export type Category = (typeof CATEGORIES)[number];

/** A blank field is sent as null, so the back end can say what is missing. */
type Amount = number | null;

export interface CartItem {
  name: string;
  category: Category;
  price: Amount;
  quantity: Amount;
}

export type Campaign =
  | { type: "fixedAmount"; amount: Amount }
  | { type: "percentage"; percentage: Amount }
  | { type: "categoryPercentage"; category: Category; percentage: Amount }
  | { type: "points"; points: Amount }
  | { type: "seasonal"; every: Amount; discount: Amount };

export interface DiscountRequest {
  items: CartItem[];
  campaigns: Campaign[];
}

export interface DiscountResult {
  subtotal: number;
  applied: {
    campaign: Campaign;
    group: "coupon" | "onTop" | "seasonal";
    discount: number;
    priceAfter: number;
  }[];
  totalDiscount: number;
  finalPrice: number;
}

/**
 * What went wrong. For "invalid", `messages` holds the back end's own
 * messages (in English). The page words the other kinds in its own language.
 */
export class ApiError extends Error {
  constructor(
    readonly kind: "invalid" | "unreachable" | "offline",
    readonly messages: string[] = [],
  ) {
    super(kind);
  }
}

/** Calls POST /calculate on the back end, through the /api proxy. */
export async function calculateDiscount(
  request: DiscountRequest,
): Promise<DiscountResult> {
  let response: Response;
  try {
    response = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
  } catch {
    throw new ApiError("offline");
  }

  const body = await response.json().catch(() => null);

  if (response.ok) return body as DiscountResult;

  // NestJS sends { message: string | string[] } for a 400.
  if (response.status === 400 && body?.message) {
    throw new ApiError("invalid", [body.message].flat());
  }
  throw new ApiError("unreachable");
}
