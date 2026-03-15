import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface OffersModalProps {
  onClose: () => void;
}

interface Offer {
  id: number;
  image: string;
  title: string;
  description: string;
  price: string;
  amount: string;
  videos: string;
  highlight?: boolean;
  badge?: string;
}

const ADMIN_UPI = "s79576@ptyes";
const WHATSAPP_NUMBER = "919817056622";

const OFFERS: Offer[] = [
  {
    id: 1,
    image: "/assets/generated/offer-starter.dim_600x400.jpg",
    title: "Starter Pack",
    description: "Perfect to get started with curated video content",
    videos: "10 Videos",
    price: "\u20b9100",
    amount: "100",
  },
  {
    id: 2,
    image: "/assets/generated/offer-standard.dim_600x400.jpg",
    title: "Standard Pack",
    description: "Great value for regular learners and creators",
    videos: "50 Videos",
    price: "\u20b9200",
    amount: "200",
  },
  {
    id: 3,
    image: "/assets/generated/offer-premium.dim_600x400.jpg",
    title: "Premium Pack",
    description: "Extensive collection for power users and enthusiasts",
    videos: "200 Videos",
    price: "\u20b9250",
    amount: "250",
  },
  {
    id: 4,
    image: "/assets/generated/offer-ultimate.dim_600x400.jpg",
    title: "\ud83d\udd25 SPECIAL OFFER",
    description: "Unbeatable mega bundle \u2014 everything you'll ever need",
    videos: "1000+ Video Bundle",
    price: "\u20b9699",
    amount: "699",
    highlight: true,
    badge: "BEST VALUE",
  },
];

type CardStep = "closed" | "form" | "payment" | "done";

interface FormState {
  name: string;
  gmail: string;
  mobile: string;
  step: CardStep;
}

const PAYMENT_OPTIONS = [
  {
    id: "googlepay",
    label: "Google Pay",
    color: "#4285F4",
    scheme: (upi: string, amount: string, name: string) =>
      `tez://upi/pay?pa=${upi}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`,
    fallback: (upi: string, amount: string, name: string) =>
      `upi://pay?pa=${upi}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`,
    logo: (
      <svg
        viewBox="0 0 48 48"
        width="32"
        height="32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Google Pay"
      >
        <rect width="48" height="48" rx="10" fill="white" />
        <text x="4" y="32" fontSize="14" fontWeight="bold" fill="#4285F4">
          G
        </text>
        <text x="14" y="32" fontSize="14" fontWeight="bold" fill="#EA4335">
          P
        </text>
        <text x="24" y="32" fontSize="14" fontWeight="bold" fill="#FBBC05">
          a
        </text>
        <text x="33" y="32" fontSize="14" fontWeight="bold" fill="#34A853">
          y
        </text>
      </svg>
    ),
  },
  {
    id: "phonepe",
    label: "PhonePe",
    color: "#5f259f",
    scheme: (upi: string, amount: string, name: string) =>
      `phonepe://pay?pa=${upi}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`,
    fallback: (upi: string, amount: string, name: string) =>
      `upi://pay?pa=${upi}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`,
    logo: (
      <svg
        viewBox="0 0 48 48"
        width="32"
        height="32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="PhonePe"
      >
        <rect width="48" height="48" rx="10" fill="#5f259f" />
        <text x="7" y="34" fontSize="20" fontWeight="bold" fill="white">
          Pe
        </text>
      </svg>
    ),
  },
  {
    id: "paytm",
    label: "Paytm",
    color: "#00BAF2",
    scheme: (upi: string, amount: string, name: string) =>
      `paytmmp://pay?pa=${upi}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`,
    fallback: (upi: string, amount: string, name: string) =>
      `upi://pay?pa=${upi}&pn=${encodeURIComponent(name)}&am=${amount}&cu=INR`,
    logo: (
      <svg
        viewBox="0 0 48 48"
        width="32"
        height="32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Paytm"
      >
        <rect width="48" height="48" rx="10" fill="#00BAF2" />
        <text x="3" y="34" fontSize="14" fontWeight="bold" fill="white">
          Paytm
        </text>
      </svg>
    ),
  },
];

