# Metrics

## North Star Metric

**Reports generated per week.**

This is the best proxy for user value delivered. Each report represents a user who described their workload, received a cost breakdown, and saw a savings opportunity. It is upstream of every business outcome (email capture, Meterline CTA clicks, referrals) and directly measures whether the product is working.

---

## Input Metrics

Three leading indicators that predict whether the North Star will grow or stall:

### 1. AI Intake Usage Rate
**Definition:** Percentage of sessions where the user submits the plain-English intake form rather than filling in the manual workload form directly.

**Why it matters:** High intake usage means the product's core value proposition (zero-effort input) is working. Low intake usage means users either distrust the AI inference, can't figure out what to type, or are finding the manual form faster. If this drops below 40%, investigate whether the intake UI is prominent enough and whether the inferred values are accurate enough to be trusted.

**Target:** > 60%

---

### 2. Email Capture Rate
**Definition:** Percentage of reports generated where the user submits their email address.

**Why it matters:** Email capture is the first step in the Meterline referral funnel. It signals that the user found the report valuable enough to want a copy or follow-up. It also gates downstream revenue: no email, no referral sequence.

**Target:** > 10% (direction-change threshold: redesign the lead form if this falls below 5%)

**Direction-change number:** If email capture rate < 5%, the lead form placement, timing, or value proposition is wrong. Test: show the form before revealing the full results (gated report) vs after (current approach). Do not optimise anything else in the funnel until this number is above 5%.

---

### 3. Meterline CTA Click Rate
**Definition:** Percentage of reports generated where the user clicks the Meterline CTA on the report page.

**Why it matters:** This is the direct revenue trigger. It measures whether the savings figure is large enough to motivate action and whether the CTA placement and copy are working.

**Target:** > 2%

**Direction-change number:** If Meterline CTA click rate < 1%, check the median savings figure in the database. If median total savings < $200/month, the tool is attracting users who are too small to be motivated by the saving. Consider adding a minimum-spend qualifier to the intake form or adjusting the target distribution channel.

---

## What to Instrument First

**The report generation funnel:**

```
Session starts
  → User opens intake form (or manual form)
    → User submits intake / fills workload
      → calculateCosts() runs
        → Results page renders
          → POST /api/reports succeeds
            → Shareable URL displayed
              → Email form shown
                → Email submitted (lead captured)
                  → Meterline CTA clicked
```

Instrument each step as an event. The drop-off between "results page renders" and "POST /api/reports succeeds" is the first thing to check — if users see results but don't save the report, the save step (or the shareable link value proposition) is broken.

The drop-off between "shareable URL displayed" and "email form shown" tells you whether the page layout is surfacing the lead capture form at the right moment.

**Recommended instrumentation order:**
1. `report_generated` — fired when `POST /api/reports` returns 200
2. `intake_submitted` — fired when the AI intake form is submitted
3. `email_captured` — fired when `POST /api/leads` returns 200
4. `meterline_cta_clicked` — fired on click of the Meterline CTA button
5. `report_viewed` — fired when `/report/[id]` is loaded (tracks shares)

Use Vercel Analytics or a simple `fetch('/api/event', { method: 'POST', body: ... })` endpoint writing to Supabase. Do not set up a full analytics stack at MVP stage.
