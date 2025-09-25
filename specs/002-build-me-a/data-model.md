# Data Model: Static Blockbuster Video Platform

## Core Entities

### Podcast
Represents individual podcast episodes with complete metadata for display and organization.

**Fields:**
- `id`: Unique identifier (string) - used for URL generation and referencing
- `title`: Episode title (string, required) - displayed prominently in listings
- `description`: Episode description (string, required) - supports HTML for rich formatting
- `duration`: Episode length (string) - format "HH:MM:SS" for display
- `publishDate`: Publication date (ISO 8601 string) - used for sorting and display
- `thumbnailUrl`: Episode thumbnail image URL (string) - optimized images for performance
- `videoUrl`: External video platform URL (string) - YouTube, Vimeo, etc.
- `tags`: Array of category tags (string[]) - for filtering and organization
- `featured`: Boolean flag for homepage featured content
- `viewCount`: Number of views (integer) - for social proof display
- `rating`: Average user rating (float 1-5) - community engagement metric
- `transcript`: Episode transcript (string, optional) - accessibility and SEO
- `seriesId`: Series identifier (string, optional) - for grouping related episodes

**Validation Rules:**
- Title must be 1-100 characters
- Description must be 10-500 characters
- Duration must match HH:MM:SS format
- Tags limited to predefined categories
- Rating must be between 1.0 and 5.0
- Video URL must be valid external platform URL

**Relationships:**
- Belongs to Series (optional many-to-one)
- Has many Comments (one-to-many, future feature)
- Has many UserInteractions (viewing history, bookmarks)

### Series
Represents podcast series/shows for organizational grouping.

**Fields:**
- `id`: Unique identifier (string)
- `name`: Series name (string, required)
- `description`: Series description (string)
- `thumbnailUrl`: Series artwork URL (string)
- `host`: Host name(s) (string)
- `category`: Primary category (string)
- `isActive`: Whether series is ongoing (boolean)

**Validation Rules:**
- Name must be 1-50 characters
- Description must be 10-300 characters
- Category must be from predefined list

**Relationships:**
- Has many Podcasts (one-to-many)

### Page
Represents paginated collections of podcasts with navigation metadata.

**Fields:**
- `pageNumber`: Current page number (integer, starts at 1)
- `itemsPerPage`: Number of items per page (integer, default 24)
- `totalItems`: Total number of items across all pages (integer)
- `totalPages`: Total number of pages (integer, calculated)
- `hasNextPage`: Boolean indicating if next page exists
- `hasPreviousPage`: Boolean indicating if previous page exists
- `items`: Array of Podcast objects for current page
- `sortBy`: Current sort method (string) - "date", "title", "rating", "views"
- `filterBy`: Current filter criteria (object)

**Validation Rules:**
- Page number must be positive integer
- Items per page must be between 12 and 48
- Sort method must be from allowed values
- Filter criteria must match defined schema

**Relationships:**
- Contains Podcasts (aggregation)
- Links to adjacent Pages (navigation)

### Navigation
Represents site navigation structure and current state.

**Fields:**
- `currentPage`: Active page identifier (string)
- `breadcrumbs`: Array of navigation breadcrumb objects
- `primaryNav`: Array of primary navigation items
- `footerNav`: Array of footer navigation items
- `userPreferences`: User navigation preferences object

**Navigation Item Schema:**
- `label`: Display text (string)
- `url`: Target URL (string)
- `isActive`: Current page indicator (boolean)
- `isExternal`: External link flag (boolean)
- `icon`: Icon identifier (string, optional)

### UserPreferences
Represents client-side user preferences stored in localStorage.

**Fields:**
- `theme`: UI theme preference ("dark", "light", "auto")
- `viewMode`: Content display mode ("grid", "list")
- `itemsPerPage`: Preferred pagination size (integer)
- `autoplay`: Video autoplay preference (boolean)
- `reducedMotion`: Accessibility motion preference (boolean)
- `viewingHistory`: Array of recently viewed podcast IDs
- `bookmarks`: Array of bookmarked podcast IDs
- `lastVisited`: Timestamp of last site visit (ISO 8601)

**Validation Rules:**
- Theme must be from allowed values
- Items per page must be between 12 and 48
- History limited to last 50 items
- Bookmarks limited to 100 items

**Storage Strategy:**
- Stored in browser localStorage
- Expires after 30 days of inactivity
- Graceful degradation when unavailable

## Data Storage Structure

### Static JSON Files

**`/data/podcasts.json`**
```json
{
  "podcasts": [
    {
      "id": "ep001-intro-to-tech",
      "title": "Introduction to Modern Technology",
      "description": "A comprehensive overview of current technology trends...",
      "duration": "45:30",
      "publishDate": "2025-09-15T10:00:00Z",
      "thumbnailUrl": "/images/thumbnails/ep001.webp",
      "videoUrl": "https://youtube.com/watch?v=example",
      "tags": ["technology", "beginners", "overview"],
      "featured": true,
      "viewCount": 1250,
      "rating": 4.2,
      "seriesId": "tech-talks"
    }
  ],
  "series": [
    {
      "id": "tech-talks",
      "name": "Tech Talks Series",
      "description": "Weekly discussions on technology topics",
      "thumbnailUrl": "/images/series/tech-talks.webp",
      "host": "Surrey User Group",
      "category": "Technology",
      "isActive": true
    }
  ]
}
```

**`/data/site-config.json`**
```json
{
  "site": {
    "name": "Surrey User Group Video Platform",
    "description": "Your premium destination for tech podcasts",
    "pagination": {
      "defaultItemsPerPage": 24,
      "maxItemsPerPage": 48
    },
    "categories": ["Technology", "Development", "Design", "Business"],
    "sortOptions": [
      {"value": "date", "label": "Newest First"},
      {"value": "title", "label": "Title A-Z"},
      {"value": "rating", "label": "Highest Rated"},
      {"value": "views", "label": "Most Popular"}
    ]
  }
}
```

## State Transitions

### Pagination State Flow
1. **Initial Load**: Display page 1 with default sort/filter
2. **Page Navigation**: Update URL, load new page data, update pagination controls
3. **Sort Change**: Reset to page 1, apply new sort, update display
4. **Filter Change**: Reset to page 1, apply filter, update pagination based on filtered results

### User Preference State Flow
1. **Initial Visit**: Load default preferences
2. **Preference Change**: Update localStorage, apply to current session
3. **Subsequent Visits**: Load saved preferences, apply to interface
4. **Storage Unavailable**: Fall back to default preferences gracefully

### Video Interaction State Flow
1. **Video Load**: Display thumbnail with play button
2. **Play Initiation**: Replace thumbnail with embedded player
3. **Viewing Tracking**: Update view count, add to viewing history
4. **Completion**: Update user statistics, suggest related content

## Performance Considerations

### Data Loading Strategy
- **Critical**: Site config and page 1 podcasts loaded immediately
- **Progressive**: Additional pages loaded on demand
- **Cached**: Static JSON files cached with appropriate headers
- **Optimized**: Thumbnail images lazy-loaded with IntersectionObserver

### Memory Management
- **Pagination**: Only current page data kept in memory
- **History**: Limited to last 50 interactions
- **Cache**: Implement simple LRU cache for visited pages
- **Cleanup**: Remove unused data on page transitions

### Accessibility Data Requirements
- **Alt Text**: All images require descriptive alt attributes
- **Transcripts**: Video content should include text transcripts
- **Labels**: All interactive elements need accessible labels
- **Descriptions**: Complex UI components need ARIA descriptions