# AI Customer Support Knowledge Agent

An AI support agent that analyzes customer complaints with Gemini, requests human approval, creates an engineering issue in GitHub, and sends a customer update through Resend using Swytchcode.

## Demo scenario

A customer paid for a subscription, but the account remains locked.

## Workflow

1. Read the customer email.
2. Read the internal knowledge base.
3. Ask Gemini to classify the issue and draft a response.
4. Require human approval before external actions.
5. Create a GitHub engineering issue.
6. Send a customer email through Resend.
7. Return the workflow result.

## Verified integrations

- Gemini: support classification and action drafting.
- GitHub: production issue creation.
- Resend: production email delivery.
- Swytchcode: canonical tool execution and API routing.

## Verified tool IDs

- `github.issue.create`
- `resend.email.create`

## Security

API keys are supplied through environment variables and are not committed to this repository. Test data is fictional.
