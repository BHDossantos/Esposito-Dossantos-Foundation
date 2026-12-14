# Store kit

Everything needed to list the Esposito–Dossantos Foundation app on the App Store
and Google Play, kept next to the code so it can be checked and pushed by script.

| Path | What it is |
| --- | --- |
| `fastlane/metadata/<locale>/` | App Store listing (fastlane deliver layout): `en-US`, `it` |
| `fastlane/metadata/android/<locale>/` | Google Play listing (fastlane supply layout): `en-US`, `it-IT` |
| `fastlane/metadata/review_information/notes.txt` | App Review notes |
| `screenshots/capture.mjs` | Playwright script that captures the live site at every store size |
| `scripts/check-listing.mjs` | Fails if any listing field is over its character limit |
| `scripts/place-screenshots.mjs` | Copies a screenshots artifact into the fastlane folders |
| `STORE-RELEASE.md` | The one command per platform to push text + screenshots |

Workflows: `.github/workflows/store-screenshots.yml` (no secrets; runs on PRs that
touch `store/`) and `.github/workflows/store-metadata.yml` (manual; needs the
owner's store keys as secrets; never uploads a build or submits).

The privacy, data-safety and age-rating answers are kept outside the repo in the
store kit folder because several need the owner's confirmation.
