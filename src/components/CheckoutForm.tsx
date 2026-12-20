"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { Loader2, Check, ChevronLeft, MapPin, Plus, Star } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { apiClient, ApiRequestError } from "@/lib/apiClient";
import OrderSuccess from "./OrderSuccess";
import AddressFormDialog from "./profile/AddressFormDialog";
import { useAddresses } from "./profile/useAddresses";
import type { CartItem, PaymentMethod } from "@/types";
import { toPersianPrice, toPersianDigits, withBase } from "@/lib/utils";

const STEPS = [
  { key: "shipping", label: "آدرس ارسال" },
  { key: "payment", label: "روش پرداخت" },
  { key: "review", label: "بررسی نهایی" },
];

// The static catalog uses slugs. Orders require the API's database IDs.
async function getOrderItem(item: CartItem) {
  const product = await apiClient.get<{
    id: string;
    price: number;
    stock: number;
  }>(`/products/slug/${encodeURIComponent(item.id)}`);
  if (product.stock < item.quantity) {
    throw new Error(`موجودی «${item.name}» کافی نیست.`);
  }
  return { ...item, productId: product.id, price: product.price };
}

export default function CheckoutForm() {
  const { items, removePurchased } = useCart();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    addresses,
    loading: addrLoading,
    error: addrError,
    reload,
  } = useAddresses();
  const [selectedAddrId, setSelectedAddrId] = useState<string | null>(null);
  const [addrDialogOpen, setAddrDialogOpen] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("ONLINE");
  const [review, setReview] = useState<{
    cart: CartItem[];
    lines: (CartItem & { productId: string })[];
  } | null>(null);
  const reviewCurrent = review?.cart === items;
  const lines = reviewCurrent ? review.lines : items;
  const total = lines.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const selectedAddr =
    addresses.find((a) => a.id === selectedAddrId) ??
    addresses.find((a) => a.isDefault) ??
    addresses[0];

  const handleReview = async () => {
    setSubmitError(null);
    setLoading(true);
    try {
      const lines = await Promise.all(items.map(getOrderItem));
      setReview({ cart: items, lines });
      setStep(2);
    } catch (err) {
      setSubmitError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : "بررسی سبد خرید انجام نشد. دوباره تلاش کنید.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOrder = async () => {
    if (!selectedAddr || !reviewCurrent || loading) return;
    setSubmitError(null);
    setLoading(true);
    try {
      const res = await apiClient.post<{ orderNumber: string }>("/orders", {
        items: review.lines.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
        addressId: selectedAddr.id,
        paymentMethod,
      });
      if (!res.orderNumber) throw new Error("Missing order number");
      setOrderNumber(res.orderNumber);
      removePurchased(review.cart);
    } catch (err) {
      setSubmitError(
        err instanceof ApiRequestError ? err.message : "ثبت سفارش انجام نشد.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (orderNumber) {
    return <OrderSuccess orderNumber={orderNumber} />;
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-16 text-fg-secondary">
        <p className="text-lg mb-2">سبد خرید شما خالی است</p>
        <Link
          href="/products"
          className="text-accent-text hover:underline text-sm"
        >
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Stepper */}
      <div className="flex items-center justify-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center gap-2">
            <button
              type="button"
              disabled={loading || i >= step}
              onClick={() => {
                setSubmitError(null);
                setStep(i);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                i === step
                  ? "bg-accent text-white"
                  : i < step
                    ? "bg-accent-soft text-accent-text cursor-pointer"
                    : "bg-chip-bg text-fg-muted cursor-default"
              }`}
            >
              {i < step ? (
                <Check size={14} />
              ) : (
                <span className="tabular">{toPersianDigits(i + 1)}</span>
              )}
              <span className="hidden sm:inline">{s.label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <ChevronLeft size={14} className="text-fg-muted" />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Address picker */}
      {step === 0 && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-fg-primary">آدرس ارسال</h2>
            <button
              type="button"
              onClick={() => setAddrDialogOpen(true)}
              className="flex items-center gap-1.5 text-sm font-semibold text-accent-text hover:opacity-80"
            >
              <Plus size={15} />
              آدرس جدید
            </button>
          </div>

          {addrLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-fg-muted" />
            </div>
          ) : addrError ? (
            <div
              role="alert"
              className="text-sm text-danger bg-danger-soft border border-danger/30 rounded-lg px-3 py-2"
            >
              {addrError}
              <button type="button" className="mr-3 underline" onClick={reload}>
                تلاش دوباره
              </button>
            </div>
          ) : addresses.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-line rounded-xl">
              <MapPin
                size={28}
                className="mx-auto mb-3 text-fg-muted opacity-70"
              />
              <p className="text-sm text-fg-secondary mb-3">
                هنوز آدرسی ثبت نکرده‌اید.
              </p>
              <button
                type="button"
                onClick={() => setAddrDialogOpen(true)}
                className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                <Plus size={15} />
                افزودن آدرس
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {addresses.map((a) => {
                const active = a.id === selectedAddr?.id;
                return (
                  <label
                    key={a.id}
                    className={`block p-4 rounded-xl border cursor-pointer transition-colors ${
                      active
                        ? "border-accent bg-accent-soft"
                        : "border-line hover:border-line-hover"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="address"
                        value={a.id}
                        checked={active}
                        onChange={() => setSelectedAddrId(a.id)}
                        className="accent-accent mt-1"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-fg-primary text-sm">
                            {a.fullName}
                          </span>
                          {a.isDefault && (
                            <span className="flex items-center gap-1 text-[11px] font-semibold text-accent-text bg-accent-soft px-2 py-0.5 rounded-full border border-accent/30">
                              <Star size={10} />
                              پیش‌فرض
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-fg-secondary leading-5">
                          {a.province}، {a.city}، {a.address}
                        </p>
                        <p className="text-xs text-fg-muted mt-1">
                          کد پستی: {a.postalCode} • {a.phone}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {!addrLoading && !addrError && addresses.length > 0 && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={!selectedAddr}
                className="btn-primary px-8 py-3 rounded-xl font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                ادامه
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Payment */}
      {step === 1 && (
        <div className="space-y-5 animate-fade-in">
          <h2 className="text-xl font-bold text-fg-primary">روش پرداخت</h2>
          <div className="space-y-3">
            {[
              {
                value: "ONLINE" as const,
                label: "پرداخت آنلاین",
                desc: "پرداخت از طریق درگاه بانکی",
              },
              {
                value: "CASH_ON_DELIVERY" as const,
                label: "پرداخت در محل",
                desc: "پرداخت هنگام تحویل سفارش",
              },
            ].map((opt) => (
              <label
                key={opt.value}
                className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === opt.value
                    ? "border-accent bg-accent-soft"
                    : "border-line hover:border-line-hover"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={opt.value}
                  checked={paymentMethod === opt.value}
                  onChange={() => setPaymentMethod(opt.value)}
                  className="accent-accent"
                />
                <div>
                  <span className="font-medium text-fg-primary text-sm">
                    {opt.label}
                  </span>
                  <p className="text-xs text-fg-muted">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>
          {submitError && (
            <p role="alert" className="text-sm text-danger">
              {submitError}
            </p>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setSubmitError(null);
                setStep(0);
              }}
              className="px-6 py-3 rounded-xl font-medium text-sm border border-line text-fg-secondary hover:bg-bg-card-hover transition-colors"
            >
              بازگشت
            </button>
            <button
              type="button"
              onClick={handleReview}
              disabled={loading}
              className="btn-primary px-8 py-3 rounded-xl font-semibold text-sm"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                "ادامه"
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 2 && selectedAddr && (
        <div className="space-y-6 animate-fade-in">
          <h2 className="text-xl font-bold text-fg-primary">بررسی نهایی</h2>

          {/* Items summary */}
          <div className="bg-bg-card border border-line rounded-xl divide-y divide-line">
            {lines.map((item) => (
              <div key={item.id} className="flex items-center gap-3 p-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-bg-elevated shrink-0">
                  <Image
                    src={withBase(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    width={48}
                    height={48}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-fg-primary truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-fg-muted tabular">
                    {toPersianDigits(item.quantity)} عدد ×{" "}
                    {toPersianPrice(item.price)} تومان
                  </p>
                </div>
                <span className="text-sm font-semibold text-fg-primary tabular whitespace-nowrap">
                  {toPersianPrice(item.price * item.quantity)} تومان
                </span>
              </div>
            ))}
          </div>

          {/* Shipping info */}
          <div className="bg-bg-card border border-line rounded-xl p-4 space-y-2 text-sm">
            <h3 className="font-semibold text-fg-primary">اطلاعات ارسال</h3>
            <p className="text-fg-secondary">
              {selectedAddr.fullName} — {selectedAddr.phone}
            </p>
            <p className="text-fg-secondary">
              {selectedAddr.province}، {selectedAddr.city}،{" "}
              {selectedAddr.address}
            </p>
            <p className="text-fg-muted">کد پستی: {selectedAddr.postalCode}</p>
          </div>

          {/* Payment */}
          <div className="bg-bg-card border border-line rounded-xl p-4 text-sm">
            <h3 className="font-semibold text-fg-primary mb-1">روش پرداخت</h3>
            <p className="text-fg-secondary">
              {paymentMethod === "ONLINE" ? "پرداخت آنلاین" : "پرداخت در محل"}
            </p>
          </div>

          {!reviewCurrent && (
            <p role="alert" className="text-sm text-danger">
              سبد خرید تغییر کرده است. برای بررسی دوباره به مرحله قبل برگردید.
            </p>
          )}
          <div className="flex items-center justify-between bg-accent-soft rounded-xl p-4">
            <span className="font-bold text-fg-primary">مبلغ قابل پرداخت</span>
            <span className="text-xl font-bold text-accent-text tabular">
              {toPersianPrice(total)} تومان
            </span>
          </div>

          {submitError && (
            <div
              role="alert"
              className="text-sm text-danger bg-danger-soft border border-danger/30 rounded-lg px-3 py-2"
            >
              {submitError}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmitError(null);
                setStep(1);
              }}
              disabled={loading}
              className="px-6 py-3 rounded-xl font-medium text-sm border border-line text-fg-secondary hover:bg-bg-card-hover transition-colors disabled:opacity-50"
            >
              بازگشت
            </button>
            <button
              type="button"
              onClick={handleSubmitOrder}
              disabled={loading || !reviewCurrent}
              className="btn-primary flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-semibold text-sm disabled:opacity-60"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              ثبت سفارش
            </button>
          </div>
        </div>
      )}

      {addrDialogOpen && (
        <AddressFormDialog
          onClose={() => setAddrDialogOpen(false)}
          onSaved={(address) => {
            setAddrDialogOpen(false);
            setSelectedAddrId(address.id);
            reload();
          }}
        />
      )}
    </div>
  );
}
