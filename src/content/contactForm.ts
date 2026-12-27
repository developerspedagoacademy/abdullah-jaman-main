import contactData from "@/lib/data/contact.json";

/**
 * Where the contact form posts, and its topics. Kept apart from ./contact.ts
 * because the form is a client component: this file must stay free of the
 * validation library, or it would be sent to every visitor's browser.
 * (The channel list is checked in ./contact.ts, which the form does not import.)
 *
 * The endpoint is the deployed Google Apps Script web app URL
 * (https://script.google.com/macros/s/…/exec). Set it in the environment as
 * NEXT_PUBLIC_CONTACT_FORM_URL to override the deployed one below.
 */
export const contactForm = {
  endpoint:
    process.env.NEXT_PUBLIC_CONTACT_FORM_URL ||
    "https://script.google.com/macros/s/AKfycbzparJ3rnMCtwN4RjYkZTeVA7tCk0HPZhRMQ_3gJ0iQVyr0EBbsEq5qEcb_M1t-NL140g/exec",
  topics: [...contactData.channels.map((channel) => channel.label), "Something else"],
} as const;
