# FileSure CIN & LLPIN Checker

A responsive React and Vite web application for format-checking Indian company CINs and LLPINs. It is designed for a one-person, client-side workflow: users paste one identifier per line and receive a clear validation result.

## Features

- Batch validation for up to 500 non-empty lines
- CIN parsing for listing status, state/UT, incorporation year, and category code
- LLPIN format validation using the assignment's conservative `AAA-1234` pattern
- Case-insensitive duplicate detection
- Exact length and segment error messages
- Unknown state/category warnings
- Responsive desktop table and mobile result cards
- Working Validate, Clear, and Load Sample controls

## Technology

- React
- Vite
- JavaScript
- Plain CSS
- Node built-in test runner

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Production build

```bash
npm run build
npm run preview
```

Deploy the generated `dist` directory to Vercel. No environment variables or secrets are required.

## Validation scope

A structurally valid CIN follows the 21-character format `LU` + industry code + state code + year + category code + registration sequence. A valid LLPIN follows `AAA-1234` for this assignment.

The tool does not call MCA or any other live registry. “Valid format” means that the identifier matches the implemented format rules and hard checks; it does not prove legal registration, existence, or current status.
