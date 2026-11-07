import {
  Campaign,
  CampaignGroup,
  Cart,
} from '../interfaces/discount.interface.js';
import {
  mulDivRounded,
  percentOf,
  type Satang,
  toSatang,
  wholeBahtWithinPercent,
} from './money.util.js';

const POINTS_CAP_PERCENTAGE = 20;
const SATANG_PER_POINT = 100;

export const CAMPAIGN_GROUP: Record<Campaign['type'], CampaignGroup> = {
  fixedAmount: 'coupon',
  percentage: 'coupon',
  categoryPercentage: 'onTop',
  points: 'onTop',
  seasonal: 'seasonal',
};

export const calculateDiscount = (
  campaign: Campaign,
  current: Satang,
  cart: Cart,
): Satang => {
  switch (campaign.type) {
    case 'fixedAmount':
      return toSatang(campaign.amount);

    case 'percentage':
      return percentOf(current, campaign.percentage);

    case 'categoryPercentage': {
      if (cart.subtotal === 0) return 0;
      const categoryPrice = mulDivRounded(
        cart.subtotalByCategory(campaign.category),
        current,
        cart.subtotal,
      );
      return percentOf(categoryPrice, campaign.percentage);
    }

    case 'points': {
      const cap = wholeBahtWithinPercent(current, POINTS_CAP_PERCENTAGE);
      return Math.min(campaign.points * SATANG_PER_POINT, cap);
    }

    case 'seasonal': {
      const times = Math.floor(current / toSatang(campaign.every));
      return times * toSatang(campaign.discount);
    }
  }
};

const APPLY_ORDER: CampaignGroup[] = ['coupon', 'onTop', 'seasonal'];

export const byApplyOrder = (a: Campaign, b: Campaign): number =>
  APPLY_ORDER.indexOf(CAMPAIGN_GROUP[a.type]) -
  APPLY_ORDER.indexOf(CAMPAIGN_GROUP[b.type]);
