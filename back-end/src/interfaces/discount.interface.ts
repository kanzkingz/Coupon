import { Satang } from '../util/money.util.js';

export type Category = 'Clothing' | 'Accessories' | 'Electronics';

export type CampaignGroup = 'coupon' | 'onTop' | 'seasonal';

export type Campaign =
  | { type: 'fixedAmount'; amount: number }
  | { type: 'percentage'; percentage: number }
  | { type: 'categoryPercentage'; category: Category; percentage: number }
  | { type: 'points'; points: number }
  | { type: 'seasonal'; every: number; discount: number };

export interface CartItem {
  name: string;
  category: Category;
  price: number;
  quantity: number;
}

export interface DiscountRequest {
  items: CartItem[];
  campaigns: Campaign[];
}

export interface AppliedCampaign {
  campaign: Campaign;
  group: CampaignGroup;
  discount: number;
  priceAfter: number;
}

export interface DiscountResult {
  subtotal: number;
  applied: AppliedCampaign[];
  totalDiscount: number;
  finalPrice: number;
}

export interface Cart {
  subtotal: Satang;
  subtotalByCategory: (category: Category) => Satang;
}
