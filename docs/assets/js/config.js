/* Site configuration.
 * leadEndpoint — URL that receives lead forms as JSON (POST).
 *   Works with any backend that accepts JSON: your CRM webhook, a Google Apps Script,
 *   Make/Zapier/n8n webhook, Formspree, or a small proxy that forwards to a Telegram bot.
 *   While it is empty, leads are kept in the visitor's browser (localStorage) and the
 *   console shows a warning — set it before going live.
 */
window.FK_CONFIG = {
  leadEndpoint: '',
  // extra fields merged into every lead payload (e.g. a site id for the CRM)
  leadExtra: { site: '4kolesa.org' },
};
