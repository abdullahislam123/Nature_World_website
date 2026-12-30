# Project Rules: NatureWorlds Web App

## Architecture & File Boundaries
- **Shared Components:** `Navbar.jsx`, `Footer.jsx`, and `MainLayout.jsx` are global. **NEVER** modify them unless explicitly instructed.
- **Reusable UI:** Put small widgets (like `NotificationsDropdown.jsx`, XP pills, modals) inside `src/components/ui/`.
- **Pages:** Every Figma screen must be built as a standalone file inside `src/pages/`.
- **Isolation:** When building or editing a specific page, **only touch that page's file** and `App.jsx` (if adding a new route).

## Coding Rules
- When building or editing a specific page, **only touch that page's file** and `App.jsx` (if adding a new route).
- Do not overwrite or refactor existing pages.
- Match exact dimensions, border radii, shadows, and colors provided from Figma.

## Styling Rules
- **Tailwind CSS Only:** Use Tailwind utility classes exclusively. Do NOT create separate `.css` files for components or pages.
- **Design Tokens:** Store all custom Figma hex colors and font families inside `@theme` in `src/styles/global.css`.

