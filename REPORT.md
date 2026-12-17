# Report – Automated Testing Pipeline

Team: Rahaf Al-Khatib (202310324) and Ruaa Saati (202310135)

## 1. Which defect did we find first, which test exposed it, and what was the fix?

We found both defects in the same pipeline run (run #1), because the unit tests run first and they caught both of them:

- **Zero quantity was accepted.** The test `zeroQuantityIsRejected` failed. The code checked `quantity < 0`, so a quantity of 0 was allowed and the customer was charged 0. The README says quantity must be greater than zero. **Fix:** changed the check to `quantity <= 0`.
- **The discount was applied at exactly 100.** The test `subtotalOfExactly100GetsNoDiscount` failed. The code used `subtotal >= 100`, so a subtotal of exactly 100 got 10% off. The README says the discount applies only when the subtotal is *greater than* 100. **Fix:** changed the check to `subtotal > 100`.

Result of run #1: `Tests run: 10, Failures: 1, Errors: 1`. After the fix (run #2) all 10 unit tests passed.

## 2. Which level gave feedback fastest, and which was slowest?

Times from the green run on GitHub Actions:

| Level | Whole job | The tests themselves |
| --- | --- | --- |
| Unit tests | 24 s | 16 s |
| API tests | 16 s | about 1 s (plus 7 s waiting for the backend to start) |
| UI tests | 45 s | about 2 s (plus 21 s to install Chromium and 10 s waiting for the backend) |

Unit tests gave the fastest useful answer: no server, no browser, just Java. UI tests were the slowest, mostly because of installing the browser and starting the backend, not because of the tests.

## 3. Why do the UI tests run last, and what would happen if we reversed the order?

UI tests are the slowest and most expensive level, so they should only run when the cheaper levels already passed. If a unit test fails, there is no point in starting a server and a browser.

If we reversed the order, every run would wait for the slow UI job first. When the code is good, the total time would be about the same, because the jobs run one after another anyway. But when the code is broken, we would wait about 45 seconds before finding out, instead of about 24 seconds, and we would waste time installing a browser for code that already fails at the unit level. We saw this in run #3: when we broke the POST endpoint, `api-tests` failed and `ui-tests` never started.

## 4. What did we have to change so the tests run on the pipeline and not only on our machine?

- Every job runs on a new, clean machine, so the API and UI jobs each have to start the backend themselves. They do not share it.
- The backend needs a few seconds to start, so we added a step that checks `http://localhost:8080` every 2 seconds and only then runs the tests. Without it, the tests would start before the server is ready.
- The pipeline machine has no browser, so the UI job installs Chromium with `npx playwright install --with-deps chromium`.
- The tests use `baseURL` from `playwright.config.ts` (`http://localhost:8080`), so there is no address in the tests that only works on one computer.
- We kept port 8080, because the pipeline expects it.

## 5. A test that failed for a reason we did not expect

`subtotalOfExactly100GetsNoDiscount` did not fail with a normal assertion message. It failed with a Mockito error called `PotentialStubbingProblem`. We had told the mock gateway to expect a charge of 100, but the buggy code charged 90 (it applied the discount). Mockito noticed the mock was called with a different amount than the one we set up, and stopped the test before our `assertEquals` was even reached. So the test still caught the bug, but as an "Error" and not a "Failure". After fixing the discount rule the amount was 100 again and the test passed.
