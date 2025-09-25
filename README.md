# Surrey User Group - Blockbuster Podcast Platform

A modern, Netflix-inspired static website for streaming and discovering podcast episodes with accessibility-first design and gamification features.

## 🎯 Project Overview

This is a comprehensive static website built with vanilla HTML5, CSS3, and JavaScript ES2020+ that provides a blockbuster video platform experience for podcast content. The platform features a Netflix-inspired design with constitutional compliance requirements, WCAG 2.1 AA accessibility, and progressive enhancement.

## ✨ Features

### 🎬 Core Functionality
- **Netflix-Inspired UI**: Modern, clean interface with hero sections and card-based layouts
- **Episode Streaming**: Custom video player with transcript synchronization
- **Advanced Filtering**: Search, category, duration, and popularity filters
- **Pagination**: Smooth pagination with URL state management
- **Responsive Design**: Mobile-first approach with touch-friendly interfaces
- **Dark/Light Theme**: Automatic theme detection with manual toggle

### 🎮 Gamification System
- **Points System**: Earn points for watching episodes, commenting, and engagement
- **Achievements**: Unlock achievements for milestones and activities
- **Progress Tracking**: Track watched episodes and user progress
- **Social Features**: Bookmark, share, and comment on episodes

### ♿ Accessibility Features
- **WCAG 2.1 AA Compliant**: Full accessibility compliance
- **Keyboard Navigation**: Complete keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Focus Management**: Clear focus indicators and logical tab order
- **High Contrast**: Support for high contrast modes

### 🚀 Performance Features
- **<3s Load Time**: Optimized for fast loading
- **Critical CSS**: Above-the-fold performance optimization
- **Lazy Loading**: Progressive image and content loading
- **Code Splitting**: Dynamic imports for performance
- **PWA Ready**: Service worker and offline capabilities

## 📁 Project Structure

```
public/
├── index.html              # Home page with featured content
├── about.html              # About page with team and mission
├── podcasts.html           # Main podcast listing with filters
├── episodes/               # Individual episode pages
│   └── modern-javascript-development.html
├── css/
│   ├── critical.css        # Critical above-the-fold styles
│   ├── styles.css          # Main stylesheet
│   ├── about.css          # About page specific styles
│   ├── episode.css        # Episode page specific styles
│   └── notifications.css  # Gamification notification styles
├── js/
│   └── main.js            # Main application JavaScript
├── data/
│   ├── episodes.json      # Episode metadata
│   └── transcripts/       # Episode transcripts
└── images/                # Static assets and images
```

## 🛠️ Technical Stack

- **HTML5**: Semantic markup with accessibility landmarks
- **CSS3**: Grid, Flexbox, Custom Properties, Animations
- **JavaScript ES2020+**: Vanilla JS with modern features
- **Progressive Enhancement**: Works without JavaScript
- **Static Hosting**: Optimized for GitHub Pages/Netlify/Vercel

## 🎨 Design System

### Color Scheme
- **Primary Brand**: `#ff6b35` (Energetic Orange)
- **Primary Accent**: `#ff8e55` (Warm Orange)
- **Success**: `#28a745` (Success Green)
- **Error**: `#dc3545` (Error Red)
- **Dark Theme**: Automatic detection with manual override

### Typography
- **Font Scale**: Modular scale from 0.75rem to 3rem
- **Font Weights**: 400 (normal), 600 (semibold), 700 (bold)
- **Line Heights**: Optimized for readability

### Spacing
- **Space Scale**: 0.25rem to 4rem using CSS custom properties
- **Consistent**: All spacing uses the defined scale

## 🚀 Getting Started

### Prerequisites
- Modern web browser with ES2020+ support
- Web server for local development (optional)

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/surreyusergroup/surreyusergroup.git
cd surreyusergroup
```

2. **Serve locally (optional):**
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve public

# Using PHP
php -S localhost:8000 -t public
```

3. **Open in browser:**
Navigate to `http://localhost:8000` or open `public/index.html` directly

## 📖 Usage Guide

### Navigation
- **Home**: Featured episodes and categories overview
- **Podcasts**: Browse all episodes with filtering options
- **About**: Team information and contact details
- **Episodes**: Individual episode pages with video player

### Filtering & Search
- **Search**: Real-time search across titles, descriptions, and tags
- **Categories**: Filter by JavaScript, CSS, React, Backend, etc.
- **Duration**: Filter by short (≤30min), medium (30-60min), long (60+min)
- **Sorting**: By newest, oldest, popular, duration, or title

### Video Player
- **Controls**: Play/pause, seek, volume, fullscreen
- **Keyboard Shortcuts**:
  - `Space`: Play/pause
  - `←/→`: Seek backward/forward 10s
  - `↑/↓`: Volume up/down
  - `F`: Toggle fullscreen
  - `M`: Toggle mute

### Gamification
- **Points**: Earned through engagement (watching, commenting, sharing)
- **Achievements**: Unlock milestones and special badges
- **Progress**: Track your learning journey

## 🎯 Constitutional Compliance

This project follows constitutional requirements:
- **Accessibility**: WCAG 2.1 AA compliance
- **Performance**: <3s load time requirement
- **Responsive**: Mobile-first design approach
- **Progressive**: Enhancement without JavaScript dependency
- **Semantic**: Proper HTML5 structure and ARIA

## 🔧 Development

### Code Style
- **HTML**: Semantic, accessible markup
- **CSS**: BEM-inspired naming, mobile-first
- **JavaScript**: ES2020+, functional patterns, no external dependencies

### Performance Optimization
- Critical CSS inlining
- Image lazy loading
- Dynamic imports for code splitting
- Intersection Observer for animations
- Local storage for state management

### Browser Support
- Modern browsers with ES2020+ support
- Graceful degradation for older browsers
- Progressive enhancement approach

## 📱 Responsive Breakpoints

- **Mobile**: < 480px
- **Tablet**: 480px - 767px  
- **Desktop**: 768px - 1023px
- **Large**: 1024px+

## 🎮 Gamification System

### Points System
- Watch episode: 10 points
- Post comment: 5 points
- Share episode: 3 points
- Bookmark episode: 2 points
- Newsletter signup: 5 points

### Achievements
- **Getting Started**: Watch first episode
- **Episode Marathon**: Watch 10 episodes
- **Century Club**: Earn 100 points
- **Engagement Expert**: Comment and share regularly

## 🔒 Privacy & Security

- **Local Storage**: User preferences and progress stored locally
- **No Tracking**: No external analytics or tracking
- **Progressive**: Works without JavaScript for core functionality
- **Secure**: Content Security Policy headers recommended

## 🚀 Deployment

### Static Hosting
The site is optimized for static hosting platforms:

- **GitHub Pages**: Automatic deployment from repository
- **Netlify**: Drag-and-drop or Git integration
- **Vercel**: Zero-config deployment
- **Traditional Hosting**: Upload `public/` folder contents

### Optimization Checklist
- [x] Critical CSS inlined
- [x] Images optimized and lazy loaded
- [x] JavaScript minified in production
- [x] GZIP compression enabled
- [x] Cache headers configured
- [x] Service worker implemented

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow existing code style and patterns
- Ensure accessibility compliance
- Test across different browsers and devices
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Design inspiration from Netflix and modern streaming platforms
- Accessibility guidelines from WCAG 2.1
- Performance best practices from web.dev
- Modern JavaScript patterns from TC39 proposals

## 📞 Support

For questions or support:
- Create an issue on GitHub
- Contact the Surrey User Group team
- Check the documentation in `/docs`

---

**Surrey User Group** - Building the future of podcast streaming experiences 🚀