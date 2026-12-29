"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, CheckCircle2, Loader2, Mail, X } from "lucide-react";
import {
  SITE_CONFIG,
  WHAT_WE_DO_CONTENT,
  type ServiceItem,
  type VisualMode,
} from "@/data/site-content";
import {
  useAnimatedModal,
  useDialogAccessibility,
} from "@/hooks/useDialogAccessibility";

export const ALLOWED_SERVICES: readonly ServiceItem["id"][] =
  WHAT_WE_DO_CONTENT.services.map((s) => s.id);

export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long."),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[+\d\s().-]{7,25}$/.test(val),
      "Enter a valid phone number (7–25 characters) or leave blank."
    )
    .optional(),
  company: z
    .string()
    .trim()
    .max(120, "Company name must be 120 characters or fewer.")
    .optional(),
  services: z
    .array(
      z.enum(
        ALLOWED_SERVICES as [
          ServiceItem["id"],
          ...ServiceItem["id"][],
        ]
      )
    )
    .min(1, "Pick at least one service you want Bawaal on.")
    .max(8, "Select up to 8 services."),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a bit more about your idea (at least 10 characters).")
    .max(2000, "Message must be 2000 characters or fewer."),
  hpCheck: z.string().max(200).optional(), // hidden honeypot mapped to payload.website
});

export type LeadFormValues = z.infer<typeof leadSchema>;

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
  mode: VisualMode;
}

