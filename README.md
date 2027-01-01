# Meridian order desk assistant

A prototype for a fictional distributor. An AI model reads buyer messages. Fixed rules choose the action. A person approves. Nothing is booked or sent.

## What does what

| File | Job |
| --- | --- |
| `index.html` | The page |
| `engine.js` | Case data, prompt, evidence tests, correction alert, policy rules, non-AI versions |
| `api/read.mjs` | Calls the model on Groq from the server. The API key stays there |
| `standalone.js` | Connects the page to the server and spaces out the calls |
| `test/` | Tests for the rules |

The model does not see floor prices or approvals. It returns SKU, units, rate and the words it used. The rules in `engine.js` make the decision.

## Put it online

1. Create a GitHub repository and upload everything in this folder. Keep the `api` folder.
2. In Vercel, add a new project and import the repository. Set the framework to **Other**. Leave the build settings empty.
3. Under **Environment Variables**, add `GROQ_API_KEY` with your key. Never put the key in a file.
4. Optional: add `GROQ_MODEL`. The default is `openai/gpt-oss-120b`. Any other model must support strict JSON schema on Groq.
5. Deploy. The page should say "Ready. Model: openai/gpt-oss-120b." If you change a variable later, deploy again.

The page is public, so visitors use your free Groq limit. Delete the key after the interview.

## Limits

Groq's rate limit page listed 10 requests a minute, 100 requests a day and 8,000 tokens a minute for this model on 30 December 2026. Check your own limits in the Groq console. Running all five cases uses 10 requests and takes about two minutes, because the page waits between calls.

## Replay the test

1. Open the page. Press **Run all five with AI**.
2. Press **Run the non-AI versions**.
3. Press **Harder message**, then **Run case B**.
4. Press **Reset inputs**, then **Run all five with AI** again.
5. Press **AR-57 now covers 30 units**. Case B should change to DRAFT.
6. Press **AR-41 has expired**. Case E should change to PRICING_REVIEW.
7. Press **Save log as CSV**. The log records the model, prompt version, raw answers and results.

If the model reads a case wrongly, the action can differ. Keep that result in the log.

Without a key, open **Run without the live connection** at the bottom of the page. Copy the prompt into any AI chat and paste the answers back.

## Test the rules

```
node test/engine.test.js
node test/safety.test.js
```

These check the fixed rules only. They do not call a model.
