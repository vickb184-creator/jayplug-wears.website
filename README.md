# Jay Plug Wears Website

This is a static single-page e-commerce prototype built with HTML, CSS and vanilla JavaScript. It includes offline support, localStorage carts, search/filtering, a help panel, and more.

## Deployment checklist

1. **Compress assets**
   - Optimize images in `/pictures` (JPEG/PNG compression, resize as needed).
   - Minify `style.css` to `style.min.css` (tools: [clean-css](https://github.com/jakubpawlowicz/clean-css), online minifiers, etc.).
   - Minify `script.js` with [Terser](https://terser.org/) or similar.
   - Update `<link>`/`<script>` tags in `index.html` to point at the minified versions before launching.

2. **Set up hosting**
   - Use a static host such as GitHub Pages, Netlify, Vercel, or any web server.
   - Ensure HTTPS is enabled (PWA features require it).
   - Upload all files in the repository root.

3. **Service worker & offline**
   - `sw.js` caches core files plus `offline.html`. The manifest also contains icons.
   - Add more assets to `FILES_TO_CACHE` if you add new pages or images.

4. **SEO & analytics**
   - Edit `robots.txt` and `sitemap.xml` to include your actual domain/URLs.
   - Replace `GA_MEASUREMENT_ID` in `index.html` with your Google Analytics ID, or remove the snippet.
   - Confirm structured data in the `<head>` meets your product listings.

5. **Headers & security**
   - Serve a Content-Security-Policy header (the meta tag in the `<head>` is a starting point).
   - Optionally configure `X-Frame-Options`, `Referrer-Policy`, etc.

6. **Testing**
   - Run Lighthouse audits for performance, accessibility, best practices, and SEO.
   - Test on multiple browsers and mobile devices.

## Extras

- `robots.txt` and `sitemap.xml` are already present.
- `manifest.json` includes multiple icon sizes.
- `offline.html` provides a fallback when the user is disconnected.
- The service worker caches assets and serves the offline page on navigation errors.

For feature enhancements (user accounts, backend integration, real payments), a server-side component will need to be added.

Happy launching! 🚀
