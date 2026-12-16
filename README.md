# Vista Hub

Standalone Next.js App Router project. Node 22.13+ and npm are required.

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production preview, run `npm run build` and then `npm start`.

## Enquiries

Configure the server variables from `.env.example` in `.env.local` or in the Vercel project settings. Keep secrets out of client code.

- `VISTA_HUB_LEAD_WEBHOOK_URL` is the HTTPS receiver for Vista Hub enquiries.
- `VISTA_HUB_LEAD_TOKEN` is optional and sent as a bearer token.

The form sends JSON to `/api/lead`. The server validates the fields and forwards name, email, international phone, country, calling_code, interest, role, project_interest, form_source, source, message and created_at. The source retains campaign parameters on same-host referrals. The receiver should send a 2xx response for accepted enquiries and an error status on failure.

Without a webhook, the API returns 503 and the form offers a retry or phone call. Enquiries are not stored locally. The timed lead popup is deferred.

## Verify

```sh
npx playwright install chromium --only-shell
npm run check
npm run build
npm test
```

The tests use loopback ports 3376 and 3377 and a local test receiver. Set `VH_CHROMIUM` to an existing Chromium executable to use it instead of installing a browser. Preview screenshots are in `previews/`.

## Layout

- `app/` contains the statically rendered homepage and the server-side lead route.
- `components/` contains the page sections, enquiry form, dialogs and interaction loader.
- `motion/` contains the animation controllers, map camera and route geometry. The map uses local imagery and recorded roads. Drive times are estimates.
- `lib/` contains destination metadata, country data and enquiry rules. Destination order matches `motion/roads.json`.
- `styles/` contains section styles using the approved `vh-` prefix. `styles/base.css` defines shared colours and typography.
- `public/` contains local images, attribution and fonts.

For Vercel, use this directory as the project root and the Next.js preset. The API requires a server runtime. Configure the webhook before accepting public leads.

## Amenities slider

The active gallery uses an original WebGL dissolve inspired by [Morph Gallery](https://21st.dev/@kedhareswer/components/morph-gallery). It uses the site's existing layout, captions and navigation. It falls back to a cross-fade without WebGL and an immediate swap with reduced motion.

To switch back to the previous slider, change the dynamic import for `.vh-motion` in `components/Interactions.tsx` from `../motion/morph-gallery` to `../motion/amenities`. Both controllers read `lib/amenities.json`. The original files and their photos are also archived in `backups/amenities-original.zip`.