export function OffersModal({ onClose }: OffersModalProps) {
  const [forms, setForms] = useState<FormState[]>(
    OFFERS.map(() => ({ name: "", gmail: "", mobile: "", step: "closed" })),
  );

  const setStep = (idx: number, step: CardStep) => {
    setForms((prev) => prev.map((f, i) => (i === idx ? { ...f, step } : f)));
  };

  const updateField = (
    idx: number,
    field: "name" | "gmail" | "mobile",
    value: string,
  ) => {
    setForms((prev) =>
      prev.map((f, i) => (i === idx ? { ...f, [field]: value } : f)),
    );
  };

  const handleGetOffer = (idx: number) => {
    if (forms[idx].step === "closed") {
      setStep(idx, "form");
    } else {
      setStep(idx, "closed");
    }
  };

  const handleFormSubmit = (idx: number) => {
    const form = forms[idx];
    if (!form.name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!form.gmail.trim()) {
      toast.error("Please enter your Gmail address");
      return;
    }
    if (!form.mobile.trim()) {
      toast.error("Please enter your mobile number");
      return;
    }
    setStep(idx, "payment");
  };

  const handlePayment = (idx: number, paymentId: string, offer: Offer) => {
    const form = forms[idx];
    const option = PAYMENT_OPTIONS.find((p) => p.id === paymentId)!;
    const deepLink = option.scheme(ADMIN_UPI, offer.amount, "VideoBundle");
    const fallbackLink = option.fallback(
      ADMIN_UPI,
      offer.amount,
      "VideoBundle",
    );

    // Try deep link first, fallback to UPI generic
    const tryLink = (link: string) => {
      window.location.href = link;
    };

    // Attempt deep link; after short delay set step to done (user returns)
    tryLink(deepLink);
    setTimeout(() => {
      // If still on page after 1.5s, try fallback
      tryLink(fallbackLink);
    }, 1500);

    // Show done state so when user returns they see WhatsApp button
    setTimeout(() => {
      setStep(idx, "done");
    }, 3000);

    toast.info("Opening payment app... return here after payment!", {
      duration: 5000,
    });
    void form;
  };

  const handleWhatsApp = (idx: number, offer: Offer) => {
    const form = forms[idx];
    const msg = [
      "*New Order - Video Bundells*",
      "---",
      `*Offer:* ${offer.title}`,
      `*Pack:* ${offer.videos}`,
      `*Price:* ${offer.price}`,
      "---",
      `*Name:* ${form.name}`,
      `*Gmail:* ${form.gmail}`,
      `*Mobile:* ${form.mobile}`,
      "---",
      `Payment done via UPI (${ADMIN_UPI})`,
    ].join("\n");
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto"
      style={{ backgroundColor: "oklch(0 0 0 / 0.75)" }}
    >
      <div
        data-ocid="offers.modal"
        className="relative w-full max-w-4xl mx-auto my-6 bg-card rounded-2xl border border-border shadow-2xl"
        style={{ boxShadow: "0 0 60px oklch(0.78 0.19 62 / 0.15)" }}
      >
        <button
          type="button"
          data-ocid="offers.close_button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors"
          aria-label="Close offers"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="px-6 pt-8 pb-6 text-center border-b border-border">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
              Video Bundells{" "}
              <span className="text-gradient-amber">Special Offers</span>
            </h2>
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <p className="text-muted-foreground text-sm sm:text-base">
            Choose your perfect bundle and get started today!
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {OFFERS.map((offer, idx) => (
            <div
              key={offer.id}
              data-ocid={`offers.card.${offer.id}`}
              className={`relative flex flex-col rounded-xl overflow-hidden border transition-all ${
                offer.highlight
                  ? "border-primary shadow-amber col-span-1 sm:col-span-2"
                  : "border-border"
              } bg-background`}
            >
              {offer.badge && (
                <div className="absolute top-3 left-3 z-10">
                  <Badge className="bg-primary text-primary-foreground font-bold text-xs px-2 py-0.5 shadow-amber">
                    {offer.badge}
                  </Badge>
                </div>
              )}

              <div
                className={`relative overflow-hidden ${
                  offer.highlight
                    ? "aspect-[3/1] sm:aspect-[4/1]"
                    : "aspect-video"
                }`}
              >
                <img
                  src={offer.image}
                  alt={offer.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                {offer.highlight && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to right, oklch(0 0 0 / 0.6), oklch(0 0 0 / 0.2), oklch(0 0 0 / 0.0))",
                    }}
                  />
                )}
              </div>

              <div className="flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3
                      className={`font-display font-bold leading-tight ${
                        offer.highlight ? "text-xl sm:text-2xl" : "text-lg"
                      } ${
                        offer.highlight
                          ? "text-gradient-amber"
                          : "text-foreground"
                      }`}
                    >
                      {offer.title}
                    </h3>
                    <p className="text-muted-foreground text-sm mt-0.5">
                      {offer.description}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      className={`font-display font-bold ${
                        offer.highlight
                          ? "text-3xl text-gradient-amber"
                          : "text-2xl text-foreground"
                      }`}
                    >
                      {offer.price}
                    </p>
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        offer.highlight
                          ? "text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {offer.videos}
                    </p>
                  </div>
                </div>

                {/* Get Offer toggle button */}
                {forms[idx].step !== "done" && (
                  <button
                    type="button"
                    data-ocid={`offers.get_offer_button.${offer.id}`}
                    onClick={() => handleGetOffer(idx)}
                    className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      offer.highlight
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : "bg-accent hover:bg-accent/80 text-foreground"
                    }`}
                  >
                    {forms[idx].step !== "closed" ? (
                      <>
                        <ChevronUp className="w-4 h-4" /> Hide Details
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" /> Get This Offer
                      </>
                    )}
                  </button>
                )}

                {/* STEP 1: Form */}
                {forms[idx].step === "form" && (
                  <div className="border border-border rounded-lg p-4 space-y-3 bg-card">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      Fill your details to proceed to payment
                    </p>

                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        data-ocid={`offers.name_input.${offer.id}`}
                        type="text"
                        placeholder="Enter your name"
                        value={forms[idx].name}
                        onChange={(e) =>
                          updateField(idx, "name", e.target.value)
                        }
                        className="pl-10 bg-background border-border focus-visible:ring-primary h-10"
                      />
                    </div>

                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        data-ocid={`offers.gmail_input.${offer.id}`}
                        type="email"
                        placeholder="Enter your Gmail"
                        value={forms[idx].gmail}
                        onChange={(e) =>
                          updateField(idx, "gmail", e.target.value)
                        }
                        className="pl-10 bg-background border-border focus-visible:ring-primary h-10"
                      />
                    </div>

                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        data-ocid={`offers.mobile_input.${offer.id}`}
                        type="tel"
                        placeholder="Enter mobile number"
                        value={forms[idx].mobile}
                        onChange={(e) =>
                          updateField(idx, "mobile", e.target.value)
                        }
                        className="pl-10 bg-background border-border focus-visible:ring-primary h-10"
                      />
                    </div>

                    <Button
                      data-ocid={`offers.submit_button.${offer.id}`}
                      onClick={() => handleFormSubmit(idx)}
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-10"
                    >
                      Proceed to Payment
                    </Button>
                  </div>
                )}

                {/* STEP 2: Payment Options */}
                {forms[idx].step === "payment" && (
                  <div className="border border-border rounded-lg p-4 space-y-3 bg-card">
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      Choose payment method
                    </p>
                    <div className="rounded-md bg-muted/50 px-3 py-2 text-xs text-center text-muted-foreground">
                      UPI ID:{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {ADMIN_UPI}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {PAYMENT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          data-ocid={`offers.pay_${opt.id}_button.${offer.id}`}
                          onClick={() => handlePayment(idx, opt.id, offer)}
                          className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-accent p-3 transition-all hover:scale-105 active:scale-95"
                        >
                          {opt.logo}
                          <span className="text-xs font-semibold text-foreground">
                            {opt.label}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-center text-muted-foreground">
                      After payment, return to this page to confirm.
                    </p>
                    <button
                      type="button"
                      data-ocid={`offers.payment_done_button.${offer.id}`}
                      onClick={() => setStep(idx, "done")}
                      className="w-full py-2 rounded-lg text-sm font-semibold bg-green-600 hover:bg-green-700 text-white transition-all"
                    >
                      ✅ Payment Done — Confirm Now
                    </button>
                  </div>
                )}

                {/* STEP 3: Done — WhatsApp */}
                {forms[idx].step === "done" && (
                  <div className="border border-green-500/40 rounded-xl p-5 bg-green-950/20 flex flex-col items-center gap-3 text-center">
                    <div className="w-14 h-14 rounded-full bg-green-600 flex items-center justify-center shadow-lg">
                      {/* WhatsApp icon SVG */}
                      <svg
                        viewBox="0 0 24 24"
                        width="30"
                        height="30"
                        fill="white"
                        xmlns="http://www.w3.org/2000/svg"
                        role="img"
                        aria-label="WhatsApp"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-green-400 font-bold text-base">
                        Payment Confirmed!
                      </p>
                      <p className="text-muted-foreground text-xs mt-1">
                        Tap below to send your order details on WhatsApp
                      </p>
                    </div>
                    <button
                      type="button"
                      data-ocid={`offers.whatsapp_button.${offer.id}`}
                      onClick={() => handleWhatsApp(idx, offer)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-all hover:scale-105 active:scale-95 shadow-lg"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="white"
                        xmlns="http://www.w3.org/2000/svg"
                        role="img"
                        aria-label="WhatsApp"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      Send Details on WhatsApp
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 flex justify-center border-t border-border pt-4">
          <button
            type="button"
            data-ocid="offers.skip_button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground text-sm underline underline-offset-4 transition-colors"
          >
            Skip &amp; Browse the App
          </button>
        </div>
      </div>
    </div>
  );
}
