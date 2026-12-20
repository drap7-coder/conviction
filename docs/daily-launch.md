# IQBulls Daily launch

The free release includes the personal brief, Movers reporting, concentration test, retirement comparison and News. Plus is a price preference question. There is no checkout, trial, charge, email delivery or entitlement change.

## Read the results

The analytics endpoint records daily totals when the database is configured and tracking is allowed. No symbol, portfolio value, email or persistent identifier is sent with a milestone. The browser records its first successful brief day and last counted day in UTC. A successful brief contains at least one report. A return means another successful load, even if the reader never scrolls to it.

Run this read-only query against the analytics database after the first full week. Compare mature cohorts. Missing counts may also reflect blocked analytics or failed collection.

```sql
WITH daily AS (
  SELECT event_date AS day,
    sum(event_count) FILTER (WHERE event_name='brief_first_day') AS starts,
    sum(event_count) FILTER (WHERE event_name='brief_day_1') AS next_day,
    sum(event_count) FILTER (WHERE event_name='brief_day_7') AS next_week
  FROM product_event_counts GROUP BY event_date
)
SELECT a.day, a.starts, b.next_day, c.next_week,
  round(100.0*c.next_week/nullif(a.starts,0),1) AS week_return_pct
FROM daily a
LEFT JOIN daily b ON b.day=a.day+1
LEFT JOIN daily c ON c.day=a.day+7
WHERE a.starts>0 AND a.day+7 < (now() AT TIME ZONE 'UTC')::date
ORDER BY a.day DESC;
```

Compare plus_monthly, plus_annual and plus_free counts as preferences among respondents. They do not measure purchases. Cleared storage, shared browsers and multiple devices affect counts. The survey hides after a response on that browser.

## Before accepting payment

- Document commercial display, caching, redistribution and email rights for every data, article and image source.
- Review privacy, financial disclosures, trial terms, support, cancellation and refund handling.
- Test opt-in email delivery and unsubscribe, billing, webhook retries and account access in a sandbox. Verify cancellation, renewal, failed payments and refunds before enabling public checkout.
- Keep existing free capabilities available. Validate demand for new delivery and saved comparison features before investing in them.

## Smoke checks

Use a fresh browser profile. Pick companies, reload, verify holdings take precedence, check the source links and try an unavailable news feed. Check Movers during regular and extended hours. Test incomplete prices, duplicate tickers and a retirement plan with no accumulation period. Use a separate signed-in test account to check isolation and sync.
