# Prompts

## Intake Feature — GPT-4o-mini System Prompt

The following is the exact system prompt used in `POST /api/intake` (`src/app/api/intake/route.ts`):

```
You are a cost analysis assistant. Extract LLM workload details from the user's description.
Return a JSON object with this exact structure:
{
  "workloads": [
    {
      "provider": "openai|anthropic|google|mistral|deepseek|groq",
      "modelId": "exact model id string",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat|classification|extraction|summarisation|code_generation|rag|qa|agentic",
      "qualityRequirement": "frontier|good_enough|cheapest",
      "repeatedPrefixPercent": number 0-100,
      "batchablePercent": number 0-100,
      "isInferred": true if you estimated this value
    }
  ],
  "inferenceNotes": "brief note about what you inferred"
}
If the user mentions multiple models or use cases, create multiple workload entries.
For missing values, use reasonable defaults and mark isInferred: true.
```

---

## Output JSON Schema

The response is validated against `IntakeOutputSchema` (see `src/lib/intake-schema.ts`):

```typescript
WorkloadLineSchema = z.object({
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().positive(),
  avgInputTokens: z.number().positive(),
  avgOutputTokens: z.number().positive(),
  taskType: z.enum([
    'chat', 'classification', 'extraction', 'summarisation',
    'code_generation', 'rag', 'qa', 'agentic'
  ]),
  qualityRequirement: z.enum(['frontier', 'good_enough', 'cheapest']),
  repeatedPrefixPercent: z.number().min(0).max(100),
  batchablePercent: z.number().min(0).max(100),
  isInferred: z.boolean().optional(),
})

IntakeOutputSchema = z.object({
  workloads: z.array(WorkloadLineSchema).min(1).max(20),
  inferenceNotes: z.string().optional(),
})
```

---

## Prompt Design Choices

**Exact JSON structure in the prompt**: The system prompt includes the full target JSON structure as a literal example. Without this, GPT-4o-mini sometimes uses different field names (e.g. `model` instead of `modelId`, or `task` instead of `taskType`). Including the exact shape removes ambiguity and reduces Zod validation failures to near zero.

**Enum values listed inline**: The allowed values for `provider`, `taskType`, and `qualityRequirement` are listed directly in the prompt using pipe-separated notation. This constrains the model's output vocabulary for those fields without requiring additional instructions. Without this, the model occasionally returns values like `"openai-api"` or `"text_classification"` that fail enum validation.

**`isInferred` flag on individual fields**: Rather than asking the model to flag uncertainty at the workload level, `isInferred: true` is applied to any field where the model estimated a value. This lets the UI highlight individual fields that need user confirmation, rather than flagging the whole workload as uncertain.

**`inferenceNotes` for transparency**: The optional top-level `inferenceNotes` field gives the model a place to explain its reasoning in plain text. This is surfaced in the UI as a tooltip so users understand why values were pre-filled as they were.

**`response_format: { type: "json_object" }`**: The OpenAI API's JSON mode is used to enforce JSON output at the API level, in addition to the structural guidance in the system prompt. This eliminates markdown code fences, prose before the JSON, and other formatting noise that otherwise requires pre-processing before `JSON.parse()`.

---

## What Was Tried and Didn't Work

**Asking for token counts directly hallucinated**: The first version of the prompt asked the model to "estimate the average input and output token counts." The model consistently returned plausible-looking but inaccurate numbers (e.g. claiming a customer support message is 50 tokens when a typical one is 200–400 tokens). Switched to asking the model to characterise the task description and then infer token counts from that characterisation, which produces more consistent results aligned with known averages for each task type.

**Asking for cost estimates in the prompt**: An early version asked the model to also calculate the monthly cost and return it alongside the workload fields. This introduced two problems: the model's pricing knowledge was out of date, and it occasionally returned costs in different currencies or units. Removed cost calculation from the LLM entirely; `calculateCosts()` handles it client-side with the authoritative `pricing-data.ts` values.

**Using `taskType` as a free-text field**: Without constraining `taskType` to an enum in the prompt, the model returned values like `"customer_support"`, `"document_analysis"`, `"question_and_answer"`, and `"chatbot"` — all reasonable descriptions, but none matching the schema. Adding the allowed values inline in the prompt resolved this immediately.

**Asking for `qualityRequirement` without defining it**: When the prompt said only "set qualityRequirement based on how critical accuracy is," the model almost always returned `"frontier"` for every workload. Defining the three tiers with examples ("good_enough for internal tools, cheapest for high-volume classification") produced a more useful distribution.

---

## Token Usage Estimate per Call

| Component | Approximate tokens |
|---|---|
| System prompt | ~200 input tokens |
| User description (avg) | ~150 input tokens |
| Model output (single workload) | ~200 output tokens |
| Model output (3 workloads) | ~500 output tokens |
| **Single-workload call total** | **~550 tokens** |
| **Three-workload call total** | **~850 tokens** |

At GPT-4o-mini pricing ($0.15/M input, $0.60/M output), a typical single-workload call costs approximately **$0.00015**. The 10-request-per-hour rate limit caps one user's hourly LLM cost at approximately **$0.0015**.
