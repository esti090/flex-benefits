# Flex Benefits

**Flexible compensation** dashboard for employees: each person sees their monthly budget, splits it across benefits (meals, transport, childcare, training, health) and tracks the status of their requests.

**Demo:** https://esti090.github.io/flex-benefits/

![Dashboard screenshot](docs/screenshot.png)

## Stack

- **React 19 + TypeScript** (`strict` mode, `noUncheckedIndexedAccess`)
- **Tailwind CSS v4**
- **Vite** for development and builds
- **Zod** for form validation
- **Vitest + Testing Library** for unit and integration tests
- **GitHub Actions**: typecheck, tests and automatic deployment to GitHub Pages on every push to `main`

## Features

- Monthly budget summary with usage per category.
- Benefit search and filter. Each card shows how much you can still allocate.
- Allocation form with real-time validation. The maximum is the lower of the benefit limit and your remaining budget.
- Request history with status (pending, approved or rejected). Pending requests can be cancelled.
- Loading, error-with-retry and empty states.

## Technical decisions

**REST API behind an interface.** Components depend on `BenefitsApi`, not on `fetch`. There are two implementations:
`createHttpApi` (real REST: `GET /me`, `GET /benefits`, `GET /requests`, `POST /requests`, `DELETE /requests/:id`) and `createMockApi` (in memory, with configurable latency and errors). If `VITE_API_URL` is set, the real one is used; otherwise, the mock. This lets the demo run without a backend and keeps tests off the network.

**Business logic separated from the UI.** Budget calculations (`src/lib/budget.ts`) and validation (`src/lib/validation.ts`) are pure functions, tested on their own. Amounts are rounded to cents to avoid floating-point errors (`0.1 + 0.2`).

**State with `useReducer`.** A reducer typed as a discriminated union (`loading | error | ready`) makes inconsistent states impossible. Loading fires the three requests in parallel with `Promise.all`.

**Optimistic cancellation.** When you cancel, the request disappears instantly. If the server fails, it is restored in its position and the error is shown.

**Accessibility.** Semantic HTML, a `label` on every field, `aria-invalid` and `aria-describedby` on errors, `aria-live` for messages, progress bars with `role="progressbar"` and visible focus on every control.

## How I built it with AI

I used AI (Claude) as a pair programmer to:

- Propose the initial architecture and compare alternatives (for example, `useReducer` versus a state or data-fetching library).
- Generate edge cases for the tests: decimals, negative amounts or an exhausted budget.
- Review the accessibility of the forms.

<!-- TODO (Esti): add 1 or 2 concrete examples of something you changed or corrected from what the AI suggested, and why. It is what interviewers care about most. -->

## Run locally

```bash
npm install
npm run dev # http://localhost:5173/flex-benefits/
npm test # tests
npm run build # production build
```

To connect to a real backend, copy `.env.example` to `.env` and fill in `VITE_API_URL`.

## Structure

```
src/
├── api/ # BenefitsApi contract + HTTP and mock implementations
├── components/ # UI components
├── hooks/ # useDashboard: data loading and actions
├── lib/ # Pure logic: budget, validation, formatting
├── state/ # Dashboard reducer
└── App.tsx
```

## Next steps

- Month picker and yearly history.
- Move data loading to TanStack Query (caching, retries).
- End-to-end tests with Playwright.
