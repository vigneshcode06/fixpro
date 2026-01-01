## Packages
framer-motion | Smooth page transitions and complex animations
recharts | Admin dashboard analytics and charts
lucide-react | Beautiful, consistent iconography
clsx | Conditional class merging
tailwind-merge | Conflict-free class merging
react-hook-form | Performant form state management
@hookform/resolvers | Zod validation integration for forms
date-fns | Date formatting

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  body: ["var(--font-body)"],
}
Authentication uses cookie-based sessions (credentials: "include")
Images are currently text URLs - no file upload UI needed yet
