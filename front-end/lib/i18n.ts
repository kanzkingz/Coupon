import type { Category } from "./discount-api";

export type Lang = "en" | "th";

const en = {
  title: "Discount calculator",
  intro:
    "Build a cart, choose up to one campaign from each group, and press Calculate. The price comes from the back end.",
  switchTo: "ภาษาไทย",
  categories: {
    Clothing: "Clothing",
    Accessories: "Accessories",
    Electronics: "Electronics",
  } satisfies Record<Category, string>,
  cart: {
    title: "Cart",
    add: "Add item",
    item: "Item",
    category: "Category",
    price: "Price (THB)",
    quantity: "Qty",
    namePlaceholder: "Item name",
    remove: "Remove item",
  },
  none: "None",
  coupon: {
    title: "1. Coupon",
    hint: "Applied first.",
    type: "Coupon type",
    fixedAmount: "Fixed amount (THB)",
    percentage: "Percentage (%)",
    value: "Coupon value",
  },
  onTop: {
    title: "2. On top",
    hint: "Applied next.",
    type: "On top type",
    categoryPercentage: "% off a category",
    points: "Points (1 point = 1 THB)",
    category: "On top category",
    value: "On top value",
  },
  seasonal: {
    title: "3. Seasonal",
    hint: "Applied last: Y THB off for every X THB.",
    use: "Use a seasonal campaign",
    every: "Every X THB",
    discount: "Discount Y THB",
  },
  price: {
    title: "Price",
    idle: "Press Calculate to see the price.",
    loading: "Calculating…",
    calculate: "Calculate",
    subtotal: "Subtotal",
    totalDiscount: "Total discount",
    finalPrice: "Final price",
  },
  applied: {
    fixedAmount: (amount: number) => `Coupon: ${amount} THB off`,
    percentage: (percentage: number) => `Coupon: ${percentage}% off`,
    categoryPercentage: (percentage: number, category: string) =>
      `On top: ${percentage}% off ${category}`,
    points: (points: number) => `On top: ${points} points`,
    seasonal: (discount: number, every: number) =>
      `Seasonal: ${discount} off every ${every} THB`,
  },
  errors: {
    unreachable:
      "Could not reach the back end. Is it running on http://localhost:3000?",
    offline: "Could not reach the server. Please try again.",
    generic: "Something went wrong.",
  },
};

export type Text = typeof en;

const th: Text = {
  title: "คำนวณส่วนลด",
  intro:
    "เพิ่มสินค้าลงตะกร้า เลือกแคมเปญได้กลุ่มละไม่เกินหนึ่งรายการ แล้วกดคำนวณ ราคาคำนวณโดย back end",
  switchTo: "English",
  categories: {
    Clothing: "เสื้อผ้า",
    Accessories: "เครื่องประดับ",
    Electronics: "อิเล็กทรอนิกส์",
  },
  cart: {
    title: "ตะกร้าสินค้า",
    add: "เพิ่มสินค้า",
    item: "สินค้า",
    category: "หมวดหมู่",
    price: "ราคา (บาท)",
    quantity: "จำนวน",
    namePlaceholder: "ชื่อสินค้า",
    remove: "ลบสินค้า",
  },
  none: "ไม่ใช้",
  coupon: {
    title: "1. คูปอง",
    hint: "ใช้เป็นลำดับแรก",
    type: "ประเภทคูปอง",
    fixedAmount: "ลดเป็นจำนวนเงิน (บาท)",
    percentage: "ลดเป็นเปอร์เซ็นต์ (%)",
    value: "มูลค่าคูปอง",
  },
  onTop: {
    title: "2. ส่วนลดเพิ่มเติม",
    hint: "ใช้เป็นลำดับถัดไป",
    type: "ประเภทส่วนลดเพิ่มเติม",
    categoryPercentage: "ลด % ตามหมวดหมู่",
    points: "ใช้คะแนน (1 คะแนน = 1 บาท)",
    category: "หมวดหมู่ที่ลด",
    value: "ค่าส่วนลดเพิ่มเติม",
  },
  seasonal: {
    title: "3. ตามฤดูกาล",
    hint: "ใช้เป็นลำดับสุดท้าย: ลด Y บาททุก ๆ X บาท",
    use: "ใช้แคมเปญตามฤดูกาล",
    every: "ทุก ๆ X บาท",
    discount: "ลด Y บาท",
  },
  price: {
    title: "ราคา",
    idle: "กดคำนวณเพื่อดูราคา",
    loading: "กำลังคำนวณ…",
    calculate: "คำนวณ",
    subtotal: "ราคารวม",
    totalDiscount: "ส่วนลดรวม",
    finalPrice: "ราคาสุทธิ",
  },
  applied: {
    fixedAmount: (amount) => `คูปอง: ลด ${amount} บาท`,
    percentage: (percentage) => `คูปอง: ลด ${percentage}%`,
    categoryPercentage: (percentage, category) =>
      `ส่วนลดเพิ่มเติม: ลด ${percentage}% สำหรับ${category}`,
    points: (points) => `ส่วนลดเพิ่มเติม: ใช้ ${points} คะแนน`,
    seasonal: (discount, every) =>
      `ตามฤดูกาล: ลด ${discount} บาท ทุก ๆ ${every} บาท`,
  },
  errors: {
    unreachable:
      "ไม่สามารถเชื่อมต่อ back end ได้ โปรดตรวจสอบว่าเปิดไว้ที่ http://localhost:3000",
    offline: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ โปรดลองอีกครั้ง",
    generic: "เกิดข้อผิดพลาด",
  },
};

export const TEXT: Record<Lang, Text> = { en, th };
