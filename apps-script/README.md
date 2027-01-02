# Contact form - Google Apps Script

`Code.gs` receives the `/contact` form. It does two things with each submission:

- adds a row to a Google Sheet;
- emails the admins, with Reply-To set to the sender.

Nothing is emailed to the person who submitted the form.

The sheet and the admin addresses are **Script properties**, not part of the
code, so pasting a new version of `Code.gs` never changes where enquiries go.

## Setup

1. **Sheet.** Create a Google Sheet and copy its ID from the URL:
   `docs.google.com/spreadsheets/d/`**`<ID>`**`/edit`.
2. **Script.** Go to [script.google.com](https://script.google.com) > New project. Replace `Code.gs` with this folder's `Code.gs`.
3. **Settings.** Project Settings (the gear) > Script properties > Add script property:
   - `SHEET_ID`: the ID from step 1;
   - `ADMIN_EMAILS`: the addresses that receive enquiries, separated by commas.
4. **Authorize.** Select `authorizeAll` in the function menu and press **Run**, then allow the permissions. This has three effects:
   - it checks the settings, and stops with a message if one is missing or still a placeholder;
   - it creates the `Submissions` tab with headers;
   - it sends a "Contact form connected" email to the admins.
5. **Deploy.** Go to Deploy > New deployment > type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Copy the `/exec` URL.
6. **Connect the site.** In Vercel > Project > Settings > Environment Variables, add `NEXT_PUBLIC_CONTACT_FORM_URL` = the `/exec` URL, then redeploy.

To check it is live, open the `/exec` URL in a browser. It should show `{"ok":true,"service":"contact-form"}`. If it shows `"ok":false`, the error says which setting is missing.

## Changing the script later

Paste the new `Code.gs` over the old one, then Deploy > Manage deployments > pencil > Version: **New version** > Deploy. The URL stays the same, so the site needs no change. The settings stay in Script properties.

### Moving from the older version (settings in the code)

Older versions of `Code.gs` had `SHEET_ID` and `ADMIN_EMAILS` written at the top of the file. Do these steps **in this order**. If the new version goes live before step 2, every visitor who sends the form sees an error.

1. In the script editor, copy the real `SHEET_ID` and `ADMIN_EMAILS` from the top of the file that is there now.
2. Add them as Script properties (Setup, step 3). Write the addresses separated by commas, without quotes or brackets.
3. Paste this folder's `Code.gs` over the old one and save.
4. Run `authorizeAll` (Setup, step 4) and check the "Contact form connected" email arrives.
5. Deploy > Manage deployments > pencil > Version: **New version** > Deploy.
6. Open the `/exec` URL: it should show `"ok":true`.
7. Send one real enquiry from the site and check it reaches the sheet and the inboxes.

## Notes

- **Fields received:** `name`, `email`, `phone`, `organisation`, `subject`, `message`, `topic`, `page`. The site's form limits each to the length the script keeps.
- **Spam:** the script drops honeypot hits silently. It refuses more than 5 messages per email address per hour.
- **Mail quota:** Google counts each recipient. A free Gmail account has 100 a day, so with 2 admins that is **about 50 enquiry emails a day** (Google Workspace: 1,500 recipients). Set `DAILY_RECIPIENT_QUOTA` in `Code.gs` to match the account.
- **Too many at once:** so that a flood of posts can't use up the day's mail, the script emails at most a few enquiries an hour (2 an hour on a free account with 2 admins). Every enquiry is still saved. One that isn't emailed gets a **Status** such as `Saved, no email: too many enquiries this hour` or `Saved, no email: the daily mail limit is used up`, and the next email that does go out says how many were held back.
- **If an email fails,** the row is still saved and its **Status** column records the error.
- **Formulas:** a value that starts with `=`, `+`, `-` or `@` is saved as plain text (Sheets hides the leading apostrophe), so nobody can put a working formula into the sheet through the form.
