# Unit Economics

## The Revenue Model

TokenSaver earns revenue through Meterline referral fees. When a user's report identifies savings achievable through a committed capacity deal, TokenSaver surfaces a Meterline CTA. If the user converts to a Meterline deal, TokenSaver earns **5% of the customer's first-year committed spend** as a referral fee.

---

## Customer LTV Calculation

**Assumptions:**
- Target customer spends $10,000/month on LLM APIs
- Commits $8,000/month through Meterline (80% of spend — leaving spot usage for the remainder)
- Committed annual spend: $8,000 × 12 = **$96,000**
- Referral fee: 5% of $96,000 = **$4,800 LTV per referral**

For a customer at the top of the target band ($50,000/month):
- Commits $40,000/month → annual committed spend $480,000
- Referral fee: 5% × $480,000 = **$24,000 LTV per referral**

**Blended average LTV** (assuming a mix skewed toward the lower end of the target band):
- Median committed spend: ~$10,000/month → **$6,000 LTV per referral** (used throughout this document)

---

## CAC per Channel

| Channel | Spend | Estimated referrals | CAC |
|---|---|---|---|
| HN Show HN post | $0 (time only) | 1–2 | ~$0 cash |
| Twitter thread | $0 (time only) | 1–2 | ~$0 cash |
| MLOps Discord / Reddit | $0 (time only) | 0–1 | ~$0 cash |
| YC cold outreach | $0 (time only) | 0–1 | ~$0 cash |
| Paid (search / social) | Not in plan yet | — | Unknown — do not run paid before organic is working |

The organic channels have zero cash CAC. Time cost is roughly 2–3 hours per channel per week at this stage. Paid acquisition is excluded until organic conversion rates are measured and the LTV/CAC math is known.

---

## Conversion Funnel

```
100 reports generated
  → 20 email captures       (20% email capture rate)
    → 10 open the email      (50% open rate)
      → 4 click the Meterline CTA  (40% CTR on email)
        → 2 Meterline referrals    (50% of CTA clicks convert)
```

**Funnel math:**
- 100 reports → 2 referrals = **2% report-to-referral conversion**
- 2 referrals × $6,000 avg LTV = **$12,000 revenue per 100 reports**
- Revenue per report: **$120**

---

## Direction-Change Thresholds

If **email capture rate < 5%** (fewer than 5 emails per 100 reports): the lead form placement or copy is wrong. Redesign before optimising the rest of the funnel — the downstream math breaks.

If **Meterline CTA click rate < 1%** (fewer than 1 click per 100 reports): either the savings figure is too small to motivate action, or the CTA is not visible enough. Check median savings value in the database; if median < $500/month, the tool is attracting users too small for Meterline.

---

## Path to $1M ARR

**Target:** $1,000,000 ARR from referral fees.

**At $6,000 avg LTV per referral:**
$1,000,000 / $6,000 = **167 referrals per year** = **~14 referrals per month**

**Working backwards from the funnel:**
- 14 referrals/month requires 700 reports/month (at 2% conversion)
- 700 reports/month = ~23 reports/day

At the Week 1 target of 50 reports in the first week (~7/day), reaching 23/day requires roughly 3× growth from the initial launch. That is achievable within 3–6 months through compounding SEO (each shareable report is an indexed page), word of mouth from early users, and the HN/Twitter cycle repeating on major product updates.

**Revenue milestones:**

| Reports/month | Referrals/month | MRR | ARR |
|---|---|---|---|
| 100 | 2 | $1,000 | $12,000 |
| 500 | 10 | $5,000 | $60,000 |
| 1,000 | 20 | $10,000 | $120,000 |
| 3,500 | 70 | $35,000 | $420,000 |
| 7,000 | 140 | $70,000 | $840,000 |
| 8,500 | 170 | $83,500 | $1,000,000+ |

**Key lever:** LTV per referral. If the average committed deal is $20,000/month instead of $10,000/month, the LTV doubles to $12,000 and the reports-needed halves to ~83/month to hit $1M ARR. Targeting a slightly larger customer segment (Series B with $20k–$50k/month spend) is the highest-leverage assumption to test.

---

## Infrastructure Cost

At current scale, infrastructure cost is negligible relative to LTV:

| Item | Monthly cost |
|---|---|
| Vercel Hobby / Pro | $0–$20 |
| Supabase Free / Pro | $0–$25 |
| Resend Free tier (100 emails/day) | $0 |
| OpenAI intake API (1,000 calls/month × $0.0003/call) | ~$0.30 |
| **Total** | **< $50/month** |

Gross margin on the referral fee is effectively 100% at this scale. At 10,000 reports/month, infrastructure might reach $200–$500/month — still immaterial against $70,000+ MRR at that traffic level.
