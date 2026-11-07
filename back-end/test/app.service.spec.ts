import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppService } from '../src/app.service.js';
import type {
  Campaign,
  CartItem,
  Category,
} from '../src/interfaces/discount.interface.js';

const item = (
  name: string,
  category: Category,
  price: number,
  quantity = 1,
): CartItem => ({ name, category, price, quantity });

const tShirt = item('T-Shirt', 'Clothing', 350);
const hat = item('Hat', 'Accessories', 250);
const belt = item('Belt', 'Accessories', 230);

describe('AppService', () => {
  let service: AppService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppService],
    }).compile();

    service = module.get<AppService>(AppService);
  });

  const finalPrice = async (items: CartItem[], campaigns: Campaign[]) =>
    (await service.calculate({ items, campaigns })).finalPrice;

  describe('without campaigns', () => {
    it('returns the subtotal, multiplying by quantity', async () => {
      const result = await service.calculate({
        items: [tShirt, item('Hat', 'Accessories', 250, 2)],
        campaigns: [],
      });

      expect(result).toEqual({
        subtotal: 850,
        applied: [],
        totalDiscount: 0,
        finalPrice: 850,
      });
    });

    it('adds decimal prices without floating point drift', async () => {
      const result = await service.calculate({
        items: [item('A', 'Clothing', 0.1, 3), item('B', 'Clothing', 0.2)],
        campaigns: [],
      });

      expect(result.subtotal).toBe(0.5);
    });
  });

  describe('coupon', () => {
    it('fixedAmount takes a fixed THB amount off', async () => {
      await expect(
        finalPrice([tShirt, hat], [{ type: 'fixedAmount', amount: 50 }]),
      ).resolves.toBe(550);
    });

    it('fixedAmount never takes the price below zero', async () => {
      const result = await service.calculate({
        items: [tShirt, hat],
        campaigns: [{ type: 'fixedAmount', amount: 1000 }],
      });

      expect(result.totalDiscount).toBe(600);
      expect(result.finalPrice).toBe(0);
    });

    it('percentage takes a percentage of the total off', async () => {
      await expect(
        finalPrice([tShirt, hat], [{ type: 'percentage', percentage: 10 }]),
      ).resolves.toBe(540);
    });

    it('percentage of 100 makes the order free', async () => {
      await expect(
        finalPrice([tShirt, hat], [{ type: 'percentage', percentage: 100 }]),
      ).resolves.toBe(0);
    });
  });

  describe('on top', () => {
    it('categoryPercentage discounts only items in that category', async () => {
      const items = [
        item('T-Shirt', 'Clothing', 350),
        item('Hoodie', 'Clothing', 700),
        item('Watch', 'Accessories', 850),
        item('Bag', 'Accessories', 640),
      ];

      await expect(
        finalPrice(items, [
          { type: 'categoryPercentage', category: 'Clothing', percentage: 15 },
        ]),
      ).resolves.toBe(2382.5);
    });

    it('categoryPercentage gives nothing when no item is in the category', async () => {
      await expect(
        finalPrice(
          [tShirt, hat],
          [
            {
              type: 'categoryPercentage',
              category: 'Electronics',
              percentage: 50,
            },
          ],
        ),
      ).resolves.toBe(600);
    });

    it('categoryPercentage handles a free cart', async () => {
      await expect(
        finalPrice(
          [item('Sticker', 'Accessories', 0)],
          [
            {
              type: 'categoryPercentage',
              category: 'Accessories',
              percentage: 50,
            },
          ],
        ),
      ).resolves.toBe(0);
    });

    it('points takes 1 THB off per point', async () => {
      await expect(
        finalPrice([tShirt, hat, belt], [{ type: 'points', points: 68 }]),
      ).resolves.toBe(762);
    });

    it('points are capped at 20% of the price, in whole THB', async () => {
      // 20% of 830 = 166
      await expect(
        finalPrice([tShirt, hat, belt], [{ type: 'points', points: 1000 }]),
      ).resolves.toBe(664);
    });
  });

  describe('seasonal', () => {
    it('takes Y THB off for every X THB', async () => {
      // 830 contains 300 twice, so 2 x 40 = 80 off
      await expect(
        finalPrice(
          [tShirt, hat, belt],
          [{ type: 'seasonal', every: 300, discount: 40 }],
        ),
      ).resolves.toBe(750);
    });

    it('gives nothing when the price is below X', async () => {
      await expect(
        finalPrice([hat], [{ type: 'seasonal', every: 300, discount: 40 }]),
      ).resolves.toBe(250);
    });
  });

  describe('combining campaigns', () => {
    it('applies coupon, then on top, then seasonal, whatever the input order', async () => {
      const campaigns: Campaign[] = [
        { type: 'seasonal', every: 300, discount: 40 },
        { type: 'points', points: 68 },
        { type: 'percentage', percentage: 10 },
      ];

      const result = await service.calculate({
        items: [tShirt, item('Hat', 'Accessories', 250, 2)],
        campaigns,
      });

      // 850 -10% = 765, -68 points = 697, -2 x 40 = 617
      expect(result.applied).toEqual([
        {
          campaign: { type: 'percentage', percentage: 10 },
          group: 'coupon',
          discount: 85,
          priceAfter: 765,
        },
        {
          campaign: { type: 'points', points: 68 },
          group: 'onTop',
          discount: 68,
          priceAfter: 697,
        },
        {
          campaign: { type: 'seasonal', every: 300, discount: 40 },
          group: 'seasonal',
          discount: 80,
          priceAfter: 617,
        },
      ]);
      expect(result.totalDiscount).toBe(233);
      expect(result.finalPrice).toBe(617);
    });

    it('does not reorder the input array', async () => {
      const campaigns: Campaign[] = [
        { type: 'seasonal', every: 300, discount: 40 },
        { type: 'fixedAmount', amount: 10 },
      ];

      await service.calculate({ items: [tShirt], campaigns });

      expect(campaigns.map((c) => c.type)).toEqual(['seasonal', 'fixedAmount']);
    });

    it('applies categoryPercentage to the category share of the discounted price', async () => {
      // 850 - 85 = 765; Clothing is 350/850 of it = 315; 15% of 315 = 47.25
      await expect(
        finalPrice(
          [tShirt, item('Hat', 'Accessories', 250, 2)],
          [
            { type: 'fixedAmount', amount: 85 },
            {
              type: 'categoryPercentage',
              category: 'Clothing',
              percentage: 15,
            },
          ],
        ),
      ).resolves.toBe(717.75);
    });

    it.each<[string, Campaign[]]>([
      [
        'coupon',
        [
          { type: 'fixedAmount', amount: 50 },
          { type: 'percentage', percentage: 10 },
        ],
      ],
      [
        'onTop',
        [
          { type: 'points', points: 10 },
          { type: 'categoryPercentage', category: 'Clothing', percentage: 10 },
        ],
      ],
      [
        'seasonal',
        [
          { type: 'seasonal', every: 300, discount: 40 },
          { type: 'seasonal', every: 100, discount: 5 },
        ],
      ],
    ])('rejects two %s campaigns', async (group, campaigns) => {
      const call = service.calculate({ items: [tShirt], campaigns });

      await expect(call).rejects.toBeInstanceOf(BadRequestException);
      await expect(call).rejects.toThrow(
        `Only one ${group} campaign can be applied to an order`,
      );
    });
  });
});
