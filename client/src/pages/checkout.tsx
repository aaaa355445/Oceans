import { useState } from "react";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  Loader2,
  Tag,
  ShieldCheck,
  Sparkles,
  Users,
  CalendarDays,
  MessageCircle,
} from "lucide-react";
import {
  insertOrderSchema,
  applyCoupon,
  MEMBERSHIP_PRICE,
  type InsertOrder,
  type Order,
} from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "@/components/ui/form";
import { SiWhatsapp } from "react-icons/si";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function PhoneNumberField({
  value,
  onChange,
  onBlur,
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur: () => void;
}) {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();
  return (
    <PhoneInput
      international
      defaultCountry="IN"
      placeholder="Enter your number"
      value={value || undefined}
      onChange={(v) => onChange(v ?? "")}
      onBlur={onBlur}
      className="oceans-phone"
      numberInputProps={{
        id: formItemId,
        "data-testid": "input-phone",
        "aria-invalid": !!error,
        "aria-describedby": error
          ? `${formDescriptionId} ${formMessageId}`
          : formDescriptionId,
      }}
    />
  );
}

const BENEFITS = [
  {
    icon: Users,
    text: "Verified access to ~400 investors across 350+ funds",
  },
  {
    icon: MessageCircle,
    text: "Private WhatsApp circle — ask anything, get real help",
  },
  {
    icon: CalendarDays,
    text: "Member-only dinners, events & founder showcases",
  },
];

