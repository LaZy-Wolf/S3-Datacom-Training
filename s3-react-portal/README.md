# S3 Datacom Solutions training demo

Open this folder in VS Code. Run `npm run dev` in its terminal. Vite opens the running site in Google Chrome and prints the address. It starts at port 5180 and selects the next available port when necessary. Press Ctrl+C to stop it.

Dependencies are installed in this workspace. On a fresh copy, run `npm ci` first. Use Node.js 22.12 or newer.

The site opens on a public landing page. Sign in to access Home, Solutions, About, Careers, and Contact. Login and registration show a branding-only header. The demo account uses username `user` and password `123`. The demo session and newly registered accounts are held in memory until the tab is refreshed or closed. Use sample data in registration.

- `src/App.jsx` chooses which page to show.
- `src/SiteLayout.jsx` contains the shared header, navigation, and footer.
- `src/Landing.jsx` contains the public landing page.
- `src/Home.jsx` contains the homepage. Its background image is set in `src/styles.css`.
- `src/PortalPages.jsx` contains the Solutions, About, Careers, and Contact views.
- `src/AccountPage.jsx` contains the Login and Register forms.

The views use hash links in one React application. The company details are paraphrased from the [official website](https://www.s3datacomsolutions.com/). Contact and application links lead to official pages. The illustrations are stored in `src/assets`.

To test a production build, run `npm run build` and then `npm run preview`. On Vercel, use the Vite framework preset and the `dist` output directory.

[Live Vercel demo](https://s3-datacom-training-demo.vercel.app/)
