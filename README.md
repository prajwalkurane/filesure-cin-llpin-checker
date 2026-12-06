# FileSure CIN & LLPIN Checker

Format-check Indian company CINs and LLPINs in a responsive, client-side app. Paste one identifier per line to see its format status and, for CINs, parsed listing status, state, incorporation year, and company category.

**Live app:** [filesure-cin-llpin-checker-kappa.vercel.app](https://filesure-cin-llpin-checker-kappa.vercel.app/)

**Public repository:** [github.com/prajwalkurane/filesure-cin-llpin-checker](https://github.com/prajwalkurane/filesure-cin-llpin-checker)

## Run locally

Requires Node.js and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run the tests and production build with:

```bash
npm test
npm run build
```

## Validation scope

CIN format validation checks the 21-character structure: listing indicator, five-digit industry code, two-letter state code, four-digit incorporation year, three-letter category code, and six-digit registration sequence. LLPIN format validation checks the `AAA-1234` pattern. Batch input supports up to 500 non-empty lines.

This app performs local format checks only. It does **not** verify live MCA registration, legal existence, or current company/LLP status.
