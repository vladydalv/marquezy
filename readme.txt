=== Marquezy – Marquee Block & Announcement Bar ===
Contributors: wpspacenerd, freemius
Donate link: https://www.spacenerd.space/
Tags: marquee, announcement bar, ticker, scrolling text, shortcode
Requires at least: 6.3
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Announcement bar, Marquee block and shortcode builder: 1–3 seamless scrolling rows — straight, tilted or crossed.

== Description ==

Marquezy adds seamless scrolling text to your site — as an announcement bar (below the header, at the very top or at the bottom of the screen), as a block, or as a shortcode for page builders. The loop is pure CSS: no jumps, no rewinds, and nothing runs while it is out of view.

= Announcement bar =

Configured on **Settings → Marquezy**, with a live preview.

* **Phrases** — a numbered list; each phrase has its own field with bold, italic and links (with a search of your pages). Enter adds the next phrase.
* **Where to show** — entire site, only on selected pages, everywhere except selected pages, or only where you place it yourself. Conditions: specific pages and posts, post types, categories/tags/terms and special pages (front page, blog, archives, search, 404).
* **Sticky modes** — scrolls with the content, always visible, or "smart" (follows a header that hides on scroll).
* **Mobile** — show on all devices, desktop only or mobile only; own font size, height, padding, separator size and speed on phones.
* **Placement** — below the header, above it at the very top of the page, or fixed to the bottom of the screen. Below the header, block themes get the bar on the server (no layout shift); classic themes after the detected header or a CSS selector of your choice.
* **Schedule** — a start and an end date; write `{countdown}` in a phrase to show the time left until the end. Checked in the browser too, so cached pages follow the clock.
* Close button (remembered per content — a new announcement shows again), optional pause button, hide on mobile with a custom breakpoint and a separate mobile font size.

= Marquee block =

* Own rows (1–3) or the announcement bar.
* **Straight, tilted or crossed** — tilt up to 10°; two crossed rows with an adjustable crossing point.
* Direction per row — by default left / right / left.
* Every phrase is a regular paragraph; colors, font size and padding use the editor's own controls; optional drop shadow per row.
* **Logo strips** — add Image or Gallery blocks to a row: every image becomes a logo at one height, optionally in grayscale until hovered.
* Fade out at the edges, and an own speed on mobile.
* Animated preview right in the editor.

= Shortcode builder =

For page builders (Elementor, Divi, WPBakery…) and the Classic editor. Build a marquee with the same options as the block and a live preview, save it and paste `[marquezy id="3"]` anywhere. `[marquezy]` without an id shows the announcement bar. Each shortcode can have a close button, show on all devices, desktop only or mobile only, and use its own speed, font size, padding and separator size on phones.

= Light and accessible =

* Plain CSS animation driven by a tiny script; no jQuery, no external libraries.
* Pauses on hover, on keyboard focus and when scrolled out of view; respects "reduce motion".
* Optional pause button (WCAG 2.2.2); duplicated copies are hidden from screen readers and the keyboard.

= Multilingual =

Phrases per language for WPML, Polylang and TranslatePress, with a fallback to the first language that has phrases.

= Marquezy Pro =

Everything above is free. Marquezy Pro (Settings → Marquezy → Pro) adds:

* more announcement bars with priorities;
* audience rules: logged-in or logged-out visitors, roles, campaign links, WooCommerce cart;
* schedule by hours and a message after the end;
* dynamic phrases: latest posts or products, amount left until free shipping;
* view limits per visitor;
* schedule, audience and scroll-driven motion for the Marquee block;
* phrases on mobile: shorter text for phones, for the bars and every shortcode row.

[Compare plans and prices](https://www.spacenerd.space/marquezy/#pricing)

== Installation ==

1. In your dashboard, go to Plugins → Add New, search for "Marquezy" and click Install, then Activate.
2. Go to **Settings → Marquezy**: add phrases, choose where the bar appears and adjust its look.
3. For more marquees add the **Marquee** block, or build one on the **Shortcodes** tab.

== Frequently Asked Questions ==

= Does it work with page builders? =

Yes. Build a marquee on Settings → Marquezy → Shortcodes and paste its shortcode into any text or shortcode widget. Rows added to the page later (builder previews, popups, AJAX content) start automatically.

= Can I show the announcement bar only on some pages? =

Yes — choose "Only on selected pages" or "Everywhere except selected pages" and pick pages, post types, terms or special pages. With "Only where the Marquee block is placed" nothing is added automatically; use the block (source: announcement bar) or the `[marquezy]` shortcode.

= Can I change the starting colors of new rows? =

Yes, with the `marquezy_row_presets` filter — an array of `[ 'bg' => …, 'text' => … ]` for rows 1–3.

= Will removing the plugin leave anything in my database? =

No. Uninstalling deletes the plugin's options (bar settings and saved shortcodes). Blocks and shortcodes in your posts stay as they are.

== External services ==

Marquezy uses the [Freemius](https://freemius.com/) SDK for licensing and updates of the premium version. Nothing is sent unless you agree on the opt-in screen (you can skip it and the plugin works the same) or buy and activate a license. With your consent Freemius receives basic site and environment data (site URL, WordPress and PHP versions, plugin version, your name and email). [Terms](https://freemius.com/product/opt-in/47951/marquezy/), [Privacy Policy](https://freemius.com/privacy/).

== Screenshots ==

1. Settings → Marquezy: phrases with bold, italic and links, and a live preview of the announcement bar.
2. Where to show: the entire site, only on selected pages, everywhere except them, or only where you place the block.
3. The Marquee block: 1–3 rows of your own, each phrase a regular paragraph with the editor's own colour and typography controls.
4. Shortcode builder: the same options as the block, with a tilted two-row layout and a live preview.
5. Crossed layout: two rows crossing, with an adjustable crossing point.

== Changelog ==

= 1.2.0 =
* New: position of the announcement bar — below the header, at the very top of the page, or fixed to the bottom of the screen (Settings → Marquezy → Position & behavior).
* New: close button for shortcodes (optional, per shortcode); closing is remembered like the bar's.
* New: devices — the bar and each shortcode can show on all devices, desktop only or mobile only ("Hide on mobile" becomes "Desktop only").
* New: mobile settings — font size, height, padding, separator size and speed on phones, for the bar and the shortcodes.
* New in Pro: phrases on mobile for the bars and the shortcode rows.
* Fixed: copying a whole phrase on the settings page put nothing on the clipboard.

= 1.1.0 =
* New: Marquezy Pro, the optional premium version (Settings → Marquezy → Pro). Everything from 1.0.0 stays free.
* New: schedule for the announcement bar — start and end date, and a `{countdown}` placeholder that shows the time left.
* Improved: right-to-left sites, and visitors who prefer reduced motion (the line can be scrolled by hand instead of being cut off).
* New: Tools tab — export and import all settings as a JSON file.
* New: logo strips in the Marquee block — Image and Gallery blocks in a row become logos at one height, optionally grayscale until hovered.
* New: Marquee block — fade out at the edges, own speed on mobile.
* New: images in phrases line up at one height.
* New: extension points for add-ons — more bars, extra bar settings, row phrases, preview and settings-page hooks.
* Each bar remembers its own "closed" state.

= 1.0.0 =
* Initial release.
