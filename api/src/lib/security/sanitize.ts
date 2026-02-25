import sanitizeHtml from 'sanitize-html'

export const sanitizeFreeText = (input: string) =>
  sanitizeHtml(input, {
    allowedTags: [],
    allowedAttributes: {},
  }).trim()