export default function Checkout() {
  const { toast } = useToast();
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      firm: "",
      linkedinUrl: "",
      reason: "",
      couponCode: "",
    },
  });

  const couponInput = form.watch("couponCode") ?? "";
  const discount = appliedCode ? applyCoupon(appliedCode).discount : 0;
  const total = MEMBERSHIP_PRICE - discount;

  const handleApplyCoupon = () => {
    const result = applyCoupon(couponInput);
    if (result.valid) {
      setAppliedCode(result.normalizedCode);
      toast({
        title: "Coupon applied",
        description: `${formatINR(result.discount)} off — your total is now ${formatINR(result.amount)}.`,
      });
    } else {
      setAppliedCode(null);
      toast({
        title: "Invalid coupon",
        description: "That code isn't valid. Double-check and try again.",
        variant: "destructive",
      });
    }
  };

  const mutation = useMutation({
    mutationFn: async (values: InsertOrder) => {
      const res = await apiRequest("POST", "/api/orders", {
        ...values,
        couponCode: appliedCode ?? undefined,
      });
      return (await res.json()) as Order;
    },
    onSuccess: (order) => {
      setCompletedOrder(order);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (error: Error) => {
      toast({
        title: "Something went wrong",
        description:
          error.message || "Could not complete checkout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (values: InsertOrder) => mutation.mutate(values);

  if (completedOrder) {
    return (
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,hsl(243_75%_59%/0.10),transparent_70%)]" />
        <div className="mx-auto flex min-h-[78vh] max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#4F46E5]/12 ring-1 ring-[#4F46E5]/20">
            <Check className="h-8 w-8 text-[#4F46E5]" />
          </div>
          <h1
            className="mt-8 text-3xl font-bold tracking-tight md:text-4xl"
            data-testid="text-checkout-success"
          >
            Welcome aboard, {completedOrder.fullName.split(" ")[0]}.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Your seat is reserved and your payment of{" "}
            <span className="font-semibold text-foreground">
              {formatINR(completedOrder.amount)}
            </span>{" "}
            has been received. Our team personally reviews every applicant — we'll
            be in touch at{" "}
            <span className="font-semibold text-foreground">
              {completedOrder.email}
            </span>{" "}
            with the outcome.
          </p>
          <div className="mt-8 flex items-start gap-2.5 rounded-xl border border-border bg-card px-5 py-4 text-left text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#4F46E5]" />
            <span>
              If your application isn't selected, your payment is{" "}
              <span className="font-semibold text-foreground">
                refunded in full
              </span>
              .
            </span>
          </div>
          <Button asChild className="mt-10" data-testid="button-back-home">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_85%_0%,hsl(243_75%_59%/0.08),transparent_70%)]" />
      <div className="relative mx-auto max-w-6xl px-6 py-14 md:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          data-testid="link-back-home"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          {/* Form */}
          <div className="lg:order-1">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4F46E5]/25 bg-[#4F46E5]/8 px-3 py-1 text-xs font-medium tracking-wide text-[#4F46E5]">
              <Sparkles className="h-3.5 w-3.5" />
              ONE-TIME MEMBERSHIP · 2026 COHORT
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-5xl">
              Reserve your seat.
            </h1>
            <p className="mt-4 max-w-md text-muted-foreground">
              Oceans is invite-only and personally curated. Tell us about
              yourself — we read every single application.
            </p>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-9 space-y-5"
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your name"
                            data-testid="input-fullname"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@fund.com"
                            data-testid="input-email"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1.5">
                          <SiWhatsapp className="h-4 w-4 text-[#25D366]" />
                          WhatsApp number
                        </FormLabel>
                        <PhoneNumberField
                          value={field.value ?? ""}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="firm"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Firm / Fund</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Where do you invest from?"
                            data-testid="input-firm"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="linkedinUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>LinkedIn URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://linkedin.com/in/your-profile"
                          data-testid="input-linkedin"
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Why do you want to join?</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          placeholder="What are you hoping to get out of Oceans — and what will you bring to the room?"
                          className="resize-none"
                          data-testid="input-reason"
                          {...field}
                          value={field.value ?? ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-[#4F46E5] text-white hover:bg-[#4338CA]"
                  disabled={mutation.isPending}
                  data-testid="button-submit-order"
                >
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Reserving...
                    </>
                  ) : (
                    <>Reserve my seat · {formatINR(total)}</>
                  )}
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  By continuing you agree to our{" "}
                  <Link
                    href="/membership-terms"
                    className="underline underline-offset-2 hover:text-foreground"
                    data-testid="link-terms"
                  >
                    Terms &amp; Conditions
                  </Link>
                  .
                </p>
              </form>
            </Form>
          </div>

          {/* Order summary */}
          <div className="lg:order-2">
            <div className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-3xl bg-[#15151B] text-white shadow-xl ring-1 ring-white/10">
                <div className="bg-[radial-gradient(80%_60%_at_50%_0%,hsl(243_75%_59%/0.35),transparent_70%)] p-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Order summary</h2>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                      Only 20 seats
                    </span>
                  </div>

                  <div className="mt-6 flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium" data-testid="text-product-name">
                        Oceans One-time Membership
                      </p>
                      <p className="mt-1 text-sm text-white/50">
                        Full access · one-time payment
                      </p>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-3">
                    {BENEFITS.map(({ icon: Icon, text }) => (
                      <li key={text} className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4F46E5]/25">
                          <Icon className="h-3.5 w-3.5 text-blue-200" />
                        </span>
                        <span className="text-sm text-white/80">{text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 px-8 pb-2 text-sm">
                  <div className="flex justify-between text-white/60">
                    <span>Subtotal</span>
                    <span data-testid="text-subtotal">
                      {formatINR(MEMBERSHIP_PRICE)}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-blue-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5" />
                        Coupon ({appliedCode})
                      </span>
                      <span data-testid="text-discount">
                        −{formatINR(discount)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mx-8 mt-4 flex items-end justify-between border-t border-white/10 pt-5">
                  <span className="text-base font-semibold">Total due today</span>
                  <span
                    className="text-3xl font-bold tracking-tight"
                    data-testid="text-total"
                  >
                    {formatINR(total)}
                  </span>
                </div>

                {/* Coupon */}
                <div className="px-8 pt-6">
                  <label
                    className="text-sm font-medium text-white/80"
                    htmlFor="coupon"
                  >
                    Have a coupon?
                  </label>
                  <div className="mt-2 flex gap-2">
                    <Input
                      id="coupon"
                      placeholder="Enter code"
                      className="border-white/15 bg-white/5 uppercase text-white placeholder:text-white/40 focus-visible:ring-white/30"
                      data-testid="input-coupon"
                      {...form.register("couponCode")}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleApplyCoupon}
                      disabled={!couponInput.trim()}
                      className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      data-testid="button-apply-coupon"
                    >
                      Apply
                    </Button>
                  </div>
                  {appliedCode && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-blue-300">
                      <Check className="h-3.5 w-3.5" />
                      {appliedCode} applied
                    </p>
                  )}
                </div>

                <div className="m-8 mt-7 flex items-start gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-300" />
                  <p className="text-sm text-white/70">
                    <span className="font-semibold text-white">
                      Full refund guarantee.
                    </span>{" "}
                    We collect payment in advance to hold your seat. If your
                    application isn't selected, you're refunded in full.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
