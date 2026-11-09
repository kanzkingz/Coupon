"use client";

import { type FormEvent, useState } from "react";

import {
  ApiError,
  type Campaign,
  calculateDiscount,
  CATEGORIES,
  type Category,
  type DiscountResult,
} from "@/lib/discount-api";
import { type Lang, TEXT, type Text } from "@/lib/i18n";

interface ItemRow {
  id: number;
  name: string;
  category: Category;
  price: string;
  quantity: string;
}

type CouponType = "none" | "fixedAmount" | "percentage";
type OnTopType = "none" | "categoryPercentage" | "points";

let nextId = 0;
const newRow = (name = "", category: Category = "Clothing", price = "") => ({
  id: nextId++,
  name,
  category,
  price,
  quantity: "1",
});

/** A blank or invalid field becomes null, so the back end reports it. */
const toNumber = (value: string) =>
  value.trim() === "" || Number.isNaN(Number(value)) ? null : Number(value);

const thb = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
});

const describe = (campaign: Campaign, t: Text) => {
  switch (campaign.type) {
    case "fixedAmount":
      return t.applied.fixedAmount(campaign.amount ?? 0);
    case "percentage":
      return t.applied.percentage(campaign.percentage ?? 0);
    case "categoryPercentage":
      return t.applied.categoryPercentage(
        campaign.percentage ?? 0,
        t.categories[campaign.category],
      );
    case "points":
      return t.applied.points(campaign.points ?? 0);
    case "seasonal":
      return t.applied.seasonal(campaign.discount ?? 0, campaign.every ?? 0);
  }
};

/** The words to show for an error, in the current language. */
const errorMessages = (error: unknown, t: Text): string[] => {
  if (!(error instanceof ApiError)) return [t.errors.generic];
  if (error.kind === "invalid") return error.messages;
  return [t.errors[error.kind]];
};

const input =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none";
const card = "rounded-lg border border-slate-200 bg-white p-5";

