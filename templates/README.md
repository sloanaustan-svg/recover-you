# Recover-You V3 articles

The published pages are ordinary HTML. They work from the desktop and on the site without a build, framework or server. The three examples are attachment.html, what-is-trauma.html and toxic-stress.html.

## Start a new page

From the site root, use Node to make an editable file. For example

    node templates/new-article.cjs your-slug "Your title" images/webp/wit-hero.webp "A short plain-text description."

Choose an existing image and an unused lowercase slug. The command reads the current site header, analytics, menu, footer and privacy controls from what-is-trauma.html. It fills in the title, metadata, canonical address, article schema and hero. It refuses to overwrite any file. Replace bracketed copy, links and the sample image. Remove unused sections and their hero links. Update site navigation and the sitemap when ready for publication.

For a conversion, keep the original page until the draft is reviewed. Start from v3-article.html inside #smooth-content, preserving the existing page URL, IDs, content-specific scripts, downloads, event names, footer and site shell. Load assets/css/ry-v3.css after the existing article styles and assets/js/ry-v3.js after theme.js. Replace any old reading-progress script. The generator is optional.

## Keep the voice

- Read the whole source first. Save Austan’s first-person passages, language, humour, uncertainty and personal photographs. Keep the detail that would be lost in a generic summary. Never invent a memory, diagnosis, family detail or quote.
- Lead with a specific experience when it serves the topic. Explain the idea early. Mark imagined scenes clearly. Give readers space to disagree or leave a connection open.
- Aim for a short main read. Keep original lines that matter even if the page runs longer. Put mechanisms, study limits and primary sources in native details elements. Separate personal interpretations from findings about groups.
- Retain relevant media, tools, real downloads and related links. Label older versions when they differ. Check image and PDF filename case, event tracking and the original creator’s credit.

## ITQ and ACE questionnaires

Austan includes these because a doctor or therapist may offer them. Give readers a chance to understand them before an appointment. Keep participation optional. Put the limits in plain sight before the questions and repeat them beside the results, including in print or downloadable versions when revised.

- A person is more than the sum of ten or twenty answers. Ask what the form missed, how daily life is affected and what help the person wants. A low result never disqualifies someone from support. A high one cannot establish a history, identity or future.
- Both tools are useful in research across groups. Keep the distinction clear when discussing individual use.
- The ten-category ACE count describes exposure. Average group risks differ, but it predicts individual outcomes poorly. Avoid labelling a reader high or low risk or predicting their health from a total. Review both aces-high.html and the results in assets/js/ry-ace-test.js during its V3 conversion.
- The full adult ITQ has 12 symptom items and six impact items. It can inform individual assessment, with provisional results that need clinical context. The shorter reflection on what-is-cptsd.html omits impact items. Its six averages are illustrations only. Avoid severity tiers, diagnostic cutoffs and ranking what someone should address first.
- Preserve privacy and clear controls. Never put responses into analytics, URLs or storage. Keep a clear way to continue reading without answering.

Sources include [individual versus group prediction for ACE scores](https://jamanetwork.com/journals/jamapediatrics/fullarticle/2775420), the [official ITQ](https://www.traumameasuresglobal.com/ptsd) and [clinical assessment guidance](https://www.ptsd.va.gov/professional/treat/txessentials/complex_ptsd_assessment.asp).

## Reuse the layout

- Use one article.v3 and one h1. The header accepts --v3-crop, --v3-mobile-crop, --v3-mobile-space, --v3-title-size and --v3-mobile-title. Keep background-image in the inline style, with var(--v3-overlay) before the local image URL. Use em in a heading for a red accent.
- Combine v3-wrap, v3-section, v3-grid and v3-media for a centred, responsive split. Use v3-narrow for memoir, v3-aside for context and v3-quote with v3-callout for emphasis. Keep page-specific styles scoped. The table scene and the two houses are examples of custom features.
- The shared script handles keyboard focus after jumps, reading progress, print and restoring the open research panels. Keep the original reading-progress and reading-progress-fill IDs. The data-v3-print button starts hidden. Use v3-screen for screen-only extras.

## Preserve motion and interactions

Before changing a page, inventory its canvases, SVGs, videos, controls, animation hooks and scripts. Keep the original files and initialization order for features that carry over. Don’t replace an interactive tool with a screenshot.

- For the opening curtain, keep the existing sk__master-curtain block before the menu and update its title. The site theme animates it. Attachment shows this option.
- Drifting ash uses a ry-ashfield wrapper, a ry-ash-canvas and ry-ash.js. Put the content in a direct child section. Remove both wrapper and script when unused.
- Scroll reveals use ry-reveal, data-reveal="up" and optional style="--i:1" for stagger. Load ry-reveal.js before dependent widgets. Keep long prose visible without motion.
- The workbook in attachment.html uses ry-attachment.css and ry-preview.js after ry-reveal.js. Match each tab ID and aria-controls with a panel, give each group unique IDs and keep a direct PDF link. Other pages may have their own comparison sliders, timelines or assessments. Keep their own markup, CSS and scripts.
- Check the page at phone and desktop widths. Test keyboard tabs, jumps, print, reduced motion, end-of-page links and downloads. Check that once-only reveals do not leave text hidden. Confirm each statement in the first person can be traced to the author’s own account.
