/**
 * Contact form backend for abdullahjaman.com.
 *
 * Every submission from /contact is:
 *   1. appended as a row to the "Submissions" tab of the sheet below,
 *   2. emailed to both admin addresses, with Reply-To set to the sender.
 *
 * Nothing is emailed to the person who submitted it.
 *
 * Setup: see README.md in this folder.
 */

/* ------------------------------------------------------------------------
   Configuration
------------------------------------------------------------------------ */

/*
 * The sheet and the admin addresses are not in this file. They are Script
 * properties (Project Settings > Script properties), so pasting a new
 * version of this file never changes where enquiries go:
 *
 *   SHEET_ID      the ID from the sheet's URL: docs.google.com/spreadsheets/d/<THIS PART>/edit
 *   ADMIN_EMAILS  the addresses that receive every enquiry, separated by commas
 */

/** The tab submissions are written to. Created on first run if missing. */
const SHEET_NAME = "Submissions";

/** Shown as the sender's name on the admin emails. */
const SENDER_NAME = "Abdullah Jaman";

const SITE_URL = "https://abdullahjaman.com";

/** Submissions allowed per email address per hour, to blunt spam floods. */
const RATE_LIMIT_PER_HOUR = 5;

/**
 * Google's daily limit on email recipients for the account the script runs
 * as: 100 for a free Gmail account, 1,500 for Google Workspace. Each enquiry
 * email counts once per admin.
 */
const DAILY_RECIPIENT_QUOTA = 100;

/**
 * Enquiry emails allowed per hour, whoever sends them. Worked out so that a
 * flood of posts can't use up the whole day's quota: hours x admins x this
 * stays within DAILY_RECIPIENT_QUOTA (100 / 24 / 2 admins = 2 an hour on a
 * free account). Every enquiry is still saved in the sheet; past this limit
 * only its email is held back, and the Status column says so.
 */
function emailsPerHour_(adminCount) {
  return Math.max(1, Math.floor(DAILY_RECIPIENT_QUOTA / 24 / Math.max(1, adminCount)));
}

const HEADERS = [
  "Submitted at",
  "Topic",
  "Name",
  "Email",
  "Phone",
  "Organisation",
  "Subject",
  "Message",
  "Page",
  "Status",
];

/* ------------------------------------------------------------------------
   Authorization
------------------------------------------------------------------------ */

/**
 * Run this once from the editor (select it, press Run) before deploying.
 * It touches every service the script uses, so Google asks for all the
 * permissions in one prompt, and it checks the configuration while it is
 * at it. Nothing is sent to anyone but the admins.
 */
function authorizeAll() {
  const config = getConfig_();
  config.adminEmails.forEach(function (email) {
    if (!isEmail_(email)) throw new Error("ADMIN_EMAILS has an invalid address: " + email);
    if (/@(.+\.)?example\.(com|org|net)$/.test(email)) {
      throw new Error("ADMIN_EMAILS still has a placeholder address: " + email);
    }
  });

  const sheet = getSheet_(config);
  Logger.log("Sheet OK: " + sheet.getParent().getName() + " > " + sheet.getName());

  Logger.log("Mail quota left today: " + MailApp.getRemainingDailyQuota());

  CacheService.getScriptCache().put("authorize-check", "ok", 60);
  LockService.getScriptLock().tryLock(1000);
  Logger.log("Cache, lock and properties OK");

  MailApp.sendEmail({
    to: config.adminEmails.join(","),
    subject: "Contact form connected",
    name: SENDER_NAME,
    htmlBody: layout_(
      "Contact form connected",
      "<p>The contact form script is authorized. New enquiries from " +
        link_(SITE_URL + "/contact", "the contact page") +
        " will arrive at this address.</p>"
    ),
  });
  Logger.log("Test email sent to " + config.adminEmails.join(", "));
}

/* ------------------------------------------------------------------------
   Web app
------------------------------------------------------------------------ */

/**
 * A health check: open the /exec URL in a browser to see it is live and has
 * its settings.
 */
function doGet() {
  try {
    getConfig_();
    return json_({ ok: true, service: "contact-form" });
  } catch (err) {
    return json_({ ok: false, service: "contact-form", error: String(err.message || err) });
  }
}

