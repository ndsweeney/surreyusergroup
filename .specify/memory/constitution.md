<!--
Sync Impact Report - v1.0.0:
- Version change: New → 1.0.0 (Initial constitution for static video hosting platform)
- Added sections: All core principles for static site development
- Templates requiring updates: ✅ plan-template.md, ✅ spec-template.md, ✅ tasks-template.md verified
- Follow-up TODOs: None - all placeholders filled
-->

# Surrey User Group Video Platform Constitution

## Core Principles

### I. Static-First Architecture
All content MUST be served as static files with no server-side processing required. Video hosting relies on external CDN/platforms (YouTube, Vimeo) with embedded players only. E-commerce functionality (popcorn/sweets sales) MUST integrate with external payment processors via client-side JavaScript. No databases, APIs, or dynamic server components allowed in core platform.

**Rationale**: Ensures maximum performance, minimal hosting costs, easy deployment, and high availability without complex infrastructure management.

### II. Progressive Enhancement
Base functionality MUST work without JavaScript enabled. Navigation between pages (Home, About, Video, Reviews) MUST function with standard HTML links. Pagination MUST work with URL parameters and page refreshes. JavaScript enhancements (video players, cart functionality, filtering) are layered on top of working HTML foundation.

**Rationale**: Guarantees accessibility, SEO compatibility, and graceful degradation across all devices and connection speeds.

### III. Content Organization Standards
Video content MUST be organized with consistent metadata (title, description, duration, tags, thumbnail). Each video requires associated review/rating data stored in structured format (JSON/YAML). Pagination MUST display consistent number of items per page (12-24 videos recommended). All content updates require regeneration of static files.

**Rationale**: Ensures scalable content management, consistent user experience, and maintainable site structure as content library grows.

### IV. Performance-First Design
Page load times MUST remain under 3 seconds on 3G connections. Images MUST use responsive formats with lazy loading. Video thumbnails MUST be optimized and appropriately sized. CSS and JavaScript MUST be minified and concatenated. No external dependencies that block rendering.

**Rationale**: Critical for user engagement and conversion in e-commerce scenarios, especially for users with limited bandwidth.

### V. Mobile-First Responsive Design
All layouts MUST be designed mobile-first with progressive enhancement for larger screens. Touch-friendly navigation with minimum 44px touch targets. Video players MUST be responsive and work on mobile devices. Shopping cart functionality MUST be optimized for mobile checkout flows.

**Rationale**: Majority of video consumption and impulse purchases happen on mobile devices.

## Technology Constraints

Static site generators MUST be used (Jekyll, Hugo, Gatsby, Next.js static export, or similar). HTML5 semantic markup MUST be used throughout. CSS Grid/Flexbox MUST be used for layouts, no CSS frameworks that add unnecessary bloat. Video embedding MUST use platform-native players (YouTube iframe, Vimeo player) with proper privacy settings. Payment processing MUST integrate with established providers (Stripe, PayPal) via secure client-side integration.

## Quality Standards

All pages MUST pass HTML5 validation. Lighthouse performance scores MUST exceed 90 for mobile and desktop. All interactive elements MUST be keyboard accessible. Color contrast MUST meet WCAG 2.1 AA standards. Cross-browser testing MUST include Chrome, Firefox, Safari, and Edge latest versions. E-commerce flows MUST be tested on real mobile devices.

## Governance

This constitution supersedes all other development practices and design decisions. All feature specifications MUST demonstrate compliance with static-first architecture. Performance budgets MUST be enforced before deployment. Any dynamic functionality proposals MUST provide clear justification for complexity addition and alternative static solutions evaluation.

All pull requests MUST verify:
- Static generation compatibility
- Performance impact assessment  
- Mobile responsiveness validation
- Accessibility compliance check

**Version**: 1.0.0 | **Ratified**: 2025-09-23 | **Last Amended**: 2025-09-23