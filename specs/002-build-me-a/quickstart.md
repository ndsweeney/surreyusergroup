# Quickstart Guide: Static Blockbuster Video Platform

## Development Setup

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Text editor or IDE (VS Code recommended)
- Local web server (optional but recommended for testing)
- Git for version control

### Local Development Setup

1. **Clone and Setup**
   ```bash
   git checkout 002-build-me-a
   cd surreyusergroup
   ```

2. **Directory Structure Creation**
   ```bash
   mkdir -p public/{css,js,data,images/{thumbnails,branding,ui},assets/{fonts,icons}}
   mkdir -p tests/{html-validation,performance,accessibility,cross-browser}
   ```

3. **Start Local Server** (choose one option)
   ```bash
   # Python 3
   cd public && python -m http.server 8000
   
   # Node.js (if available)
   cd public && npx serve .
   
   # VS Code Live Server extension
   # Right-click on public/index.html → "Open with Live Server"
   ```

4. **Open in Browser**
   Navigate to `http://localhost:8000`

## Quick Feature Validation

### 1. Homepage Test (Constitutional Compliance)
**Verify**: Static-first architecture with blockbuster styling
- [ ] Page loads in under 3 seconds
- [ ] Navigation works without JavaScript
- [ ] Mobile-responsive layout (test on phone/tablet)
- [ ] Semantic HTML5 structure
- [ ] Dark theme with gold accents

**Test URL**: `http://localhost:8000/`

### 2. Podcast Listings Test
**Verify**: Content organization and pagination
- [ ] Displays 12-24 podcasts per page
- [ ] Pagination uses URL parameters (`podcasts-page-2.html`)
- [ ] Each podcast shows title, description, duration
- [ ] Thumbnail images with lazy loading
- [ ] Filter/sort functionality works

**Test URL**: `http://localhost:8000/podcasts.html`

### 3. Progressive Enhancement Test
**Verify**: Works without JavaScript, enhanced with JavaScript

**No-JS Test** (disable JavaScript in browser):
- [ ] Navigation between pages works
- [ ] Pagination links function
- [ ] Content displays correctly
- [ ] Forms submit properly

**With-JS Test** (enable JavaScript):
- [ ] Smooth scrolling animations
- [ ] Lazy image loading
- [ ] Local storage preferences
- [ ] Enhanced video player interactions

### 4. Mobile-First Test
**Verify**: Constitutional mobile requirements
- [ ] Touch targets minimum 44px
- [ ] Readable text without zooming
- [ ] Navigation accessible with touch
- [ ] Video player works on mobile
- [ ] Load time under 3s on simulated 3G

**Test Method**: Use browser dev tools → Device toolbar → Throttle to "Slow 3G"

### 5. Accessibility Test
**Verify**: WCAG 2.1 AA compliance
- [ ] Keyboard navigation works (Tab through all interactive elements)
- [ ] Screen reader compatible (test with browser screen reader)
- [ ] Color contrast meets standards
- [ ] Images have alt text
- [ ] Headings follow proper hierarchy (H1 → H2 → H3)

**Test Tools**: 
- Browser accessibility audit (F12 → Lighthouse → Accessibility)
- Keyboard-only navigation test

## Performance Validation

### Lighthouse Performance Test
1. Open Chrome DevTools (F12)
2. Navigate to Lighthouse tab
3. Select "Performance" and "Mobile"
4. Run audit on each page type

**Target Scores**:
- Performance: >90
- Accessibility: >95
- Best Practices: >90
- SEO: >80

### Manual Performance Checks
- [ ] First Contentful Paint < 1.5s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Cumulative Layout Shift < 0.1
- [ ] Time to Interactive < 3s
- [ ] No render-blocking resources

## Feature Demo Script

### Homepage Experience (2 minutes)
1. **Landing**: "Welcome to our retro-inspired video platform"
   - Point out Netflix-style dark theme with blockbuster branding
   - Show featured content section with hover effects
   - Demonstrate responsive navigation

2. **Navigation**: "Seamless browsing experience"
   - Click between Home, About, Podcasts tabs
   - Show instant page transitions
   - Test mobile hamburger menu (if implemented)

3. **Visual Design**: "Modern meets nostalgic"
   - Highlight VHS-style elements
   - Show smooth animations and transitions
   - Point out accessibility features (keyboard navigation)

### Podcast Discovery Experience (3 minutes)
1. **Browse Content**: "Discover amazing content"
   - Navigate to podcasts page
   - Show grid/list view options
   - Demonstrate filter by category
   - Test sort options (newest, rating, views)

2. **Pagination**: "Handle large content libraries"
   - Navigate through multiple pages
   - Show URL changes for bookmarkable pages
   - Test direct page access via URL

3. **Content Details**: "Rich podcast information"
   - Show thumbnail, title, description
   - Display duration and view counts
   - Point out rating and social proof elements

### Performance Showcase (1 minute)
1. **Speed**: "Lightning fast loading"
   - Refresh page and show load time
   - Navigate between pages quickly
   - Show lazy loading of images

2. **Mobile**: "Optimized for all devices"
   - Switch to mobile view in browser
   - Show touch-friendly interface
   - Demonstrate mobile-specific features

### Innovation Highlights (2 minutes)
1. **Retro Gaming Elements**: 
   - "Binge Badge" for multiple episode viewing
   - "Explorer Badge" for trying different categories
   - Progress tracking across sessions

2. **Social Proof Features**:
   - Community ratings and reviews
   - "Trending Now" sections
   - "Because you watched..." recommendations

3. **User Experience Enhancements**:
   - Theme preferences (dark/light/auto)
   - Viewing history tracking
   - Bookmark functionality

## Troubleshooting Common Issues

### JavaScript Not Loading
- Check browser console for errors
- Verify file paths in HTML
- Ensure local server serves JS files correctly

### CSS Styling Issues
- Verify CSS file paths
- Check for conflicting styles
- Test across different browsers

### Images Not Displaying
- Check image file paths
- Verify image optimization (WebP/JPEG formats)
- Test lazy loading implementation

### Performance Issues
- Check image file sizes (should be optimized)
- Verify CSS/JS minification
- Test with browser throttling enabled

### Mobile Layout Problems
- Test responsive breakpoints
- Verify touch target sizes
- Check viewport meta tag

## Ready for Next Phase

This quickstart validates all constitutional requirements and core functionality. The platform demonstrates:

✅ **Static-First Architecture**: No server-side processing
✅ **Progressive Enhancement**: Works without JS, enhanced with JS  
✅ **Performance-First**: <3s load times, optimized assets
✅ **Mobile-First Design**: Responsive, touch-friendly interface
✅ **Content Organization**: Structured, paginated content

**Next Steps**: Ready for detailed task breakdown and implementation via `/tasks` command.