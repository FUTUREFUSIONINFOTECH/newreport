<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/e26a6add-5a9e-4a87-9618-0acbef5ba5e1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`


## Latest requested feature updates

- Date-based news browsing in the mobile feed.
- Like, comment, and share-app-link actions on mobile news cards.
- Separate Audio and Video tabs under Media.
- News attachments in mobile news submission.
- My News status, rejection reasons, reward amount, and customer notifications.
- Customer wallet balance and withdrawal request demo.
- Reporter enquiry form, document request/upload flow, and Super Admin verification.
- Per-story customer/reporter reward amounts with default reward rates in moderation.
- News reward wallet credits after Super Admin approval.
- Monthly and yearly subscription selection (yearly price uses 10 monthly payments).
- Sponsor image/video/text creative type, uploaded creative, campaign days, per-ad display seconds, and ad editing.
- Super Admin can edit published news content.

## Demo limitations

This project is a front-end demonstration. The updated flows use browser `localStorage` and in-browser file data URLs. They do not yet provide secure server-side authentication, cloud file storage, payment gateway settlement, bank verification, or real withdrawal processing. Before production release, connect these flows to authenticated backend APIs, secure object storage, payment-provider webhooks, and an auditable wallet ledger. The reward and subscription amounts currently act as demo values configured in the UI.


## Latest UI updates

- Replaced the mobile app top-right profile shortcut with a notifications bell and unread count.
- Replaced the mobile bottom Upload tab with Ads; bottom navigation is now Feed, Media, Ads, My News, and Profile.
- Moved News Upload under Profile → Settings.
- Added an Ads page listing all advertisements (active and inactive), with image/video/text creative, sponsor details, and contact action.
- Replaced the desktop monitor-frame website preview with a responsive web application layout using the shared app context. The web app includes Feed, Media, Ads, My News, Profile, and Notifications.

Run `npm install` and `npm run dev` to preview locally, or `npm run build` to create a fresh production build.
