# Store release: pushing listing text and screenshots

This pushes the store listing (text + screenshots) only. It never uploads a
build and never submits for review. Builds are made with `codemagic.yaml`
(see `docs/MOBILE_READINESS.md`); submitting is done by Bruno in the consoles.

## Before the first push (Bruno, once)

1. App Store Connect: create the app record for bundle id
   `org.espositodossantosfoundation.app`, then create an App Store Connect API key
   (Users and Access > Integrations, role App Manager) and add three repository
   secrets: `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (the .p8 file contents).
2. Google Play Console: create the app, upload the first signed AAB to a testing
   track by hand (Play needs one build before the API can edit the listing),
   create a service account with "Edit store listing" permission and add its JSON
   key as the secret `PLAY_SERVICE_ACCOUNT_JSON`.
3. Look at the screenshots from a green **Store screenshots** run and note its run id
   (the number in the run's URL).
4. Pick the donation paragraph for `fastlane/metadata/review_information/notes.txt`
   (see the store kit's review notes) once the donation question is settled.

## The commands

iOS (App Store Connect):

```sh
gh workflow run store-metadata.yml -f platform=ios -f screenshots_run_id=<RUN_ID> -f app_version=1.0.0
```

Android (Google Play):

```sh
gh workflow run store-metadata.yml -f platform=android -f screenshots_run_id=<RUN_ID>
```

Same thing from a laptop, with fastlane installed and the keys in your home folder
(never in this repo):

```sh
node store/scripts/place-screenshots.mjs <unzipped store-screenshots artifact>
fastlane deliver --api_key_path ~/asc-api-key.json --app_identifier org.espositodossantosfoundation.app --app_version 1.0.0 --metadata_path store/fastlane/metadata --screenshots_path store/fastlane/screenshots --skip_binary_upload true --overwrite_screenshots true --submit_for_review false --run_precheck_before_submit false --force true
fastlane supply --json_key ~/play-service-account.json --package_name org.espositodossantosfoundation.app --metadata_path store/fastlane/metadata/android --skip_upload_apk true --skip_upload_aab true --skip_upload_changelogs true
```

## Not covered by these commands (done by hand in the consoles)

- App Privacy answers (App Store Connect) and Data safety form (Play Console).
- Age rating questionnaire (Apple) and content rating / IARC questionnaire (Play).
- Play target audience, ads declaration, app access, news app and government app answers.
- Pricing (free), availability, and the App Review contact name, phone and email.
- Uploading builds and pressing Submit.

## Regenerating screenshots

Run **Store screenshots** from the Actions tab (it also runs on any pull request
that touches `store/`). It captures the live site at every store size in English
and Italian, checks the pixel sizes, and uploads the `store-screenshots`
artifact. Screens that show the Rome benefit are named `*-CHECK-EVENT-TEXT.png`
and are never placed for upload.
