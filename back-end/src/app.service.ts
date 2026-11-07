import { BadRequestException, Injectable } from '@nestjs/common';
import {
  Cart,
  CartItem,
  DiscountRequest,
  DiscountResult,
} from './interfaces/discount.interface.js';
import {
  byApplyOrder,
  calculateDiscount,
  CAMPAIGN_GROUP,
} from './util/discount.util.js';
import { type Satang, toBaht, toSatang } from './util/money.util.js';

@Injectable()
export class AppService {
  async getHello(): Promise<string> {
    return 'Hello World!';
  }

  async calculate({
    items,
    campaigns,
  }: DiscountRequest): Promise<DiscountResult> {
    const groups = campaigns.map((campaign) => CAMPAIGN_GROUP[campaign.type]);
    const repeated = groups.find(
      (group, index) => groups.indexOf(group) !== index,
    );
    if (repeated) {
      throw new BadRequestException(
        `Only one ${repeated} campaign can be applied to an order`,
      );
    }

    const lineTotal = (item: CartItem): Satang =>
      toSatang(item.price) * item.quantity;
    const sum = (lines: CartItem[]): Satang =>
      lines.reduce((total, line) => total + lineTotal(line), 0);

    const subtotal = sum(items);
    const cart: Cart = {
      subtotal,
      subtotalByCategory: (category) =>
        sum(items.filter((item) => item.category === category)),
    };

    let current = subtotal;
    const applied = campaigns.toSorted(byApplyOrder).map((campaign) => {
      const discount = Math.min(
        calculateDiscount(campaign, current, cart),
        current,
      );
      current -= discount;

      return {
        campaign,
        group: CAMPAIGN_GROUP[campaign.type],
        discount: toBaht(discount),
        priceAfter: toBaht(current),
      };
    });

    return {
      subtotal: toBaht(subtotal),
      applied,
      totalDiscount: toBaht(subtotal - current),
      finalPrice: toBaht(current),
    };
  }
}
