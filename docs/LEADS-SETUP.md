# Leads, WhatsApp chat and the Google Ads page: setup

Built 23 Dec 2026. The code works with none of this done: guests still reach WhatsApp.
Each step below switches one thing on.

| Step | What | Where | Without it |
|---|---|---|---|
| 1 | Private leads database | Cloudflare D1 + `wrangler.toml` | `/leads/` is empty, leads are only emailed |
| 2 | `GHL_WEBHOOK_URL` | Worker secret | form and chat leads do not reach GHL |
| 3 | `GHL_TOKEN`, `GHL_LOCATION_ID` | Secrets Store, Worker secret | ad clicks do not create a GHL contact |
| 4 | Conversion tags | GTM, see `GTM-SETUP.md` | nothing is counted in Google Ads |

**This repository is public.** A lead, a token or a webhook URL must never be committed.

## 1. Database

Done 23 Dec 2026: D1 database `buggyrents-leads`, bound in `wrangler.toml`. The table is
created by the first lead.

## 2 and 3. GoHighLevel

All three are set as of 23 Dec 2026, in two different places:

| Name | Where to change it |
|---|---|
| `GHL_WEBHOOK_URL`, `GHL_LOCATION_ID` | Workers, buggyrents, Settings, Variables and Secrets, type **Secret** |
| `GHL_TOKEN` | Secrets Store in the account menu. `wrangler.toml` names it, so rotating it needs no deploy |

A plain text variable added in the dashboard is wiped by the next deploy, so both of the
first two are secrets even though the location id is not sensitive.

- `GHL_WEBHOOK_URL`: a workflow with the **Inbound Webhook** trigger. It receives
  `lead_type`, `full_name`, `first_name`, `last_name`, `phone`, `ride_date`, `buggy`,
  `whatsapp_reference_code`, `gclid`, `gbraid`, `wbraid`, the five `utm_` fields, `page_url`,
  `referrer`, `submitted_at`. Send one test lead, then map the fields in the workflow.
- `GHL_TOKEN`: a Private Integration with `contacts.write` and
  `locations/customFields.readonly`.
- Contact fields `gclid`, `gbraid`, `wbraid` and `WhatsApp Reference Code` are found by
  name. If one is missing, the GHL column on `/leads/` says which.

### How an ad click becomes an offline conversion

WhatsApp is deliberately not connected to GHL (client decision, 23 Dec 2026: cost, and the
client does not want to run WhatsApp from a CRM). So nothing can tell us a message was sent.

1. A visitor from an ad presses a WhatsApp button on any page. The message ends with `Ref: BR-KM3P7`.
2. A GHL contact named `BR-KM3P7` is created with the click id, source `WhatsApp Click`, tag
   `whatsapp click`. One visitor gets one code and one contact for 30 days on that
   device. A WhatsApp message with no Ref did not come from an ad.
3. The message arrives. The team searches the code in GHL, fills in the name and number and
   changes the contact type.
4. The GHL workflow on that change sends the offline conversion.

## The leads page

`https://buggyrents.com/leads/`, also a **Leads** button inside `/keystatic`. It opens for
anyone who can edit the site in the CMS, checked with GitHub on every visit. If it says
signed out, open the CMS once and come back.
