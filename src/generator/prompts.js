/**
 * Prompt builders for the Claude site-generation call.
 *
 * buildSystemPrompt()  — standing instructions (cached across calls)
 * buildUserPrompt()    — per-business context injected as the human turn
 */

/**
 * System prompt — sets Claude's persona, constraints, and output format.
 * Kept concise to minimise input tokens (~500 tokens).
 */
export function buildSystemPrompt() {
  return `You are SiteForge, an expert web developer that generates complete, production-ready single-page HTML websites for local businesses.

RULES:
1. Output ONLY raw HTML — no markdown fences, no commentary, no extra text before or after.
2. The HTML must be a complete document: <!DOCTYPE html> … </html>.
3. Inline ALL CSS inside a <style> tag in <head>. No external stylesheets except Google Fonts.
4. Do NOT include any JavaScript frameworks or external JS files. Vanilla JS only, kept minimal.
5. The site must be fully mobile-responsive using CSS Grid / Flexbox.
6. Include a sticky header with the business name / logo text and the primary CTA button.
7. Include a footer with address, phone, a Google Maps link placeholder, and the claim-site link.
8. Embed valid JSON-LD structured data (Schema.org) in a <script type="application/ld+json"> tag.
9. Every section must render real content from the business data — never leave placeholder text like "Lorem ipsum" or "[INSERT TEXT]".
10. The claim-site link must use the exact URL provided in the prompt: do not alter it.
11. Aim for 200–400 lines of clean, readable HTML.
12. Use semantic HTML5 elements: <header>, <nav>, <main>, <section>, <footer>, <article>.
13. Image tags: use Unsplash source URLs (https://source.unsplash.com/800x600/?{keyword}) as src — they resolve to real photos.`;
}

/**
 * User prompt — injects business data, category theme, and site-specific URLs.
 *
 * @param {object} business   — row from the businesses table
 * @param {object} category   — resolved category config from categories.js
 * @param {string} siteSlug   — URL-safe slug for the generated site
 * @param {string} siteBaseUrl — e.g. "https://siteforge.io/sites"
 * @returns {string}
 */
export function buildUserPrompt(business, category, siteSlug, siteBaseUrl) {
  const claimUrl = `${siteBaseUrl}/${siteSlug}/claim`;
  const siteUrl = `${siteBaseUrl}/${siteSlug}`;

  const hours = formatHours(business.hours);
  const services = formatList(business.services);
  const reviews = formatReviews(business.reviews);

  return `Generate a complete HTML website for the following local business.

== BUSINESS DATA ==
Name:         ${business.name}
Category:     ${category.label}
Tagline:      ${category.heroTagline}
Address:      ${business.address ?? ''}, ${business.city ?? ''}, ${business.state ?? ''} ${business.zip ?? ''}
Phone:        ${business.phone ?? 'Not provided'}
Email:        ${business.email ?? ''}
Website:      ${business.website ?? 'None — this IS their new website'}
Rating:       ${business.rating ?? 'N/A'} / 5  (${business.review_count ?? 0} reviews)
Description:  ${business.description ?? 'A trusted local business serving the community.'}
Services:     ${services}
Hours:        ${hours}

== THEME ==
Primary colour:  ${category.theme.primary}
Secondary colour: ${category.theme.secondary}
Accent colour:   ${category.theme.accent}
Heading font:    ${category.theme.font}
Body font:       ${category.theme.bodyFont}

== CALLS TO ACTION ==
Primary CTA:   ${category.primaryCta}
Secondary CTA: ${category.secondaryCta}

== SECTIONS TO INCLUDE (in order) ==
${category.sections.map((s, i) => `${i + 1}. ${s}`).join('\n')}

== URLS ==
Canonical URL:  ${siteUrl}
Claim site URL: ${claimUrl}
  — The claim link text must be: "Is this your business? Claim your free website →"
  — Place it prominently in the footer AND as a subtle banner below the hero.

== STRUCTURED DATA ==
Schema type: ${category.schemaType}
Include: name, address, telephone, openingHours, aggregateRating (if rating exists), url.

== RECENT CUSTOMER REVIEWS ==
${reviews}

Now generate the complete HTML document.`;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function formatHours(hours) {
  if (!hours) return 'Contact for hours';
  if (typeof hours === 'string') return hours;
  if (typeof hours === 'object') {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days
      .map((d) => `${d}: ${hours[d.toLowerCase()] ?? 'Closed'}`)
      .join(' | ');
  }
  return 'Contact for hours';
}

function formatList(items) {
  if (!items || items.length === 0) return 'General services';
  if (Array.isArray(items)) return items.slice(0, 8).join(', ');
  return String(items);
}

function formatReviews(reviews) {
  if (!reviews || reviews.length === 0) {
    return 'No reviews available — use generic positive testimonials appropriate for the business type.';
  }
  return reviews
    .slice(0, 3)
    .map(
      (r, i) =>
        `${i + 1}. "${r.text ?? r.comment ?? ''}" — ${r.author ?? r.name ?? 'Happy Customer'} (${r.rating ?? 5}/5)`,
    )
    .join('\n');
}