export function ContactModal({ open, onClose, mode }: ContactModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [submitState, setSubmitState] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const isBawaal = mode === "bawaal";

  const handleCloseModal = () => {
    if (submitState === "success") {
      setSubmitState("idle");
    }
    onClose();
  };

  const { rendered, visible } = useAnimatedModal(open, 160);
  useDialogAccessibility(open, handleCloseModal, modalRef, closeBtnRef);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    shouldUnregister: false,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      services: [],
      message: "",
      hpCheck: "",
    },
  });

  const selectedServices = watch("services");

  const toggleService = (serviceId: ServiceItem["id"]) => {
    const next = selectedServices.includes(serviceId)
      ? selectedServices.filter((s) => s !== serviceId)
      : [...selectedServices, serviceId];
    setValue("services", next, { shouldValidate: true });
  };

  const onSubmit = async (data: LeadFormValues) => {
    setSubmitState("submitting");
    setErrorMsg("");

    const apiBase = process.env.NEXT_PUBLIC_API_URL?.trim() ?? "";
    const endpoint = apiBase
      ? `${apiBase.replace(/\/$/, "")}/api/v1/leads`
      : "/api/v1/leads";

    try {
      let res: Response;
      try {
        res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            phone: data.phone || null,
            company: data.company || null,
            services: data.services,
            message: data.message,
            website: data.hpCheck || "",
          }),
        });
      } catch {
        throw new Error(
          "Couldn't reach the server right now. Please try again or email us directly."
        );
      }

      if (!res.ok) {
        let detail =
          res.status === 429
            ? "Too many requests, try again later."
            : `We couldn't submit your brief right now. Please try again or email ${SITE_CONFIG.email} directly.`;
        try {
          const payload = (await res.json()) as {
            detail?: string;
            error?: { message?: string };
          };
          if (typeof payload.error?.message === "string" && payload.error.message.length > 0) {
            detail = payload.error.message;
          } else if (typeof payload.detail === "string" && payload.detail.length > 0) {
            detail = payload.detail;
          }
        } catch {
          // keep friendly default message
        }
        throw new Error(detail);
      }

      setSubmitState("success");
      reset();
    } catch (err) {
      setSubmitState("error");
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : `Network error. Please email ${SITE_CONFIG.email} directly.`
      );
    }
  };

  if (!rendered) return null;

  return (
    <div
      onClick={handleCloseModal}
      className={`modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B0D]/75 p-4 backdrop-blur-sm ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`modal-panel poster-shadow flex max-h-[90dvh] w-full max-w-[720px] flex-col overflow-hidden border-2 ${
          visible ? "scale-100 opacity-100" : "scale-95 opacity-0"
        } ${
          isBawaal
            ? "border-[#FF3B1D] bg-[#0B0B0D] text-[#F4F1EA]"
            : "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
        }`}
      >
        {/* Pinned Non-Scrolling Header (Close button always visible) */}
        <div
          className={`flex shrink-0 items-start justify-between gap-4 border-b-2 px-5 py-4 sm:px-6 sm:py-5 ${
            isBawaal ? "border-[#FF3B1D]/40" : "border-[#0B0B0D]"
          }`}
        >
          <div>
            <span className="font-mono-label inline-flex items-center border-2 border-[#0B0B0D] bg-[#0B0B0D] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-widest text-[#FFD100]">
              START A CONVERSATION
            </span>
            <h3
              id="contact-modal-title"
              className="font-display mt-2.5 text-3xl uppercase leading-none tracking-wide sm:text-4xl"
            >
              LET&apos;S MAKE SOME BAWAAL.
            </h3>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={handleCloseModal}
            aria-label="Close contact form"
            className="poster-shadow-sm inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-[#0B0B0D] bg-[#FF3B1D] text-[#0B0B0D] transition-transform hover:-translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF3B1D]"
          >
            <X className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Inner Area */}
        <div
          data-lenis-prevent
          className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"
        >
          <div
            className={`border-2 p-4 sm:p-6 ${
              isBawaal
                ? "border-[#F4F1EA] bg-[#141418] text-[#F4F1EA]"
                : "border-[#0B0B0D] bg-[#F4F1EA] text-[#0B0B0D]"
            }`}
          >
            {submitState === "success" ? (
              <div className="space-y-4 py-4 text-center" role="status">
                <CheckCircle2
                  className="mx-auto h-12 w-12 text-[#FF3B1D]"
                  aria-hidden="true"
                />
                <h4 className="font-display text-3xl uppercase">
                  MESSAGE RECEIVED.
                </h4>
                <p className="mx-auto max-w-md text-sm font-medium leading-relaxed">
                  Got it! We&apos;re listening and will get back to you soon.
                  Need an immediate reply? Email us at{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="font-bold underline decoration-[#FF3B1D] decoration-2"
                  >
                    {SITE_CONFIG.email}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="font-mono-label poster-shadow-sm border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D]"
                >
                  DONE
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
              >
                {/* Hidden Honeypot (off-screen & autofill-resistant) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
                >
                  <input
                    id="lead-hp"
                    type="text"
                    tabIndex={-1}
                    aria-hidden="true"
                    autoComplete="off"
                    data-lpignore="true"
                    data-1p-ignore="true"
                    data-bwignore="true"
                    data-form-type="other"
                    {...register("hpCheck")}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-name"
                      className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
                    >
                      Name *
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "lead-name-error" : undefined}
                      {...register("name")}
                      className="min-h-[44px] w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-base text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
                    />
                    {errors.name && (
                      <p
                        id="lead-name-error"
                        role="alert"
                        className={`mt-1 text-xs font-bold ${
                          isBawaal ? "text-[#FFD100]" : "text-[#B91C1C]"
                        }`}
                      >
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-email"
                      className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
                    >
                      Email *
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@brand.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "lead-email-error" : undefined
                      }
                      {...register("email")}
                      className="min-h-[44px] w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-base text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
                    />
                    {errors.email && (
                      <p
                        id="lead-email-error"
                        role="alert"
                        className={`mt-1 text-xs font-bold ${
                          isBawaal ? "text-[#FFD100]" : "text-[#B91C1C]"
                        }`}
                      >
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98..."
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "lead-phone-error" : undefined
                      }
                      {...register("phone")}
                      className="min-h-[44px] w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-base text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
                    />
                    {errors.phone && (
                      <p
                        id="lead-phone-error"
                        role="alert"
                        className={`mt-1 text-xs font-bold ${
                          isBawaal ? "text-[#FFD100]" : "text-[#B91C1C]"
                        }`}
                      >
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-company"
                      className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
                    >
                      Company (Optional)
                    </label>
                    <input
                      id="lead-company"
                      type="text"
                      autoComplete="organization"
                      placeholder="Brand / Company"
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={
                        errors.company ? "lead-company-error" : undefined
                      }
                      {...register("company")}
                      className="min-h-[44px] w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2 text-base text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
                    />
                    {errors.company && (
                      <p
                        id="lead-company-error"
                        role="alert"
                        className={`mt-1 text-xs font-bold ${
                          isBawaal ? "text-[#FFD100]" : "text-[#B91C1C]"
                        }`}
                      >
                        {errors.company.message}
                      </p>
                    )}
                  </div>
                </div>

                <div
                  role="group"
                  aria-labelledby="lead-services-label"
                  aria-describedby={
                    errors.services ? "lead-services-error" : undefined
                  }
                >
                  <span
                    id="lead-services-label"
                    className="font-mono-label mb-2 block text-xs font-bold uppercase tracking-wider"
                  >
                    Services of Interest *
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {WHAT_WE_DO_CONTENT.services.map((srv) => {
                      const checked = selectedServices.includes(srv.id);
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => toggleService(srv.id)}
                          aria-pressed={checked}
                          className={`font-mono-label min-h-[44px] border-2 px-3 py-2 text-xs font-bold transition-colors active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3B1D] ${
                            checked
                              ? "border-[#0B0B0D] bg-[#FFD100] text-[#0B0B0D]"
                              : "border-[#0B0B0D]/35 bg-[#FFFFFF] text-[#0B0B0D] hover:border-[#0B0B0D]"
                          }`}
                        >
                          {srv.number}. {srv.title}
                        </button>
                      );
                    })}
                  </div>
                  {errors.services && (
                    <p
                      id="lead-services-error"
                      role="alert"
                      className={`mt-1.5 text-xs font-bold ${
                        isBawaal ? "text-[#FFD100]" : "text-[#B91C1C]"
                      }`}
                    >
                      {errors.services.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lead-message"
                    className="font-mono-label mb-1.5 block text-xs font-bold uppercase tracking-wider"
                  >
                    Message *
                  </label>
                  <textarea
                    id="lead-message"
                    rows={3}
                    autoComplete="off"
                    placeholder="Tell us about your brand, campaign, or what needs a little Bawaal..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? "lead-message-error" : undefined
                    }
                    {...register("message")}
                    className="w-full border-2 border-[#0B0B0D] bg-[#FFFFFF] px-3 py-2.5 text-base text-[#0B0B0D] placeholder:text-[#52525B] focus:outline-none focus:ring-2 focus:ring-[#FF3B1D]"
                  />
                  {errors.message && (
                    <p
                      id="lead-message-error"
                      role="alert"
                      className={`mt-1 text-xs font-bold ${
                        isBawaal ? "text-[#FFD100]" : "text-[#B91C1C]"
                      }`}
                    >
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {submitState === "error" && (
                  <div
                    role="alert"
                    className={`flex items-start gap-2.5 border-2 border-[#FF3B1D] p-3 text-xs font-bold ${
                      isBawaal
                        ? "bg-[#FF3B1D]/20 text-[#F4F1EA]"
                        : "bg-[#FF3B1D]/15 text-[#0B0B0D]"
                    }`}
                  >
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B1D]"
                      aria-hidden="true"
                    />
                    <div>
                      <p>{errorMsg}</p>
                      <p className="mt-1">
                        Direct fallback:{" "}
                        <a
                          href={`mailto:${SITE_CONFIG.email}`}
                          className="underline decoration-[#FF3B1D] decoration-2"
                        >
                          {SITE_CONFIG.email}
                        </a>
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitState === "submitting"}
                    className="font-mono-label poster-shadow-sm inline-flex min-h-[44px] items-center gap-2 border-2 border-[#0B0B0D] bg-[#FF3B1D] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0B0B0D] active:scale-[0.98] disabled:cursor-wait disabled:opacity-75"
                  >
                    {submitState === "submitting" && (
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {submitState === "submitting"
                        ? "SENDING YOUR BRIEF..."
                        : "SEND BRIEF →"}
                    </span>
                  </button>

                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="font-mono-label inline-flex items-center gap-1.5 text-xs font-bold underline"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{SITE_CONFIG.email}</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
