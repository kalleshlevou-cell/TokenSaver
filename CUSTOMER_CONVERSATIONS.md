# Customer Conversations

> ⚠️ **PLACEHOLDER CONTENT — YOU MUST REPLACE THESE WITH REAL CUSTOMER CONVERSATIONS BEFORE SUBMISSION. These are fictional and do not count as customer discovery.**

---

## Conversation 1 — CTO, Series B Fintech Startup

**Company profile:** Series B fintech, ~80 employees, using GPT-4o for transaction categorisation, fraud explanation generation, and customer-facing chat support. Spending approximately $15,000/month on OpenAI.

**How we connected:** Cold LinkedIn message, responded after seeing the HN thread.

---

**Interviewer:** Tell me about your current LLM setup.

**Interviewee:** We're running three separate workloads on GPT-4o. Transaction categorisation — we do about 500,000 of those a month, short input, very short output. Fraud explanation — maybe 20,000 a month, longer output because it has to explain the reasoning in plain English. And customer support chat, which is maybe 15,000 sessions a month.

**Interviewer:** When did the bill start to feel like a problem?

**Interviewee:** Honestly, when we went from seed to Series A and started scaling transaction volume. The bill went from $800/month to $6,000 overnight, and then to $15,000 when we rolled out the chat feature. I didn't have a clean breakdown at the time — I just knew it was going up.

**Interviewer:** Did you look at alternatives?

**Interviewee:** We looked at GPT-4o-mini but we were worried about categorisation accuracy. We have something like 400 transaction categories and the wrong label causes compliance problems. So we defaulted to frontier and never really revisited it.

**Interviewer:** If a tool showed you the exact cost breakdown by workload, would that change anything?

**Interviewee:** Probably. The categorisation workload is actually where most of the volume is, and if we could show that mini performs equivalently on that task — not on the chat, but on categorisation — we'd switch it in a week. We just haven't done the benchmark work.

**[NOTE: Replace with a real conversation. Key insight to validate: willingness to benchmark and switch is high when the cost breakdown makes the opportunity visible per workload.]**

---

## Conversation 2 — ML Engineer, Mid-stage Startup (Document Processing)

**Company profile:** Series A startup using Claude 3.5 Sonnet for large-document summarisation and extraction. Processing legal contracts, ~8,000 documents/month. Spending approximately $6,000/month on Anthropic.

**How we connected:** Responded to a post in MLOps Discord.

---

**Interviewer:** Walk me through what you're building.

**Interviewee:** We ingest contracts, extract about 30 specific fields — parties, dates, payment terms, termination clauses — and generate a plain-English summary for lawyers. Documents are long, 20–80 pages, so the context window and cost per document is significant.

**Interviewer:** How did you land on Claude?

**Interviewee:** Better on long documents than GPT-4 at the time we chose it. And the 200k context window was important — some of our docs are very long. We haven't re-evaluated since, honestly.

**Interviewer:** What does your bill look like?

**Interviewee:** About $6k/month. I know it breaks down to roughly $0.75 per document for extraction and $0.50 for summarisation, but I haven't modelled it in a spreadsheet or anything. It's just the number we have.

**Interviewer:** Do you use prompt caching?

**Interviewee:** No. I know Claude has it. We just haven't set it up. There's definitely a repeated system prompt that's probably 1,500–2,000 tokens. That's on the to-do list.

**[NOTE: Replace with a real conversation. Key insight to validate: prompt caching is a known but unactioned saving — the main barrier is time, not knowledge. A tool that quantifies the saving in dollars may be the nudge needed.]**

---

## Conversation 3 — Founder, Small SaaS (Feature Extraction)

**Company profile:** Bootstrapped SaaS, 2 founders, using GPT-4o-mini for feature extraction from user-submitted product reviews. About 200,000 reviews/month. Spending approximately $1,200/month.

**How we connected:** Responded to a Twitter DM after seeing the product demo.

---

**Interviewer:** Tell me about your LLM usage.

**Interviewee:** We run every review through a prompt that extracts: sentiment, feature mentions, and a one-sentence summary. It's a fairly simple classification and extraction task. We're using GPT-4o-mini.

**Interviewer:** You're already on the smaller model — how did you end up there?

**Interviewee:** We started on GPT-4o and the bill was $4,000/month. Switched to mini last year after a Twitter thread explained the difference. Got it down to $1,200.

**Interviewer:** Is there anything left you think you're overpaying for?

**Interviewee:** Probably. 80% of the reviews are pretty similar — same system prompt, slightly different review text. I've never looked at whether batching would help since we don't have a latency requirement on this. And I've heard about Mistral 7B for classification but haven't benchmarked it.

**Interviewer:** What would it take for you to switch?

**Interviewee:** A benchmark showing it's accurate enough, plus a dollar number. If I could see "switching saves you $400/month," I'd spend an afternoon on it.

**[NOTE: Replace with a real conversation. Key insight to validate: founders who have already self-optimised once are receptive to a second round if the tool makes the analysis instant rather than a manual project.]**
