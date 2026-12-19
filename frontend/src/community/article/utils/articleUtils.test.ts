import { toSafeLinkHref } from "~community/article/utils/articleUtils";

describe("toSafeLinkHref", () => {
  it.each([
    ["https://example.com/page", "https://example.com/page"],
    ["  http://example.com  ", "http://example.com"],
    ["example.com/slow-web", "https://example.com/slow-web"],
    ["mailto:me@example.com", "mailto:me@example.com"],
    ["HTTPS://EXAMPLE.COM", "HTTPS://EXAMPLE.COM"]
  ])("keeps web and mail links: %s", (value, expected) => {
    expect(toSafeLinkHref(value)).toBe(expected);
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "file:///etc/passwd",
    "vbscript:msgbox",
    "https://exa mple.com",
    "",
    "   "
  ])("refuses %p", (value) => {
    expect(toSafeLinkHref(value)).toBeNull();
  });
});
