"use client";
 
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Loader2, RotateCcw } from "lucide-react";
import { useId, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { contactForm } from "@/content/contactForm";
import { cn } from "@/lib/cn";

type Status = "idle" | "sending" | "sent" | "error";
type Values = Record<"name" | "email" | "phone" | "organisation" | "subject" | "message", string>;
type Field = keyof Values;

const empty: Values = { name: "", email: "", phone: "", organisation: "", subject: "", message: "" };

/**
 * The longest value the script keeps for each field (LIMITS in
 * apps-script/Code.gs); it cuts anything longer without saying so.
 */
const MAX = { name: 120, email: 200, phone: 30, organisation: 160, subject: 200, message: 2000 } as const;
const MESSAGE_MAX = MAX.message;
/**
 * The script's own pattern (isEmail_ in apps-script/Code.gs). ? & % " < > are
 * refused because they let an address carry extras, such as a hidden BCC,
 * into the reply link in the admins' email.
 */
const EMAIL = /^[^\s@?&%"<>]+@[^\s@?&%"<>]+\.[^\s@?&%"<>]{2,}$/;

function validate(values: Values): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (values.phone && !/^[+()\d\s-]{6,20}$/.test(values.phone.trim()))
    errors.phone = "Digits, spaces and + only.";
  if (values.message.trim().length < 10) errors.message = "Tell us a little more - at least 10 characters.";
  return errors;
}

/**
 * The enquiry form. Sends to the Google Apps Script web app named in
 * `contactForm.endpoint` as a plain form post, which Apps Script reads as
 * `e.parameter` and which needs no CORS preflight.
 *
 * Errors show only once a field has been left or the form submitted, so a
 * reader is never told off for a field they have not reached yet.
 */
export function ContactForm({
  topics,
  fallbackEmail = "",
}: {
  topics: readonly string[];
  /** Offered when sending fails or can't be confirmed. Blank: not offered. */
  fallbackEmail?: string;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const [values, setValues] = useState<Values>(empty);
  const [topic, setTopic] = useState(topics[0] ?? "");
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");

  const errors = validate(values);
  const showError = (field: Field) => (touched[field] ? errors[field] : undefined);

  const set = (field: Field) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));
  const leave = (field: Field) => () => setTouched((current) => ({ ...current, [field]: true }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    if (Object.keys(errors).length > 0) {
      setTouched({ name: true, email: true, phone: true, message: true });
      const first = Object.keys(errors)[0];
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    // The honeypot: hidden from people, filled in by bots. Pretend it worked.
    if ((new FormData(form).get("website") as string)?.length) {
      setStatus("sent");
      return;
    }

    if (!contactForm.endpoint) {
      setFailure("The form isn’t connected yet. Please try again soon.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    setFailure("");
    try {
      const body = new URLSearchParams({
        ...values,
        topic,
        page: window.location.href,
        submittedAt: new Date().toISOString(),
      });
      const response = await fetch(contactForm.endpoint, { method: "POST", body });
      if (!response.ok) throw new Error(String(response.status));
      // The script answers 200 with `{ ok, error }`, so a refusal (a rate
      // limit, a field it rejects) arrives as a message to show. Anything
      // else, such as an HTML error page from Google, proves nothing was
      // saved, so the visitor is never told "sent" on a guess.
      const result = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (result?.ok !== true) {
        setFailure(
          result?.ok === false
            ? (result.error ?? "Your message couldn’t be sent. Please try again.")
            : "We couldn’t confirm your message was sent. Please try again in a few minutes" +
                (fallbackEmail ? `, or email ${fallbackEmail}.` : "."),
        );
        setStatus("error");
        return;
      }
      setStatus("sent");
      setValues(empty);
      setTouched({});
    } catch {
      setFailure(
        "Your message couldn’t be sent. Please check your connection and try again" +
          (fallbackEmail ? `, or email ${fallbackEmail}.` : "."),
      );
      setStatus("error");
    }
  }

  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 16, filter: "blur(4px)" },
        animate: { opacity: 1, y: 0, filter: "blur(0px)" },
        exit: { opacity: 0, y: -12, filter: "blur(4px)" },
      };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {status === "sent" ? (
        <motion.div
          key="sent"
          {...fade}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          className="flex flex-col items-center py-10 text-center sm:py-16"
        >
          <SuccessMark reduce={Boolean(reduce)} />
          <h3 className="mt-8 font-display text-display-md text-content">Message sent.</h3>
          <p className="mt-4 max-w-md leading-relaxed text-content-muted">
            Thank you for writing. Your message has been received.
          </p>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="mt-9 inline-flex min-h-12 items-center gap-2 rounded-control border border-line-strong px-7 text-ui font-medium text-content transition-[background-color,border-color,color,transform] hover:-translate-y-0.5 hover:border-action hover:bg-action hover:text-on-action active:translate-y-0"
          >
            <RotateCcw aria-hidden="true" className="size-4" strokeWidth={1.75} />
            Send another message
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          {...fade}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={submit}
          noValidate
          aria-describedby={`${id}-note`}
          className="flex flex-col gap-7"
        >
          <fieldset>
            <legend className="text-sm font-semibold text-content">What is it about?</legend>
            <div className="mt-3.5 flex flex-wrap gap-2.5">
              {topics.map((label) => {
                const checked = topic === label;
                return (
                  <label
                    key={label}
                    className={cn(
                      "relative cursor-pointer select-none rounded-chip border px-4 py-2.5 text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-300 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus",
                      checked
                        ? "border-ink-solid bg-ink-solid text-white shadow-card dark:text-surface"
                        : "border-line-field bg-surface text-content-muted hover:border-ink hover:text-content",
                    )}
                  >
                    <input
                      type="radio"
                      name="topic"
                      value={label}
                      checked={checked}
                      onChange={() => setTopic(label)}
                      className="sr-only"
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
            <Input id={`${id}-name`} name="name" label="Full name" required autoComplete="name" maxLength={MAX.name}
              value={values.name} onChange={set("name")} onBlur={leave("name")} error={showError("name")} />
            <Input id={`${id}-email`} name="email" type="email" label="Email" required autoComplete="email" maxLength={MAX.email}
              inputMode="email" value={values.email} onChange={set("email")} onBlur={leave("email")}
              error={showError("email")} />
            <Input id={`${id}-phone`} name="phone" type="tel" label="Phone" autoComplete="tel" maxLength={MAX.phone}
              inputMode="tel" value={values.phone} onChange={set("phone")} onBlur={leave("phone")}
              error={showError("phone")} />
            <Input id={`${id}-org`} name="organisation" label="Organisation" autoComplete="organization" maxLength={MAX.organisation}
              value={values.organisation} onChange={set("organisation")} onBlur={leave("organisation")} />
          </div>

          <Input id={`${id}-subject`} name="subject" label="Subject" maxLength={MAX.subject} value={values.subject}
            onChange={set("subject")} onBlur={leave("subject")} error={showError("subject")} />

          <Control
            id={`${id}-message`}
            label="Message"
            required
            error={showError("message")}
            aside={
              <span
                aria-live="polite"
                className={cn(
                  "text-xs tabular-nums",
                  values.message.length > MESSAGE_MAX * 0.9 ? "text-emphasis" : "text-content-subtle",
                )}
              >
                {values.message.length}/{MESSAGE_MAX}
              </span>
            }
          >
            {(props) => (
              <textarea
                {...props}
                name="message"
                rows={6}
                maxLength={MESSAGE_MAX}
                value={values.message}
                onChange={(e) => set("message")(e.target.value)}
                onBlur={leave("message")}
                className={cn(props.className, "min-h-40 resize-y py-3.5 leading-relaxed")}
              />
            )}
          </Control>

          {/* Off-screen, not `display: none`, which some bots skip. */}
          <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
            <label>
              Website
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <AnimatePresence initial={false}>
            {status === "error" ? (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <span className="flex items-start gap-3 rounded-2xl border border-emphasis/30 bg-emphasis-soft px-4 py-3.5 text-sm text-emphasis">
                  <AlertCircle aria-hidden="true" className="mt-px size-4 shrink-0" strokeWidth={2} />
                  {failure}
                </span>
              </motion.p>
            ) : null}
          </AnimatePresence>

          <div className="flex flex-col-reverse gap-5 border-t border-line pt-7 sm:flex-row sm:items-center sm:justify-between">
            <p id={`${id}-note`} className="text-sm text-content-subtle">
              Fields marked <span className="text-emphasis">*</span> are required.
            </p>
            <button
              type="submit"
              disabled={status === "sending"}
              className="group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-control bg-action-inverse px-8 py-4 text-ui font-semibold text-on-action-inverse shadow-card transition-[transform,background-color,box-shadow] hover:translate-y-[var(--hover-lift)] hover:bg-action-inverse-hover hover:shadow-card-hover active:translate-y-0 active:shadow-card disabled:pointer-events-none disabled:opacity-80"
            >
              {status === "sending" ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" strokeWidth={2} />
                  Sending…
                </>
              ) : (
                <>
                  Send message
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={2}
                  />
                </>
              )}
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

const fieldClass =
  "block w-full rounded-2xl border bg-surface px-4 text-base text-content placeholder:text-content-subtle shadow-[inset_0_1px_2px_rgb(0_0_0/0.04)] outline-none transition-[border-color,box-shadow,background-color] duration-200 hover:border-ink focus:border-ink focus:bg-surface-raised focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--ink)_14%,transparent)]";

type ControlProps = {
  id: string;
  className: string;
  required?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

function Control({
  id,
  label,
  required,
  error,
  aside,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  aside?: ReactNode;
  children: (props: ControlProps) => ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-semibold text-content">
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-emphasis">*</span>
          ) : (
            <span className="ml-1.5 font-normal text-content-subtle">(optional)</span>
          )}
        </label>
        {aside}
      </div>
      {children({
        id,
        required,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `${id}-error` : undefined,
        className: cn(fieldClass, error ? "border-emphasis" : "border-line-field"),
      })}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            id={`${id}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="mt-2 flex items-center gap-1.5 text-sm text-emphasis"
          >
            <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function Input({
  id,
  name,
  label,
  type = "text",
  required,
  autoComplete,
  inputMode,
  maxLength,
  value,
  onChange,
  onBlur,
  error,
}: {
  id: string;
  name: Field;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "email" | "tel" | "text";
  maxLength: number;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
}) {
  return (
    <Control id={id} label={label} required={required} error={error}>
      {(props) => (
        <input
          {...props}
          name={name}
          type={type}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={cn(props.className, "h-13")}
        />
      )}
    </Control>
  );
}

/** A gold ring that draws itself, then the tick inside it. */
function SuccessMark({ reduce }: { reduce: boolean }) {
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          animate: { pathLength: 1 },
          transition: { duration: 0.6, delay, ease: [0.65, 0, 0.35, 1] as const },
        };

  return (
    <motion.div
      initial={reduce ? false : { scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className="relative flex size-24 items-center justify-center rounded-full bg-accent-soft"
    >
      <span aria-hidden="true" className="absolute inset-0 rounded-full bg-accent-solid/25 motion-safe:animate-ping [animation-iteration-count:1]" />
      <svg viewBox="0 0 52 52" className="relative size-16 text-accent-solid" aria-hidden="true">
        <motion.circle cx="26" cy="26" r="23" fill="none" stroke="currentColor" strokeWidth="2.5" {...draw(0.1)} />
        <motion.path
          d="M15 27l7 7 15-16"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...draw(0.55)}
        />
      </svg>
    </motion.div>
  );
}
