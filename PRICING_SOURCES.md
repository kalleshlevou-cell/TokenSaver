# Pricing Sources

All prices are in USD per 1,000,000 tokens. Verify before using in production — providers update pricing without notice.

| Model | Input $/1M | Output $/1M | Cache Read $/1M | Batch Discount | Source URL | Date Checked |
|---|---|---|---|---|---|---|
| GPT-4o | $5.00 | $15.00 | $1.25 | 50% | https://openai.com/api/pricing/ | [Date placeholder] |
| GPT-4o mini | $0.15 | $0.60 | $0.075 | 50% | https://openai.com/api/pricing/ | [Date placeholder] |
| o1-mini | $3.00 | $12.00 | — | None | https://openai.com/api/pricing/ | [Date placeholder] |
| GPT-3.5 Turbo | $0.50 | $1.50 | — | None | https://openai.com/api/pricing/ | [Date placeholder] |
| Claude 3.5 Sonnet | $3.00 | $15.00 | $0.30 | 50% | https://www.anthropic.com/pricing | [Date placeholder] |
| Claude 3.5 Haiku | $0.80 | $4.00 | $0.08 | 50% | https://www.anthropic.com/pricing | [Date placeholder] |
| Claude 3 Haiku | $0.25 | $1.25 | $0.025 | None | https://www.anthropic.com/pricing | [Date placeholder] |
| Gemini 1.5 Pro | $1.25 | $5.00 | — | None | https://ai.google.dev/pricing | [Date placeholder] |
| Gemini 1.5 Flash | $0.075 | $0.30 | — | None | https://ai.google.dev/pricing | [Date placeholder] |
| Gemini 1.0 Pro | $0.50 | $1.50 | — | None | https://ai.google.dev/pricing | [Date placeholder] |
| Mistral Large | $2.00 | $6.00 | — | None | https://mistral.ai/technology/#pricing | [Date placeholder] |
| Mistral Small | $0.20 | $0.60 | — | None | https://mistral.ai/technology/#pricing | [Date placeholder] |
| Mistral 7B | $0.025 | $0.025 | — | None | https://mistral.ai/technology/#pricing | [Date placeholder] |
| DeepSeek Chat | $0.14 | $0.28 | — | None | https://platform.deepseek.com/api-docs/pricing | [Date placeholder] |
| DeepSeek Coder | $0.14 | $0.28 | — | None | https://platform.deepseek.com/api-docs/pricing | [Date placeholder] |
| Llama 3.1 70B (Groq) | $0.59 | $0.79 | — | None | https://groq.com/pricing/ | [Date placeholder] |
| Llama 3.1 8B (Groq) | $0.05 | $0.08 | — | None | https://groq.com/pricing/ | [Date placeholder] |

## Notes

- **Cache Read $/1M**: The price charged when a token is served from the prompt cache rather than recomputed. Only OpenAI and Anthropic models currently support this.
- **Cache Write $/1M**: Anthropic models also charge a write fee when the cache is first populated: Claude 3.5 Sonnet $3.75/M, Claude 3.5 Haiku $1.00/M, Claude 3 Haiku $0.30/M. OpenAI does not charge a separate cache write fee.
- **Batch Discount**: OpenAI and Anthropic offer 50% off for asynchronous batch processing via their respective Batch APIs. Requests submitted to the batch API are fulfilled within 24 hours.
- **Gemini 1.5 Pro pricing tier**: The $1.25/M input price applies for prompts up to 128k tokens. Prompts above 128k are charged at $2.50/M input and $10.00/M output.
- All dates should be replaced with the actual date the pricing page was checked before submitting any public report or funding application that references these figures.
