# Conlons Academy website + live admissions dashboard

A static website (no build step) connected to your Firebase project **conlons-academy**.
Applications, enquiries, partnership requests and fee requests are saved to Firebase Realtime Database and appear
**instantly** in the admin dashboard, with an on-screen alert, chime, bell badge and (optionally) a desktop notification.
Courses are managed from the dashboard and update the public site straight away.

## Admin dashboard
Open **`/admin/index.html`**, or use the **Staff login** button at the bottom of every page (and in the mobile "More" menu).
Sign-in and dashboard are one page: the dashboard does not exist in the page until Firebase confirms an authorised admin, and the database
rules refuse every read/change from anyone else, so there is nothing to "skip to".

Dashboard sections: Overview · Applications · Enquiries · Partnerships · Fee requests · **Curriculum** · Settings.

### Managing the curriculum
1. Dashboard → **Curriculum** → **Import the 14 built-in diplomas** (once). This copies DIP-01 to DIP-14 into Firebase.
2. **+ Add course**, or click any course to **edit** it (title, faculty, assessment, who it is for, outcomes, summative assessment, photo, and the weekly modules: add, remove, reorder).
3. **Delete course** removes it from the website.
Changes show on the programmes page, the home page and the application forms without republishing the site.
Before the import (or if Firebase is unreachable) the website shows its built-in list of 14 diplomas.
Course photo: paste any image address starting with `https://`. Leave it blank to use the faculty cover art.

## One-time Firebase setup (about 5 minutes), required before launch
In the Firebase console (https://console.firebase.google.com → project **conlons-academy**):

1. **Authentication → Get started → Sign-in method → Email/Password → Enable.**
2. **Authentication → Users → Add user:** `conlonsacademy@gmail.com` + a strong password. This is your dashboard login.
   Then **Authentication → Settings → User actions** → untick *Enable create (sign-up)*.
3. **Realtime Database → Rules:** replace everything with the contents of `database.rules.json` and click **Publish**.
   (If no database exists yet: Build → Realtime Database → Create database, then paste the rules.)
   **Republish these rules whenever you receive a new version of this file**: the curriculum manager needs the new `curriculum` rules.
4. **Authentication → Settings → Authorized domains:** add your live domain (e.g. `conlonsacademy.com`).
5. *(Recommended)* Google Cloud console → APIs & Services → Credentials → Browser key → **HTTP referrers** → add `https://conlonsacademy.com/*` and `https://conlons-academy.web.app/*`.

## Publish
**Firebase Hosting (recommended):** install Node.js, then in this folder run `npm i -g firebase-tools`, `firebase login`, `firebase deploy`.
**Any static host (cPanel, Netlify, …):** upload everything in this folder to the web root; HTTPS must be on.
`.htaccess` (Apache) and `_headers` (Netlify/Cloudflare) add the security headers.

## Test it
1. On the live site, submit the quick form on the home page.
2. Open `/admin/index.html`, sign in: the application is under **Applications**. Keep the dashboard open and submit another: a toast, chime and bell badge appear without refreshing.
3. Add a course under **Curriculum** and reload the programmes page.

## Mobile navigation
On phones and tablets (900px and below) a bottom bar gives quick access to Home, Courses, **Apply**, Handbook and **More**
(About, Partnerships, Contact, Privacy, call, WhatsApp, Staff login). Desktop keeps the top menu.

## E-mail copy of submissions (optional)
Each submission is also e-mailed to `conlonsacademy@gmail.com` via FormSubmit. The first one sends an activation e-mail; click *Activate* once.
Turn off with `notifyEmail: ""` in `js/firebase-config.js`. Dashboard alerts only work while a dashboard tab is open; the e-mail covers the rest.

## Adding another admin
Create the user in Authentication, then add the email in **both** `adminEmails` (`js/firebase-config.js`) and the rules (`database.rules.json`, then republish).

## Files
| Path | Purpose |
|---|---|
| `index.html`, `programmes.html`, `handbook.html`, `partnerships.html`, `about.html`, `apply.html`, `contact.html`, `privacy.html`, `404.html` | Public pages |
| `admin/index.html`, `admin/admin.js`, `admin/admin.css` | Sign-in + dashboard + curriculum manager |
| `css/style.css` | All public styles |
| `js/main.js` | Header, image fallbacks, hero slideshow, reveal, mobile More menu |
| `js/catalogue.js` | Programme filters, course dialog, live catalogue from Firebase |
| `js/programmes-data.js` | Built-in list of 14 diplomas (also used for the one-time import) |
| `js/forms.js` | Sends the forms to Firebase |
| `js/firebase-config.js` | Firebase settings, admin emails, notification e-mail |
| `js/pdf.js` | PDF copy of an application |
| `database.rules.json`, `firebase.json`, `.firebaserc` | Firebase rules and hosting |
| `assets/img/` | Crest, favicons and course cover art |

## Security notes
- Public visitors can only *create* records in the exact format the forms send; they cannot read, edit or delete anything. Only authorised admin emails can read inboxes or change the curriculum. Everyone can read the curriculum (it is public website content).
- Forms have a honeypot, a minimum-time check and a client-side rate limit; add Firebase App Check later for stronger anti-spam.
- Everything submitted is escaped before display in the dashboard; CSV exports neutralise spreadsheet formulas.

## Photos
Course and page photos load from Unsplash (free licence). If a course photo cannot load, a backup education photo is tried, then the course's faculty cover art is shown, so a course card is never blank.
