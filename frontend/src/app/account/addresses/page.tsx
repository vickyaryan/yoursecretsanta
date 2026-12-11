"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Trash2, Plus } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { AddressRecord } from "@/lib/api-types";
import {
  EmptyState,
  TableSkeleton,
  ConfirmDialog,
} from "@/components/dashboard/DashboardPrimitives";

const addressSchema = z.object({
  label: z.string().optional(),
  fullName: z.string().min(2, "Full name is required"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter valid 10-digit mobile number"),
  line1: z.string().min(5, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().regex(/^\d{6}$/, "Enter valid 6-digit pincode"),
  isDefault: z.boolean().optional(),
});

export default function CustomerAddressesPage() {
  const queryClient = useQueryClient();
  const addressesQuery = useQuery({
    queryKey: ["customer", "addresses"],
    queryFn: ({ signal }) => apiClient.get<AddressRecord[]>("/addresses", signal),
  });

  const form = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: { isDefault: false },
  });

  const createMutation = useMutation({
    mutationFn: (data: z.infer<typeof addressSchema>) =>
      apiClient.post("/addresses", data),
    onSuccess: () => {
      form.reset();
      void queryClient.invalidateQueries({ queryKey: ["customer", "addresses"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/addresses/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "addresses"] });
    },
  });

  const addresses = addressesQuery.data?.data || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-foreground">
          Saved Addresses
        </h1>
        <p className="text-sm text-taupe">
          Manage your shipping &amp; billing addresses for faster gifting checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={form.handleSubmit((v) => createMutation.mutate(v))}
          className="space-y-4 rounded-3xl border border-border bg-surface p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Plus className="h-4 w-4 text-burgundy" aria-hidden="true" />
            Add New Address
          </h2>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Label (Home / Office)"
              {...form.register("label")}
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Full Name"
              autoComplete="name"
              {...form.register("fullName")}
              className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
            />
          </div>

          <input
            type="tel"
            placeholder="10-digit Mobile Number"
            autoComplete="tel"
            {...form.register("phone")}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Address Line 1"
            autoComplete="address-line1"
            {...form.register("line1")}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
          />

          <input
            type="text"
            placeholder="Address Line 2 (Optional)"
            autoComplete="address-line2"
            {...form.register("line2")}
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm"
          />

          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="City"
              autoComplete="address-level2"
              {...form.register("city")}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="State"
              autoComplete="address-level1"
              {...form.register("state")}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Pincode"
              autoComplete="postal-code"
              {...form.register("pincode")}
              className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-foreground">
            <input
              type="checkbox"
              {...form.register("isDefault")}
              className="h-4 w-4 accent-burgundy"
            />
            Set as default shipping address
          </label>

          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full rounded-full bg-burgundy py-2.5 text-sm font-semibold text-background"
          >
            {createMutation.isPending ? "Saving..." : "Save Address"}
          </button>
        </form>

        <div className="space-y-4 lg:col-span-7">
          {addressesQuery.isLoading ? (
            <TableSkeleton rows={3} />
          ) : addresses.length === 0 ? (
            <EmptyState
              title="No saved addresses"
              description="Add a delivery address to speed up your next gift order."
            />
          ) : (
            addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-surface p-5"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
                    <span className="font-semibold text-foreground">
                      {addr.fullName} {addr.label ? `(${addr.label})` : ""}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-gold/25 px-2.5 py-0.5 text-[10px] font-bold uppercase text-burgundy">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-taupe">{addr.line1}</p>
                  {addr.line2 && <p className="text-taupe">{addr.line2}</p>}
                  <p className="text-taupe">
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                  <p className="text-xs text-taupe">Phone: {addr.phone}</p>
                </div>

                <ConfirmDialog
                  title="Delete Address?"
                  message="Remove this saved shipping address?"
                  confirmLabel="Delete"
                  onConfirm={() => deleteMutation.mutate(addr.id)}
                  trigger={(open) => (
                    <button
                      type="button"
                      onClick={open}
                      className="rounded-full p-2 text-taupe hover:bg-red-50 hover:text-red-700"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