/** The form posts here as application/x-www-form-urlencoded. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const config = getConfig_();
    const data = clean_((e && e.parameter) || {});

    // The honeypot field: people never see it, bots fill it in.
    if (data.website) return json_({ ok: true });

    const problem = validate_(data);
    if (problem) return json_({ ok: false, error: problem });

    // Counting happens under the lock: two posts at once must not both read
    // the same count.
    lock.waitLock(10000);
    if (isRateLimited_(data.email)) {
      return json_({ ok: false, error: "Too many messages. Please try again later." });
    }
    const held = emailHeldReason_(config);
    let heldBefore = 0;
    if (held) noteHeld_();
    else heldBefore = takeHeld_();

    const sheet = getSheet_(config);
    const row = sheet.getLastRow() + 1;
    sheet.appendRow(
      [
        new Date(),
        data.topic,
        data.name,
        data.email,
        // Always text, so a number such as 01712... keeps its leading zero.
        data.phone ? "'" + data.phone : "",
        data.organisation,
        data.subject,
        data.message,
        data.page,
        "New",
      ].map(function (value, i) {
        return i === 0 ? value : sheetText_(value);
      })
    );
    lock.releaseLock();

    let status = "New";
    if (held) {
      status = "Saved, no email: " + held;
    } else {
      try {
        notifyAdmins_(data, config, heldBefore);
      } catch (err) {
        status = "Saved, mail failed - admin: " + err;
      }
    }
    if (status !== "New") sheet.getRange(row, HEADERS.indexOf("Status") + 1).setValue(status);

    // The row is saved either way, so the sender is told it went through.
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: "Something went wrong. Please try again." });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

/* ------------------------------------------------------------------------
   Emails
------------------------------------------------------------------------ */

/**
 * heldBefore: how many enquiries were saved without an email since the last
 * one went out (see emailHeldReason_). Mentioned so nobody misses them.
 */
function notifyAdmins_(data, config, heldBefore) {
  const rows = [
    ["Topic", data.topic],
    ["Name", data.name],
    ["Email", link_("mailto:" + data.email, data.email)],
    ["Phone", data.phone],
    ["Organisation", data.organisation],
    ["Subject", data.subject],
  ]
    .filter(function (pair) {
      return pair[1];
    })
    .map(function (pair) {
      return (
        '<tr><td style="padding:6px 16px 6px 0;color:#5a6682;white-space:nowrap;vertical-align:top">' +
        pair[0] +
        '</td><td style="padding:6px 0;color:#1e2a42">' +
        (pair[0] === "Email" ? pair[1] : escape_(pair[1])) +
        "</td></tr>"
      );
    })
    .join("");

  const held = heldBefore
    ? '<p style="margin:0 0 20px;padding:12px 16px;background:#fff6e0;color:#1e2a42;font-size:14px">' +
      heldBefore +
      (heldBefore === 1 ? " earlier enquiry was" : " earlier enquiries were") +
      " saved without an email (too many at once, or the daily mail limit). See " +
      link_(SpreadsheetApp.openById(config.sheetId).getUrl(), "the sheet") +
      ".</p>"
    : "";

  MailApp.sendEmail({
    to: config.adminEmails.join(","),
    replyTo: data.email,
    name: SENDER_NAME + " - Website",
    subject: "New enquiry: " + (data.subject || data.topic) + " - " + data.name,
    htmlBody: layout_(
      "New enquiry from the website",
      held +
        '<table style="border-collapse:collapse;font-size:15px">' +
        rows +
        "</table>" +
        '<div style="margin-top:20px;padding:16px 18px;border-left:3px solid #f0b94a;background:#f6f8fc;color:#1e2a42;font-size:15px;line-height:1.6;white-space:pre-wrap">' +
        escape_(data.message) +
        "</div>" +
        '<p style="margin-top:20px;font-size:13px;color:#5a6682">Reply to this email to answer ' +
        escape_(data.name) +
        " directly. All submissions: " +
        link_(SpreadsheetApp.openById(config.sheetId).getUrl(), "the sheet") +
        ".</p>"
    ),
  });
}

/** The email frame: navy band, white card, gold rule. */
function layout_(heading, body) {
  return (
    '<div style="background:#eef2f9;padding:32px 12px;font-family:Helvetica,Arial,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">' +
    '<div style="background:#244092;padding:22px 28px;color:#ffffff;font-family:Georgia,serif;font-size:20px">' +
    SENDER_NAME +
    "</div>" +
    '<div style="height:3px;background:#f0b94a"></div>' +
    '<div style="padding:28px;color:#1e2a42;font-size:15px;line-height:1.6">' +
    '<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;font-weight:normal;color:#1e2a42">' +
    heading +
    "</h1>" +
    body +
    "</div>" +
    '<div style="padding:16px 28px;border-top:1px solid #e4e8f0;font-size:12px;color:#8a93a8">' +
    link_(SITE_URL, SITE_URL.replace("https://", "")) +
    "</div></div></div>"
  );
}

