# IQBulls Daily launch

The free release includes the personal brief, Movers reporting, concentration test, retirement comparison and News. Plus is a price preference question. There is no checkout, trial, charge, email delivery or entitlement change.

## Read the results

Open the protected /api/admin/analytics report and read the morning section. The first qualifying morning is the first day a report is at least 25% visible in a foreground tab for 1.5 seconds or the reader acts sooner. Use 5 a.m. through 11:59 a.m. on the browser calendar. Readers with no reports do not enter this measure. Existing readers enter on their first qualifying morning after launch.

- matureStarts counts eligible browser starts with a full observation window.
- actedPct measures at least one source open, company research click or mark as read during those seven mornings.
- nextDayPct measures an action on the second calendar morning.
- threeMorningsPct measures actions on three or more distinct mornings out of the first seven. This is the primary measure. Multiple stories, refreshes and undo clicks cannot earn extra mornings.

All rates use the same completed starts. Wait eight UTC days from the browser start date to include all local time zones. Null means no mature starts. Review the raw cohort totals too. A missing event, storage reset or blocked request can distort ratios. Treat these as estimates for browsers with reports, not individuals or all visitors. Keep reminders and paywalls off during baseline collection.

The legacy brief_first_day and day 1 and 7 UTC counts measure report visibility only. Keep them separate from actions.

Compare plus_monthly, plus_annual and plus_free counts as preferences among respondents. They do not measure purchases. Cleared storage, shared browsers and multiple devices affect counts. The survey hides after a response on that browser.

## Before accepting payment

- Document commercial display, caching, redistribution and email rights for every data, article and image source.
- Review privacy, financial disclosures, trial terms, support, cancellation and refund handling.
- Test opt-in email delivery and unsubscribe, billing, webhook retries and account access in a sandbox. Verify cancellation, renewal, failed payments and refunds before enabling public checkout.
- Keep existing free capabilities available. Validate demand for new delivery and saved comparison features before investing in them.

## Smoke checks

Use a fresh browser profile. Pick companies, reload, verify holdings take precedence, check the source links and try an unavailable news feed. Check Movers during regular and extended hours. Test incomplete prices, duplicate tickers and a retirement plan with no accumulation period. Use a separate signed-in test account to check isolation and sync.
