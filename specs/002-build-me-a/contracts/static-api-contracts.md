# Static Content API Contracts

## Overview
Since this is a static website, "API contracts" represent the data schemas and file structures that the client-side JavaScript expects to find. These contracts ensure consistent data formats and enable proper validation.

## Data File Contracts

### GET /data/podcasts.json
**Purpose**: Retrieve all podcast data for the application
**Method**: Static file fetch
**Response Schema**:

```json
{
  "type": "object",
  "required": ["podcasts", "series", "metadata"],
  "properties": {
    "podcasts": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "title", "description", "duration", "publishDate", "thumbnailUrl", "videoUrl"],
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z0-9-]+$",
            "description": "Unique identifier for URL generation"
          },
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 100,
            "description": "Episode title for display"
          },
          "description": {
            "type": "string",
            "minLength": 10,
            "maxLength": 500,
            "description": "Episode description with HTML support"
          },
          "duration": {
            "type": "string",
            "pattern": "^\\d{1,2}:\\d{2}:\\d{2}$",
            "description": "Duration in HH:MM:SS format"
          },
          "publishDate": {
            "type": "string",
            "format": "date-time",
            "description": "ISO 8601 publication date"
          },
          "thumbnailUrl": {
            "type": "string",
            "format": "uri",
            "description": "Optimized thumbnail image URL"
          },
          "videoUrl": {
            "type": "string",
            "format": "uri",
            "description": "External video platform URL"
          },
          "tags": {
            "type": "array",
            "items": {"type": "string"},
            "maxItems": 10,
            "description": "Category and topic tags"
          },
          "featured": {
            "type": "boolean",
            "description": "Featured content flag"
          },
          "viewCount": {
            "type": "integer",
            "minimum": 0,
            "description": "Number of views for social proof"
          },
          "rating": {
            "type": "number",
            "minimum": 1.0,
            "maximum": 5.0,
            "description": "Average user rating"
          },
          "seriesId": {
            "type": "string",
            "description": "Optional series identifier"
          }
        }
      }
    },
    "series": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["id", "name", "description"],
        "properties": {
          "id": {"type": "string"},
          "name": {"type": "string", "maxLength": 50},
          "description": {"type": "string", "maxLength": 300},
          "thumbnailUrl": {"type": "string", "format": "uri"},
          "host": {"type": "string"},
          "category": {"type": "string"},
          "isActive": {"type": "boolean"}
        }
      }
    },
    "metadata": {
      "type": "object",
      "properties": {
        "totalPodcasts": {"type": "integer"},
        "lastUpdated": {"type": "string", "format": "date-time"},
        "version": {"type": "string"}
      }
    }
  }
}
```

**Error Handling**:
- File not found: Graceful degradation with empty state
- Invalid JSON: Show error message with retry option
- Network timeout: Show offline message with cached data fallback

### GET /data/site-config.json
**Purpose**: Retrieve site configuration and metadata
**Method**: Static file fetch
**Response Schema**:

```json
{
  "type": "object",
  "required": ["site"],
  "properties": {
    "site": {
      "type": "object",
      "required": ["name", "pagination", "categories", "sortOptions"],
      "properties": {
        "name": {"type": "string"},
        "description": {"type": "string"},
        "pagination": {
          "type": "object",
          "properties": {
            "defaultItemsPerPage": {"type": "integer", "minimum": 12, "maximum": 48},
            "maxItemsPerPage": {"type": "integer", "minimum": 12, "maximum": 48}
          }
        },
        "categories": {
          "type": "array",
          "items": {"type": "string"},
          "description": "Available content categories"
        },
        "sortOptions": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "value": {"type": "string"},
              "label": {"type": "string"}
            }
          }
        }
      }
    }
  }
}
```

## Client-Side API Contracts

### PodcastService.getAllPodcasts()
**Purpose**: Fetch and cache all podcast data
**Returns**: Promise<PodcastData>
**Error Handling**: Implements retry logic and graceful degradation

```typescript
interface PodcastService {
  getAllPodcasts(): Promise<PodcastData>;
  getPodcastById(id: string): Promise<Podcast | null>;
  getFilteredPodcasts(filters: FilterCriteria): Promise<Podcast[]>;
  getSortedPodcasts(sortBy: SortOption): Promise<Podcast[]>;
}
```

### PaginationService.getPage()
**Purpose**: Handle pagination logic and URL management
**Parameters**: 
- `pageNumber: number` - Requested page (1-based)
- `itemsPerPage: number` - Items per page (12-48)
- `items: Podcast[]` - Source data array

**Returns**: PaginatedResult
```typescript
interface PaginatedResult {
  items: Podcast[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextPageUrl?: string;
  previousPageUrl?: string;
}
```

### PreferencesService.getUserPreferences()
**Purpose**: Manage client-side user preferences
**Storage**: localStorage with graceful degradation
**Schema**: 
```typescript
interface UserPreferences {
  theme: 'dark' | 'light' | 'auto';
  viewMode: 'grid' | 'list';
  itemsPerPage: number;
  autoplay: boolean;
  reducedMotion: boolean;
  viewingHistory: string[];
  bookmarks: string[];
  lastVisited: string;
}
```

## URL Structure Contracts

### Static Page URLs
- `GET /` → Homepage with featured content
- `GET /about.html` → About page
- `GET /podcasts.html` → Podcast listings (page 1)
- `GET /podcasts-page-{n}.html` → Paginated podcast pages

### URL Parameters (for enhanced functionality)
- `?sort=date|title|rating|views` → Sort order
- `?category=technology|design|business` → Filter by category  
- `?view=grid|list` → Display mode preference

### Anchor Links
- `#podcast-{id}` → Jump to specific podcast in listings
- `#top` → Return to top of page
- `#filters` → Jump to filter section

## Data Validation Contracts

### Input Validation
All user inputs must be validated client-side:
- Search queries: Max 100 characters, no script tags
- Filter selections: Must match predefined options
- Pagination: Must be valid integers within bounds
- Preferences: Must match type definitions

### Output Sanitization
All dynamic content must be sanitized:
- Podcast descriptions: Allow basic HTML tags only
- User-generated content: Escape HTML entities
- URLs: Validate against whitelist of allowed domains
- Error messages: No sensitive information exposure

## Performance Contracts

### Loading Time Requirements
- Initial page load: <3 seconds on 3G
- Subsequent navigation: <1 second
- Image loading: Progressive with placeholders
- Data fetching: <500ms for cached data

### Bundle Size Limits
- CSS: <50KB minified
- JavaScript: <100KB minified  
- Images: WebP format preferred, JPEG fallback
- Fonts: Subset to essential characters only

### Caching Strategy
- Static assets: 1 year cache lifetime
- Data files: 1 hour cache with ETag validation
- Images: Aggressive caching with compression
- HTML: No cache for main pages (pagination freshness)