export function DiscountCalculator() {
  const [lang, setLang] = useState<Lang>("th");
  const t = TEXT[lang];

  // Starts with the example where all three campaign groups apply.
  const [items, setItems] = useState<ItemRow[]>(() => [
    newRow("T-Shirt", "Clothing", "350"),
    newRow("Hoodie", "Clothing", "700"),
    newRow("Watch", "Electronics", "850"),
    newRow("Bag", "Accessories", "640"),
  ]);
  const [couponType, setCouponType] = useState<CouponType>("percentage");
  const [couponValue, setCouponValue] = useState("10");
  const [onTopType, setOnTopType] = useState<OnTopType>("categoryPercentage");
  const [onTopCategory, setOnTopCategory] = useState<Category>("Clothing");
  const [onTopValue, setOnTopValue] = useState("15");
  const [seasonalOn, setSeasonalOn] = useState(true);
  const [every, setEvery] = useState("300");
  const [seasonalDiscount, setSeasonalDiscount] = useState("40");

  const [result, setResult] = useState<DiscountResult | null>(null);
  // The error itself is kept, so its words follow a change of language.
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  const toggleLang = () => {
    const next = lang === "en" ? "th" : "en";
    setLang(next);
    document.documentElement.lang = next;
  };

  const updateItem = (id: number, changes: Partial<ItemRow>) =>
    setItems(
      items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
    );

  const buildCampaigns = (): Campaign[] => {
    const campaigns: Campaign[] = [];
    if (couponType === "fixedAmount") {
      campaigns.push({ type: "fixedAmount", amount: toNumber(couponValue) });
    }
    if (couponType === "percentage") {
      campaigns.push({ type: "percentage", percentage: toNumber(couponValue) });
    }
    if (onTopType === "categoryPercentage") {
      campaigns.push({
        type: "categoryPercentage",
        category: onTopCategory,
        percentage: toNumber(onTopValue),
      });
    }
    if (onTopType === "points") {
      campaigns.push({ type: "points", points: toNumber(onTopValue) });
    }
    if (seasonalOn) {
      campaigns.push({
        type: "seasonal",
        every: toNumber(every),
        discount: toNumber(seasonalDiscount),
      });
    }
    return campaigns;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      setResult(
        await calculateDiscount({
          items: items.map((item) => ({
            name: item.name,
            category: item.category,
            price: toNumber(item.price),
            quantity: toNumber(item.quantity),
          })),
          campaigns: buildCampaigns(),
        }),
      );
    } catch (caught) {
      setError(caught);
    } finally {
      setLoading(false);
    }
  };

  const errors = error ? errorMessages(error, t) : [];

  const categoryOptions = CATEGORIES.map((category) => (
    <option key={category} value={category}>
      {t.categories[category]}
    </option>
  ));

  return (
    <>
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{t.title}</h1>
          <p className="mt-1 text-sm text-slate-600">{t.intro}</p>
        </div>
        <button
          type="button"
          onClick={toggleLang}
          className="shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
        >
          <span aria-hidden className="mr-1.5 text-slate-500">
            EN/TH
          </span>
          {t.switchTo}
        </button>
      </header>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]"
      >
        <div className="space-y-5">
          <section className={card}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{t.cart.title}</h2>
              <button
                type="button"
                onClick={() => setItems([...items, newRow()])}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
              >
                {t.cart.add}
              </button>
            </div>
            <div className="mb-1 hidden grid-cols-[1fr_9rem_7rem_4.5rem_2rem] gap-2 text-xs text-slate-500 sm:grid">
              <span>{t.cart.item}</span>
              <span>{t.cart.category}</span>
              <span>{t.cart.price}</span>
              <span>{t.cart.quantity}</span>
            </div>
            <ul className="space-y-2">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_9rem_7rem_4.5rem_2rem]"
                >
                  <input
                    aria-label={t.cart.item}
                    placeholder={t.cart.namePlaceholder}
                    className={`${input} col-span-2 sm:col-span-1`}
                    value={item.name}
                    onChange={(e) =>
                      updateItem(item.id, { name: e.target.value })
                    }
                  />
                  <select
                    aria-label={t.cart.category}
                    className={`${input} col-span-2 sm:col-span-1`}
                    value={item.category}
                    onChange={(e) =>
                      updateItem(item.id, {
                        category: e.target.value as Category,
                      })
                    }
                  >
                    {categoryOptions}
                  </select>
                  <input
                    aria-label={t.cart.price}
                    type="number"
                    placeholder={t.cart.price}
                    className={input}
                    value={item.price}
                    onChange={(e) =>
                      updateItem(item.id, { price: e.target.value })
                    }
                  />
                  <input
                    aria-label={t.cart.quantity}
                    type="number"
                    className={input}
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(item.id, { quantity: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    aria-label={t.cart.remove}
                    disabled={items.length === 1}
                    onClick={() =>
                      setItems(items.filter(({ id }) => id !== item.id))
                    }
                    className="text-slate-400 hover:text-red-600 disabled:invisible"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <h2 className="font-semibold">{t.coupon.title}</h2>
            <p className="mb-3 text-sm text-slate-500">{t.coupon.hint}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <select
                aria-label={t.coupon.type}
                className={input}
                value={couponType}
                onChange={(e) => setCouponType(e.target.value as CouponType)}
              >
                <option value="none">{t.none}</option>
                <option value="fixedAmount">{t.coupon.fixedAmount}</option>
                <option value="percentage">{t.coupon.percentage}</option>
              </select>
              {couponType !== "none" && (
                <input
                  aria-label={t.coupon.value}
                  type="number"
                  className={input}
                  value={couponValue}
                  onChange={(e) => setCouponValue(e.target.value)}
                />
              )}
            </div>
          </section>

          <section className={card}>
            <h2 className="font-semibold">{t.onTop.title}</h2>
            <p className="mb-3 text-sm text-slate-500">{t.onTop.hint}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              <select
                aria-label={t.onTop.type}
                className={input}
                value={onTopType}
                onChange={(e) => setOnTopType(e.target.value as OnTopType)}
              >
                <option value="none">{t.none}</option>
                <option value="categoryPercentage">
                  {t.onTop.categoryPercentage}
                </option>
                <option value="points">{t.onTop.points}</option>
              </select>
              {onTopType === "categoryPercentage" && (
                <select
                  aria-label={t.onTop.category}
                  className={input}
                  value={onTopCategory}
                  onChange={(e) =>
                    setOnTopCategory(e.target.value as Category)
                  }
                >
                  {categoryOptions}
                </select>
              )}
              {onTopType !== "none" && (
                <input
                  aria-label={t.onTop.value}
                  type="number"
                  className={input}
                  value={onTopValue}
                  onChange={(e) => setOnTopValue(e.target.value)}
                />
              )}
            </div>
          </section>

          <section className={card}>
            <h2 className="font-semibold">{t.seasonal.title}</h2>
            <p className="mb-3 text-sm text-slate-500">{t.seasonal.hint}</p>
            <label className="mb-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={seasonalOn}
                onChange={(e) => setSeasonalOn(e.target.checked)}
              />
              {t.seasonal.use}
            </label>
            {seasonalOn && (
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  aria-label={t.seasonal.every}
                  placeholder={t.seasonal.every}
                  type="number"
                  className={input}
                  value={every}
                  onChange={(e) => setEvery(e.target.value)}
                />
                <input
                  aria-label={t.seasonal.discount}
                  placeholder={t.seasonal.discount}
                  type="number"
                  className={input}
                  value={seasonalDiscount}
                  onChange={(e) => setSeasonalDiscount(e.target.value)}
                />
              </div>
            )}
          </section>
        </div>

        <aside className={`${card} lg:sticky lg:top-6`}>
          <h2 className="mb-3 font-semibold">{t.price.title}</h2>

          <div aria-live="polite" className="mb-4 text-sm">
            {!result && errors.length === 0 && (
              <p className="text-slate-500">
                {loading ? t.price.loading : t.price.idle}
              </p>
            )}

            {result && (
              <dl className="space-y-1.5">
                <Row
                  label={t.price.subtotal}
                  value={thb.format(result.subtotal)}
                />
                {result.applied.map(({ campaign, discount }) => (
                  <Row
                    key={campaign.type}
                    label={describe(campaign, t)}
                    value={`−${thb.format(discount)}`}
                  />
                ))}
                <Row
                  label={t.price.totalDiscount}
                  value={`−${thb.format(result.totalDiscount)}`}
                />
                <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold">
                  <dt>{t.price.finalPrice}</dt>
                  <dd className="text-teal-800">
                    {thb.format(result.finalPrice)}
                  </dd>
                </div>
              </dl>
            )}

            {errors.length > 0 && (
              <ul
                role="alert"
                className="list-disc space-y-1 rounded-md border border-red-200 bg-red-50 p-3 pl-7 text-red-800"
              >
                {errors.map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-teal-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-900 disabled:opacity-60"
          >
            {t.price.calculate}
          </button>
        </aside>
      </form>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-slate-600">{label}</dt>
      <dd className="shrink-0 tabular-nums">{value}</dd>
    </div>
  );
}
