# Go-to-Market

## Target User

The exact target is **startup CTOs and ML engineers at Series A–B companies spending $1,000–$50,000/month on LLM APIs**. More precisely:

- They are responsible for the LLM API budget or report to someone who is.
- They are running at least one production LLM workload (not just prototyping).
- They have enough engineering context to act on a recommendation (they can change a model ID in a config file).
- They have not done a systematic cost audit — they're paying the bill but have not modelled the unit economics.

The CTO profile: technical co-founder, 20–50 person company, recently closed a Series A or B, investor has started asking about unit economics. The ML engineer profile: IC at a slightly larger startup, owns the LLM integration, bothered by a rising API bill but doesn't have the context to benchmark alternatives.

Both care about the same thing: a credible number they can act on or present upward.

---

## The Moment They Need It

There are two trigger moments:

1. **The monthly bill surprises them.** The OpenAI invoice arrives and it's $3,000 more than last month. They had a traffic spike and no cost controls. They search for ways to understand and reduce the bill.

2. **A VC asks about unit economics.** "What does it cost you per request? Per user? Per transaction?" They don't have a clean answer. They need to model the LLM line item before the next board meeting or due diligence call.

TokenSaver should be findable at both moments. The first is a reactive search intent ("how to reduce openai api costs"). The second is a planning intent ("llm cost calculator", "llm unit economics tool").

---

## Where They Hang Out

- **Hacker News** — the primary technical community that would engage with a Show HN post. CTOs and senior engineers at exactly this stage read HN daily.
- **AI Twitter / X** — ML engineers, AI builders, and founders share tools and benchmarks here. A thread with real savings numbers and screenshots travels well.
- **MLOps Discord** — practitioners sharing production deployment lessons. Direct relevance, trust-based community.
- **r/MachineLearning and r/LocalLLaMA** — cost and benchmarking discussions are common. A well-framed post with real data performs here.
- **YC company Slack / alumni network** — warm trust, high density of exactly the right profile.

---

## 100 Users in 30 Days

**Week 1 — HN Show HN post**
Post "Show HN: TokenSaver — paste your LLM usage, get a shareable cost breakdown" on a weekday morning (US Pacific time). Include one real or realistic savings example in the submission text. Respond to every comment the same day. Target: 50–150 upvotes, 500–2,000 visitors, 20–50 reports generated.

**Week 1–2 — Twitter thread**
Post a thread: "We just audited our LLM bill. Here's what we found [screenshot of TokenSaver report]." Walk through one real savings scenario step by step. End with the link. The screenshot format travels better than text alone. Target: 500–2,000 impressions, 10–30 click-throughs per tweet.

**Week 2–3 — Cold outreach to 20 YC companies**
Identify 20 YC W23 / S23 / W24 companies that mention LLMs in their product description (Crunchbase + YC company page). Send a personalised 3-sentence email: what TokenSaver does, what savings a comparable company found, and a direct link to generate a report. No asks, no calls. Target: 5–10 responses, 3–5 reports generated.

**Week 3–4 — MLOps Discord and r/MachineLearning**
Share the tool in relevant channels with a framing that provides value first ("We built this to understand our own bill — sharing in case it's useful"). Link to the HN thread for social proof. Target: 20–40 additional reports.

Cumulative target: 100 reports generated in 30 days, 20 email captures, 2–5 Meterline CTA clicks.

---

## Meterline-Only Channel: Committed Capacity Referrals

TokenSaver's natural Meterline referral moment is when a user's report shows meaningful savings from moving to committed capacity (reserved throughput or prepaid volume discounts). The report already quantifies the saving in dollars. The Meterline CTA appears directly below that number: "Lock in this saving with Meterline's committed capacity deal."

This channel is exclusive to TokenSaver because:
1. The user has already self-identified as a buyer (they ran the report and saw the number).
2. The savings figure is specific and credible (calculated from their actual usage).
3. The handoff is contextually natural — no cold pitch, no generic ad.

No other top-of-funnel channel (HN, Twitter, Discord) can deliver a lead this warm by definition.

---

## Week 1 Metrics

| Metric | Description | Target |
|---|---|---|
| Signups / email captures | Emails submitted via lead capture form | 10 |
| Reports generated | Total reports saved to Supabase | 50 |
| AI intake usage rate | % of sessions that use the plain-English intake vs manual entry | > 60% |
| Meterline CTA clicks | Clicks on the Meterline CTA on the report page | 3 |
| Shareable link shares | Reports with a nanoid URL that are accessed more than once | 5 |

If reports generated < 20 in Week 1, the HN post did not land. Run the Twitter thread earlier and re-evaluate the submission headline.
