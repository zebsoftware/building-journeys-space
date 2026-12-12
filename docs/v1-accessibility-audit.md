# V1 accessibility source review

Changes: focusable main landmark and skip link target; keyboard Escape handling and focus return for mobile navigation; narrow header sizing; theme, search and sort selected-state announcements; live result statuses; reduced-motion CSS; newsletter contrast token and consent label size.

Browser verification still required: keyboard-only navigation, mobile widths 320/375/768, zoom at 200%, dark/light contrast, screen-reader checks, authenticated editor and admin flows. Run axe or Lighthouse in an actual browser. This source review does not certify WCAG compliance.

Database optimization was applied separately: five foreign-key indexes and 21 auth.uid policy expression rewrites, preserving original policy predicates. No unused indexes were removed.
