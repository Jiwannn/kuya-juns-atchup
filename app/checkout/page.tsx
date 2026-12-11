
"use client";

import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Landmark, Wallet } from "lucide-react";

export default function CheckoutPage() {
  const {
    items,
    totalPrice,
    clearCart,
    isReady,
  } = useCart();

  const { data: session } = useSession();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [orderError, setOrderError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [paymentSettings, setPaymentSettings] = useState({
    gcash_number: "0938 585 9744",
    gcash_name: "Febie M.",
    bank_name: "BDO",
    bank_account_name: "Kuya Jun's Atchup Sabaw",
    bank_account_number: "1234-5678-9012",
    cod_available: true,
  });

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    deliveryDate: "",
    deliveryTime: "",
    specialInstructions: "",
  });

  // Load payment settings.
  useEffect(() => {
    let active = true;

    const loadPaymentSettings = async () => {
      try {
        const res = await fetch(
          "/api/admin/payment-settings",
          { cache: "no-store" }
        );

        if (!res.ok) return;

        const data = await res.json();

        if (!active || !data) return;

        setPaymentSettings((previous) => ({
          ...previous,
          ...data,
          cod_available: data.cod_available !== false,
        }));
      } catch {
        // Keep the existing settings on a temporary error.
      }
    };

    loadPaymentSettings();

    const timer = setInterval(() => {
      if (!document.hidden) {
        loadPaymentSettings();
      }
    }, 5000);

    const onVisible = () => {
      if (!document.hidden) {
        loadPaymentSettings();
      }
    };

    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, []);

  useEffect(() => {
    if (!paymentSettings.cod_available && paymentMethod === "cash") {
      setPaymentMethod("");

      if (step === 3) {
        setStep(2);
      }
    }
  }, [paymentSettings.cod_available, paymentMethod, step]);

  // Fill customer details from the logged-in session.
  useEffect(() => {
    if (!session?.user) return;

    setFormData((previous) => ({
      ...previous,
      fullName: previous.fullName || session.user?.name || "",
      email: previous.email || session.user?.email || "",
    }));
  }, [session?.user?.name, session?.user?.email]);

  // Wait for cart hydration before redirecting.
  useEffect(() => {
    if (!isReady) return;

    if (items.length === 0) {
      router.replace("/menu");
    }
  }, [isReady, items.length, router]);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;

    if (!isReady || items.length === 0) {
      setOrderError("Your cart is empty.");
      return;
    }

    if (!paymentMethod) {
      setOrderError("Please select a payment method.");
      return;
    }

    if (
      paymentMethod === "cash" &&
      !paymentSettings.cod_available
    ) {
      setOrderError("Cash on Delivery is currently unavailable.");
      return;
    }

    setIsSubmitting(true);
    setOrderError("");

    try {
      const orderData = {
        ...formData,
        items,
        totalAmount: totalPrice,
        paymentMethod,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        setOrderError(
          data.error || "Could not place order."
        );
        return;
      }

      clearCart();
      router.push("/order-success");
    } catch (error) {
      console.error("Error placing order:", error);
      setOrderError(
        "Something went wrong while placing your order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Do not show checkout until the cart is loaded.
  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-[#2d1810] mb-8">
          Checkout
        </h1>

        <div className="flex justify-between mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex-1 text-center">
              <div
                className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center ${
                  step >= s
                    ? "bg-[#2d1810] text-white"
                    : "bg-stone-200 text-stone-600"
                }`}
              >
                {s}
              </div>

              <p className="text-sm mt-2">
                {s === 1
                  ? "Details"
                  : s === 2
                  ? "Payment"
                  : "Confirm"}
              </p>
            </div>
          ))}
        </div>

        {step === 1 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep(2);
            }}
            className="card p-6"
          >
            <h2 className="text-xl font-semibold mb-4">
              Delivery Information
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Delivery Date
                </label>
                <input
                  type="date"
                  name="deliveryDate"
                  value={formData.deliveryDate}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Delivery Time
                </label>
                <input
                  type="time"
                  name="deliveryTime"
                  value={formData.deliveryTime}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-stone-700 mb-1">
                  Special Instructions
                </label>
                <textarea
                  name="specialInstructions"
                  value={formData.specialInstructions}
                  onChange={handleInputChange}
                  rows={3}
                  className="input-field"
                />
              </div>
            </div>

            <button type="submit" className="mt-6 btn-primary">
              Continue to Payment
            </button>
          </form>
        )}

        {step === 2 && (
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">
              Payment Method
            </h2>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <button
                type="button"
                onClick={() => setPaymentMethod("gcash")}
                className={`p-4 border rounded-lg text-center hover:bg-[#f5e6d3] ${
                  paymentMethod === "gcash"
                    ? "border-[#c17817] bg-[#f5e6d3]"
                    : "border-stone-200"
                }`}
              >
                <Wallet className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <span className="font-medium">GCash</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("bank")}
                className={`p-4 border rounded-lg text-center hover:bg-[#f5e6d3] ${
                  paymentMethod === "bank"
                    ? "border-[#c17817] bg-[#f5e6d3]"
                    : "border-stone-200"
                }`}
              >
                <Landmark className="w-8 h-8 mx-auto mb-2 text-emerald-600" />
                <span className="font-medium">Bank Transfer</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (paymentSettings.cod_available) {
                    setPaymentMethod("cash");
                  }
                }}
                disabled={!paymentSettings.cod_available}
                className={`p-4 border rounded-lg text-center transition ${
                  !paymentSettings.cod_available
                    ? "border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed opacity-60"
                    : paymentMethod === "cash"
                    ? "border-[#c17817] bg-[#f5e6d3]"
                    : "border-stone-200 hover:bg-[#f5e6d3]"
                }`}
              >
                <CreditCard
                  className={`w-8 h-8 mx-auto mb-2 ${
                    paymentSettings.cod_available
                      ? "text-[#c17817]"
                      : "text-stone-400"
                  }`}
                />

                <span className="font-medium block">
                  Cash on Delivery
                </span>

                {!paymentSettings.cod_available && (
                  <span className="text-xs text-stone-400 mt-1 block">
                    Currently unavailable
                  </span>
                )}
              </button>
            </div>

            {paymentMethod === "bank" && (
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <h3 className="font-semibold mb-2">
                  Bank Transfer Details:
                </h3>
                <p>Bank: {paymentSettings.bank_name}</p>
                <p>
                  Account Name: {paymentSettings.bank_account_name}
                </p>
                <p>
                  Account Number: {paymentSettings.bank_account_number}
                </p>
              </div>
            )}

            {paymentMethod === "gcash" && (
              <div className="bg-blue-50 p-4 rounded-lg mb-4">
                <h3 className="font-semibold mb-2">
                  GCash Details:
                </h3>
                <p>GCash Number: {paymentSettings.gcash_number}</p>
                <p>Account Name: {paymentSettings.gcash_name}</p>
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-6 py-2 border border-[#c17817] text-[#c17817] rounded-lg hover:bg-[#f5e6d3]"
              >
                Back
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                disabled={!paymentMethod}
                className={`px-6 py-2 rounded-lg ${
                  paymentMethod
                    ? "btn-primary"
                    : "bg-stone-300 text-stone-500 cursor-not-allowed"
                }`}
              >
                Continue to Review
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="card p-6">
            <h2 className="text-xl font-semibold mb-4">
              Review Your Order
            </h2>

            <div className="mb-6">
              <h3 className="font-medium mb-2">
                Order Summary
              </h3>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between text-sm mb-1"
                >
                  <span>
                    {item.name} x {item.quantity}
                  </span>
                  <span>
                    ₱{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}

              <div className="border-t mt-2 pt-2 font-bold flex justify-between">
                <span>Total:</span>
                <span className="text-[#c17817]">
                  ₱{totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-medium mb-2">
                Delivery Details
              </h3>
              <p className="text-sm">{formData.fullName}</p>
              <p className="text-sm">{formData.address}</p>
              <p className="text-sm">
                {formData.deliveryDate} at {formData.deliveryTime}
              </p>
            </div>

            <div className="mb-6">
              <h3 className="font-medium mb-2">
                Payment Method
              </h3>
              <p className="text-sm capitalize">
                {paymentMethod}
              </p>
            </div>

            {orderError && (
              <p className="text-red-600 text-sm mb-3">
                {orderError}
              </p>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={isSubmitting}
                className="px-6 py-2 border border-[#c17817] text-[#c17817] rounded-lg hover:bg-[#f5e6d3]"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={isSubmitting}
                className="btn-primary disabled:opacity-60"
              >
                {isSubmitting ? "Placing Order..." : "Place Order"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
