const items = [
  { name: 'T-Shirt', category: 'Clothing', price: 350 },
  { name: 'Hat', category: 'Accessories', price: 250, quantity: 2 },
];

export const discountRequestExamples = {
  coupon: {
    summary: 'Fixed amount coupon',
    value: { items, campaigns: [{ type: 'fixedAmount', amount: 50 }] },
  },
  couponAndPoints: {
    summary: 'Percentage coupon, then points',
    value: {
      items,
      campaigns: [
        { type: 'percentage', percentage: 10 },
        { type: 'points', points: 68 },
      ],
    },
  },
  allCategories: {
    summary: 'One campaign from each category',
    value: {
      items,
      campaigns: [
        { type: 'percentage', percentage: 10 },
        { type: 'categoryPercentage', category: 'Clothing', percentage: 15 },
        { type: 'seasonal', every: 300, discount: 40 },
      ],
    },
  },
};
