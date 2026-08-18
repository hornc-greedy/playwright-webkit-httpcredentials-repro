# WebKit replaces a request's own Authorization header with httpCredentials

Minimal Playwright Test project for
[microsoft/playwright](https://github.com/microsoft/playwright/issues).

A context is created with `httpCredentials`, the page loads a Basic-auth protected route,
then calls `fetch("/api")` with its own `Authorization: Bearer my-own-app-token`. The
server echoes back the header it received. Chromium sends the page's header, WebKit sends
the Basic credentials instead.

Pinned to `@playwright/test@1.62.1`, which ships WebKit build 2336.

## Run

```bash
npm install
npx playwright install chromium webkit
npx playwright test --project=chromium --project=webkit
```

Or in the official image, without installing anything locally:

```bash
docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.62.1-noble \
  bash -c "npm i -D @playwright/test@1.62.1 && npx playwright test --project=chromium --project=webkit"
```

## Result

```
  ✓  1 [chromium] › tests/httpcredentials-overwrite.spec.ts:5:5 (55ms)
  ✘  2 [webkit] › tests/httpcredentials-overwrite.spec.ts:5:5 (114ms)

    Expected: "Bearer my-own-app-token"
    Received: "Basic dXNlcjpwYXNz"
```

Reproduced on macOS 26.5.2 and on Linux in `mcr.microsoft.com/playwright:v1.62.1-noble`.

## Files

- `tests/httpcredentials-overwrite.spec.ts` - server, context with `httpCredentials`, the fetch
- `playwright.config.ts` - chromium and webkit projects only
