# Data Inventory (draft for App Privacy, Data Safety and the Privacy Policy)

_Derived from the code on 2026-11-26 (`lib/db/src/schema/index.ts`, `artifacts/mobile/lib/*`, `artifacts/api-server/src/routes/*`). This is a factual inventory, not legal text. Re-check it whenever data handling changes, and have the privacy policy reviewed by someone qualified (COPPA applies because children sign in)._

## Collected and stored on our server

| Data | Whose | Purpose | Stored where | Notes |
| --- | --- | --- | --- | --- |
| Name, email, password (bcrypt hash) | Parent | Account, sign-in, password reset | `profiles` | Email is used to send reset and verification codes |
| Date the parent accepted the Terms of Use and Privacy Policy | Parent | Record of consent at sign-up | `profiles.terms_accepted_at` | |
| Child first name, age band, PIN (bcrypt hash) | Child (entered by parent) | Child profile and sign-in | `children`, `profiles` | No child email. Children cannot self-register |
| Family name, family code | Family | Linking parent and children | `families` | |
| Learning progress (courses, lessons, quiz scores, badges, assessment, challenges) | Parent and child | App functionality | `user_progress` | |
| Family technology agreement, including which children agreed (name and date) | Family | App functionality | `family_agreements` | Deleted with the family |
| Device name, platform, OS version, app version, capabilities, last sync time | Child/parent device | Showing parents which devices are linked and their status | `devices` | Device name may contain a person's name (e.g. "Sam's iPhone") |
| Digital Village foreground time, learning-completion events, heartbeats | Device | Parent dashboard, usage summaries | `device_events` | **Only the app's own usage.** No other apps, no browsing, no location |
| Restriction settings (bedtime, screen-time limit, web filter toggles, per-app rules) | Family / child / device | Parent controls | `family_policies`, `child_policies`, `device_restrictions`, `device_app_rules` | |
| Audit log (sign-ins, failed sign-ins, account changes) incl. IP address | Parent / child / support staff | Security and abuse prevention | `audit_log` | Deleted with the account |
| Subscription status, Stripe customer ID | Family | Billing | `subscriptions`, `profiles.subscription_tier` | |
| Coach message count per month | Family | Free-tier quota | `coach_usage` | **Message text is not stored on our server** |
| Screen-view request records (who asked, when, accepted/declined/ended) | Family | Consent record and audit | `screen_share_requests` | Deleted after 12 months. **The screen video itself is never stored** |
| Parent alert inbox (title and text of each alert, which can include a child's first name, device name and course title) | Family | Shows parents past alerts in the app | `parent_alerts` | Deleted after 12 months |
| Push token (parents who turn alerts on) | Parent device | Sending family alerts | `devices.push_token` | Removed on logout, when a child signs in on that phone, when alerts are turned off, or when the OS reports the app uninstalled |

## Kept only on the device

- AI Coach conversation history (AsyncStorage, per user).
- Cached account/progress data for offline use (AsyncStorage).
- Session token (iOS/Android keychain via SecureStore).
- Screen Time (Family Controls) selections and schedules (Apple's frameworks keep these on the device; they are not uploaded).

## Shared with third parties (processors)

| Service | What it receives | Why |
| --- | --- | --- |
| Anthropic (Claude API) | Text of AI Coach messages, sent from our server. **Parents only**: child accounts cannot use the Coach | Generating coach replies. No account identifiers are sent |
| RevenueCat | Family ID (as the app user ID), purchase receipts | In-app subscriptions |
| Apple App Store / Google Play | Purchase transactions | Payments |
| Stripe | Parent email, family ID (metadata) | Web subscriptions only |
| LiveKit Cloud | Live video of a child's screen while the child is sharing; parent and child first names and account IDs as participant labels | Live screen viewing (only after the child accepts each request). Relayed in real time, never recorded (no LiveKit recording/egress is used) |
| Expo push service → Apple (APNs) / Google (FCM) | Parent push token; alert text, which can include a child's first name, device name, and course/challenge title | Delivering parent alerts |
| Email provider (SMTP) | Parent email address, reset/verification codes, weekly digest content | Transactional email |
| Hosting/database provider | All server data above | Infrastructure |

**Not used:** advertising SDKs, third-party analytics, tracking across apps or websites (answer "No tracking" in App Store Connect), location, contacts, photos, microphone, camera.

**Live screen viewing:** a child's screen can contain anything (messages, photos, other people's information). It is shown live to the family's parents only after the child accepts, for at most 15 minutes, and is never stored. For App Privacy / Data Safety, declare it as user content (other user content, "screen content viewed live, not stored"), linked to the user, used for app functionality, not tracking.

## Retention and deletion

- **Account deletion** (Profile → Delete Account, or on request) removes the parent, the family, every child profile, devices, events, policies, progress, agreement, subscription records, sessions and audit rows. It also cancels the Stripe subscription. App Store and Play subscriptions must be cancelled by the user in store settings.
- A parent can remove an individual child (and that child's data) from the Family tab.
- **Automatic retention** (decided 2026-11-26; daily job `api-server/src/lib/retention.ts`): device check-ins (heartbeats) 30 days; other device activity and blocked-app events 12 months; security/audit log including IP addresses 12 months; expired sessions and one-time codes removed. Accounts, progress, policies and agreements are kept until the parent deletes the account.

## Store questionnaire hints

**Apple App Privacy.** Data linked to the user:
- Contact Info: name, email
- User Content: agreement, coach messages processed but not retained by us
- Identifiers: user/family ID
- Usage Data: product interaction (learning progress, app time)
- Diagnostics: none collected beyond server logs
- Purchases: purchase history

Tracking: no.

**Google Data Safety:**
- Collected: personal info (name, email), app activity (app interactions), app info and performance (none beyond logs), device or other IDs (app-generated device ID).
- Encrypted in transit: yes (HTTPS).
- Users can request deletion: yes (in-app).
- Shared with third parties: only processors acting on our behalf, which Google does not count as "sharing". Confirm for Anthropic per Google's definitions.
