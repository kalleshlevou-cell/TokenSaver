# Model Tiers

Quality tiers per task type. Use this to decide which model to recommend when a user selects a quality requirement.

## Tier Definitions

- **Frontier**: Best-in-class quality for the task. Use when errors are costly or the task requires nuanced reasoning.
- **Mid**: Strong quality, meaningful cost reduction. Suitable for most production workloads where "good enough" matters more than "best possible."
- **Small**: Lowest cost. Acceptable for simple, high-volume, low-stakes tasks where accuracy can be verified or errors are cheap to retry.

---

## Task Types

### Chat / Conversational

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, Mistral Large |
| Mid | GPT-4o mini, Claude 3.5 Haiku, Gemini 1.5 Flash, Mistral Small, Llama 3.1 70B (Groq), DeepSeek Chat |
| Small | GPT-3.5 Turbo, Claude 3 Haiku, Gemini 1.0 Pro, Mistral 7B, Llama 3.1 8B (Groq) |

**When to downgrade safely**: If the chat use case is FAQ answering, simple Q&A from a knowledge base, or any task with a narrow, verifiable domain, mid-tier models match frontier quality at a fraction of the cost. Run an A/B test on 1,000 conversations and measure user satisfaction or resolution rate before cutting over.

---

### Classification

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet |
| Mid | GPT-4o mini, Claude 3.5 Haiku, Gemini 1.5 Flash, Mistral Small |
| Small | GPT-3.5 Turbo, Claude 3 Haiku, Gemini 1.0 Pro, Mistral 7B, Llama 3.1 8B (Groq) |

**When to downgrade safely**: Classification is one of the easiest tasks to downgrade. With a good few-shot prompt and a closed label set, GPT-4o mini matches GPT-4o on most classification benchmarks. If you have labelled test data, benchmark first — downgrade is almost always safe here.

---

### Extraction

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Mistral Large |
| Mid | GPT-4o mini, Claude 3.5 Haiku, Gemini 1.5 Flash, Mistral Small, Llama 3.1 70B (Groq), DeepSeek Chat |
| Small | Claude 3 Haiku |

**When to downgrade safely**: Structured extraction (e.g. pull named entities, dates, or amounts from documents) is well within mid-tier capability when the schema is fixed and the documents are well-formatted. Downgrade is riskier for noisy or ambiguous input documents.

---

### Summarisation

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, Mistral Large |
| Mid | GPT-4o mini, Claude 3.5 Haiku, Gemini 1.5 Flash, Mistral Small, Llama 3.1 70B (Groq), DeepSeek Chat |
| Small | GPT-3.5 Turbo, Claude 3 Haiku, Gemini 1.0 Pro, Mistral 7B, Llama 3.1 8B (Groq) |

**When to downgrade safely**: Extractive summarisation (pull key sentences) is very safe to downgrade. Abstractive summarisation (rewrite in a new style) benefits from frontier quality when tone and accuracy both matter. For internal tooling, mid-tier is almost always acceptable.

---

### Code Generation

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Mistral Large |
| Mid | o1-mini, Llama 3.1 70B (Groq), DeepSeek Coder |
| Small | — |

**When to downgrade safely**: Code generation is the task most sensitive to quality degradation. o1-mini is a strong mid-tier option for algorithmic problems. DeepSeek Coder is cheap and surprisingly capable on common languages. Avoid small-tier models for any code that goes to production without human review.

---

### RAG (Retrieval-Augmented Generation)

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, Mistral Large |
| Mid | GPT-4o mini, Claude 3.5 Haiku, Gemini 1.5 Flash, Llama 3.1 70B (Groq) |
| Small | — |

**When to downgrade safely**: RAG quality depends heavily on retrieval quality. If your retrieval is accurate (top-1 hit contains the answer), mid-tier models handle the generation step well. If retrieval is noisy or the model must reconcile conflicting chunks, frontier quality reduces hallucination.

---

### QA (Question Answering)

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro, Mistral Large |
| Mid | GPT-4o mini, Claude 3.5 Haiku, Gemini 1.5 Flash, Mistral Small, Llama 3.1 70B (Groq), DeepSeek Chat |
| Small | GPT-3.5 Turbo, Claude 3 Haiku, Gemini 1.0 Pro, Mistral 7B, Llama 3.1 8B (Groq) |

**When to downgrade safely**: Closed-domain QA (answer only from provided context) is safe to downgrade. Open-domain QA that requires the model to reason from parametric knowledge benefits from frontier quality.

---

### Agentic / Multi-step Reasoning

| Tier | Models |
|---|---|
| Frontier | GPT-4o, Claude 3.5 Sonnet, Gemini 1.5 Pro |
| Mid | o1-mini, Mistral Large, Llama 3.1 70B (Groq) |
| Small | — |

**When to downgrade safely**: Agentic workloads are the least safe to downgrade. Tool use, multi-step planning, and error recovery all degrade significantly below frontier tier. o1-mini is the exception — it outperforms many frontier models on reasoning-heavy agentic tasks despite being priced as mid-tier.

---

## Benchmark Sources

- **MMLU** (Massive Multitask Language Understanding): https://huggingface.co/datasets/cais/mmlu
- **HumanEval** (code generation): https://github.com/openai/human-eval
- **MATH** (mathematical reasoning): https://github.com/hendrycks/math
- **Chatbot Arena** (human preference rankings): https://lmsys.org/blog/2024-05-17-category-hard/
- **LLM Leaderboard** (Open LLM Leaderboard): https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard

Provider self-reported benchmark scores should be treated as upper bounds. Third-party evaluations on Chatbot Arena and the Open LLM Leaderboard are more reliable for real-world task performance.