/* ------------------------------------------------------------------------
   Helpers
------------------------------------------------------------------------ */

/** The settings kept in Script properties (see the top of this file). */
function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  const sheetId = String(props.getProperty("SHEET_ID") || "").trim();
  const adminEmails = String(props.getProperty("ADMIN_EMAILS") || "")
    .split(",")
    .map(function (email) {
      return email.trim();
    })
    .filter(Boolean);
  if (!sheetId) throw new Error("Set the SHEET_ID script property (Project Settings > Script properties).");
  if (!adminEmails.length) {
    throw new Error("Set the ADMIN_EMAILS script property (Project Settings > Script properties).");
  }
  return { sheetId: sheetId, adminEmails: adminEmails };
}

function getSheet_(config) {
  const book = SpreadsheetApp.openById(config.sheetId);
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#e4eaf6");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(HEADERS.indexOf("Message") + 1, 420);
  }
  return sheet;
}

/**
 * A value as plain text in the sheet. Anything starting with =, +, -, @, a
 * tab or a line break would be read as a formula (a stranger's formula could
 * send earlier enquirers' details to another site when an admin opens the
 * sheet), so it gets a leading apostrophe, which Sheets hides.
 */
function sheetText_(value) {
  const text = String(value);
  return /^[=+\-@\t\r\n]/.test(text) ? "'" + text : text;
}

const LIMITS = { name: 120, email: 200, phone: 30, organisation: 160, subject: 200, message: 2000, topic: 60, page: 300, website: 200 };

function clean_(params) {
  const out = {};
  Object.keys(LIMITS).forEach(function (key) {
    out[key] = String(params[key] || "").trim().slice(0, LIMITS[key]);
  });
  out.email = out.email.toLowerCase();
  out.topic = out.topic || "General";
  return out;
}

function validate_(data) {
  if (data.name.length < 2) return "Please enter your name.";
  if (!isEmail_(data.email)) return "Please enter a valid email address.";
  if (data.message.length < 10) return "Please write a slightly longer message.";
  return "";
}

/**
 * An everyday address. ? & % " < > are refused: they let an address carry
 * extras (a@b.cc?bcc=...) into the mailto link in the admin email. The site's
 * form uses the same pattern.
 */
function isEmail_(value) {
  return /^[^\s@?&%"<>]+@[^\s@?&%"<>]+\.[^\s@?&%"<>]{2,}$/.test(value);
}

function isRateLimited_(email) {
  const cache = CacheService.getScriptCache();
  const key = "rate:" + email;
  const count = Number(cache.get(key) || 0);
  if (count >= RATE_LIMIT_PER_HOUR) return true;
  cache.put(key, String(count + 1), 3600);
  return false;
}

/**
 * Why this enquiry's email should be held back, or "" to send it. Counts the
 * email against this hour's allowance when it is to be sent. Call under the
 * script lock.
 */
function emailHeldReason_(config) {
  if (MailApp.getRemainingDailyQuota() < config.adminEmails.length) return "the daily mail limit is used up";
  const cache = CacheService.getScriptCache();
  const hour = "mail-hour:" + Utilities.formatDate(new Date(), "UTC", "yyyyMMddHH");
  const sent = Number(cache.get(hour) || 0);
  if (sent >= emailsPerHour_(config.adminEmails.length)) return "too many enquiries this hour";
  cache.put(hour, String(sent + 1), 3600);
  return "";
}

/** Counts an enquiry saved without an email, for the next email to mention. */
function noteHeld_() {
  const cache = CacheService.getScriptCache();
  cache.put("held", String(Number(cache.get("held") || 0) + 1), 21600);
}

/** The count noted by noteHeld_, cleared. */
function takeHeld_() {
  const cache = CacheService.getScriptCache();
  const held = Number(cache.get("held") || 0);
  if (held) cache.remove("held");
  return held;
}

function escape_(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function link_(href, label) {
  return '<a href="' + escape_(href) + '" style="color:#244092">' + escape_(label) + "</a>";
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
