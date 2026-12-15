# Dental Nation CRM (demo)

A read-only clinic CRM for Dental Nation, built with Next.js on top of an Airtable base. It covers:

- **Dashboard:** today's agenda, pending booking requests, upcoming visits, no-shows and low stock.
- **Patients:** search and journey filters, plus a profile page with appointments, prescriptions and WhatsApp messages.
- **Appointments:** day view and upcoming/past lists, filterable by doctor.
- **Booking requests**, the **patient journey board** and **inventory** (medicines, stock ledger and prescription templates).

All names and phone numbers are fictional.

## Data source

The app reads the Airtable base **Dental Nation CRM (Demo)**. Staff edit records in Airtable and the app shows the changes within a minute.

- **No token set:** the app serves the copy of the base in `data/snapshot.json` and the sidebar reads "Demo snapshot".
- **`AIRTABLE_TOKEN` set:** the app reads Airtable live and the sidebar reads "Live from Airtable". If Airtable can't be reached, it falls back to the snapshot.

| Variable | Value |
| --- | --- |
| `AIRTABLE_TOKEN` | A personal access token with the `data.records:read` scope and access to the base. Create one at airtable.com/create/tokens. |
| `AIRTABLE_BASE_ID` | Optional. Defaults to `appGAvkhcutsagtPa`. |

To go live on Vercel, open Project → Settings → Environment Variables, add `AIRTABLE_TOKEN`, then redeploy.

## Develop

```bash
npm install
cp .env.example .env.local   # optional: add a token for live data
npm run dev
```

Stock levels, visit counts and billed totals are computed in `lib/crm.ts` from the raw records, so live mode and snapshot mode behave the same.
