"use client";

import React, { useState } from "react";
import { Tag, Copy, Check } from "lucide-react";
import { apiClient, ApiError } from "@/lib/api-client";
import { formatINR } from "@/lib/format";
import { useStore } from "@/components/providers/StoreProvider";

export default function CustomerCouponsPage() {
  const { cartSubtotal, showToast } = useStore();
  const [code, setCode] = useState("SANTA10");
  const [testSubtotal, setTestSubtotal] = useState(String(cartSubtotal || 999));
  const [result, setResult] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    try {
      const res = await apiClient.post<{ code: string; discountAmount: number }>(
        "/coupons/validate",
        { code, subtotal: Number(testSubtotal) || 0 }
      );
      setResult(res.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Coupon is not eligible");
    }
  };

  const handleCopy = (val: string) => {
    void navigator.clipboard.writeText(val);
    setCopied(true);
    showToast(`Copied coupon ${val}`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Coupons &amp; Gift Offers
        </h1>
        <p className="text-sm text-taupe">
          Check eligibility of promotional codes against your gift bag subtotal.
        </p>
      </div>

      <form
        onSubmit={handleValidate}
        className="space-y-4 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cp-code" className="block text-xs font-semibold">
              Coupon Code
            </label>
            <input
              id="cp-code"
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm uppercase"
            />
          </div>
          <div>
            <label htmlFor="cp-sub" className="block text-xs font-semibold">
              Cart Subtotal (₹)
            </label>
            <input
              id="cp-sub"
              type="number"
              required
              value={testSubtotal}
              onChange={(e) => setTestSubtotal(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-full bg-burgundy px-7 py-2.5 text-sm font-semibold text-background"
        >
          Check Eligibility
        </button>

        {result && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-center gap-3">
              <Tag className="h-5 w-5 text-emerald-700" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  {result.code} is Eligible!
                </p>
                <p className="text-xs text-emerald-800">
                  Instant savings of {formatINR(result.discountAmount)} on this order.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(result.code)}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800 px-4 py-1.5 text-xs font-semibold text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-800">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
