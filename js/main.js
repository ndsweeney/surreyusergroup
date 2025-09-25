/**
 * Surrey User Group - Main JavaScript
 * Progressive enhancement, pagination, video player, and interactive features
 */

(function() {
    'use strict';

    // ===== GLOBAL STATE =====
    const state = {
        theme: localStorage.getItem('theme') || 'auto',
        currentPage: 1,
        itemsPerPage: 12,
        filters: {
            category: 'all',
            sort: 'newest',
            duration: 'all',
            search: ''
        },
        episodes: [],
        filteredEpisodes: [],
        videoPlayer: null,
        transcript: [],
        currentTranscriptIndex: 0
    };

    // ===== UTILITY FUNCTIONS =====
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    function formatDuration(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    function sanitizeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // ===== THEME MANAGEMENT =====
    class ThemeManager {
        constructor() {
            this.init();
        }

        init() {
            this.applyTheme();
            this.bindEvents();
        }

        applyTheme() {
            const theme = state.theme;
            
            if (theme === 'auto') {
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
            } else {
                document.documentElement.setAttribute('data-theme', theme);
            }
        }

        toggle() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            state.theme = newTheme;
            localStorage.setItem('theme', newTheme);
            document.documentElement.setAttribute('data-theme', newTheme);
            
            // Dispatch custom event
            window.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme: newTheme } }));
        }

        bindEvents() {
            // Listen for system theme changes
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
                if (state.theme === 'auto') {
                    this.applyTheme();
                }
            });

            // Theme toggle button
            const themeToggle = document.getElementById('theme-toggle');
            if (themeToggle) {
                themeToggle.addEventListener('click', () => this.toggle());
            }
        }
    }

    // ===== DATA MANAGEMENT =====
    class DataManager {
        constructor() {
            this.episodes = [];
        }

        async loadEpisodes() {
            try {
                const response = await fetch('/data/episodes.json');
                if (!response.ok) throw new Error('Failed to load episodes');
                
                const data = await response.json();
                this.episodes = data.episodes || [];
                state.episodes = this.episodes;
                
                return this.episodes;
            } catch (error) {
                console.error('Error loading episodes:', error);
                return [];
            }
        }

        filterEpisodes(filters) {
            let filtered = [...this.episodes];

            // Search filter
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase();
                filtered = filtered.filter(episode => 
                    episode.title.toLowerCase().includes(searchTerm) ||
                    episode.description.toLowerCase().includes(searchTerm) ||
                    (episode.tags && episode.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
                );
            }

            // Category filter
            if (filters.category !== 'all') {
                filtered = filtered.filter(episode => episode.category === filters.category);
            }

            // Duration filter
            if (filters.duration !== 'all') {
                filtered = filtered.filter(episode => {
                    const duration = episode.duration || 0;
                    switch (filters.duration) {
                        case 'short': return duration <= 30 * 60; // 30 minutes
                        case 'medium': return duration > 30 * 60 && duration <= 60 * 60; // 30-60 minutes
                        case 'long': return duration > 60 * 60; // 60+ minutes
                        default: return true;
                    }
                });
            }

            // Sort
            switch (filters.sort) {
                case 'newest':
                    filtered.sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate));
                    break;
                case 'oldest':
                    filtered.sort((a, b) => new Date(a.publishDate) - new Date(b.publishDate));
                    break;
                case 'popular':
                    filtered.sort((a, b) => (b.views || 0) - (a.views || 0));
                    break;
                case 'duration':
                    filtered.sort((a, b) => (b.duration || 0) - (a.duration || 0));
                    break;
                case 'title':
                    filtered.sort((a, b) => a.title.localeCompare(b.title));
                    break;
                default:
                    break;
            }

            state.filteredEpisodes = filtered;
            return filtered;
        }

        getEpisodeById(id) {
            return this.episodes.find(episode => episode.id === id);
        }

        getRelatedEpisodes(episodeId, limit = 5) {
            const currentEpisode = this.getEpisodeById(episodeId);
            if (!currentEpisode) return [];

            return this.episodes
                .filter(episode => episode.id !== episodeId)
                .filter(episode => 
                    episode.category === currentEpisode.category ||
                    (episode.tags && currentEpisode.tags && 
                     episode.tags.some(tag => currentEpisode.tags.includes(tag)))
                )
                .slice(0, limit);
        }
    }

    // ===== PAGINATION =====
    class PaginationManager {
        constructor(container, itemsContainer) {
            this.container = container;
            this.itemsContainer = itemsContainer;
        }

        render(items, currentPage, itemsPerPage) {
            const totalPages = Math.ceil(items.length / itemsPerPage);
            const startIndex = (currentPage - 1) * itemsPerPage;
            const endIndex = startIndex + itemsPerPage;
            const pageItems = items.slice(startIndex, endIndex);

            // Render items
            this.renderItems(pageItems);

            // Render pagination controls
            this.renderControls(currentPage, totalPages, items.length);

            return pageItems;
        }

        renderItems(items) {
            if (!this.itemsContainer) return;

            if (items.length === 0) {
                this.itemsContainer.innerHTML = this.getNoResultsHTML();
                return;
            }

            const viewMode = document.querySelector('.view-button.active')?.dataset.view || 'grid';
            
            if (viewMode === 'list') {
                this.itemsContainer.className = 'episodes-list';
                this.itemsContainer.innerHTML = items.map(item => this.getListItemHTML(item)).join('');
            } else {
                this.itemsContainer.className = 'episodes-grid';
                this.itemsContainer.innerHTML = items.map(item => this.getGridItemHTML(item)).join('');
            }

            // Add intersection observer for animations
            this.addScrollAnimations();
        }

        renderControls(currentPage, totalPages, totalItems) {
            if (!this.container || totalPages <= 1) {
                if (this.container) this.container.style.display = 'none';
                return;
            }

            this.container.style.display = 'block';

            const startItem = (currentPage - 1) * state.itemsPerPage + 1;
            const endItem = Math.min(currentPage * state.itemsPerPage, totalItems);

            this.container.innerHTML = `
                <div class="pagination">
                    <div class="pagination-info">
                        Showing ${startItem}-${endItem} of ${totalItems} episodes
                    </div>
                    <div class="pagination-controls">
                        <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">
                            <span>← Previous</span>
                        </button>
                        <div class="page-numbers">
                            ${this.getPageNumbersHTML(currentPage, totalPages)}
                        </div>
                        <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">
                            <span>Next →</span>
                        </button>
                    </div>
                </div>
            `;

            // Bind events
            this.container.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-page]');
                if (btn && !btn.disabled) {
                    const page = parseInt(btn.dataset.page);
                    this.goToPage(page);
                }
            });
        }

        getPageNumbersHTML(currentPage, totalPages) {
            const pages = [];
            const maxVisible = 5;
            
            let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
            let end = Math.min(totalPages, start + maxVisible - 1);
            
            if (end - start < maxVisible - 1) {
                start = Math.max(1, end - maxVisible + 1);
            }

            for (let i = start; i <= end; i++) {
                pages.push(`
                    <button class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">
                        ${i}
                    </button>
                `);
            }

            return pages.join('');
        }

        goToPage(page) {
            state.currentPage = page;
            window.dispatchEvent(new CustomEvent('pageChanged', { detail: { page } }));
        }

        getGridItemHTML(episode) {
            const categoryClass = episode.category ? `placeholder-${episode.category.toLowerCase()}` : 'placeholder-js';
            return `
                <article class="episode-card" data-episode-id="${episode.id}">
                    <div class="card-media">
                        <div class="episode-thumbnail placeholder ${categoryClass}" 
                             alt="${sanitizeHTML(episode.title)}"></div>
                        <div class="play-overlay">
                            <button class="play-button" aria-label="Play ${sanitizeHTML(episode.title)}">
                                ▶
                            </button>
                        </div>
                        <div class="episode-badges">
                            ${episode.isNew ? '<span class="badge new">New</span>' : ''}
                            ${episode.isTrending ? '<span class="badge trending">Trending</span>' : ''}
                            ${episode.isPremium ? '<span class="badge premium">Premium</span>' : ''}
                        </div>
                    </div>
                    <div class="card-content">
                        <h3 class="episode-title">
                            <a href="/episodes/${episode.slug || episode.id}.html">${sanitizeHTML(episode.title)}</a>
                        </h3>
                        <p class="episode-description">${sanitizeHTML(episode.description)}</p>
                        <div class="episode-meta">
                            <span class="meta-item">
                                <span>📅</span>
                                <span>${formatDate(episode.publishDate)}</span>
                            </span>
                            <span class="meta-item">
                                <span>⏱️</span>
                                <span>${formatDuration(episode.duration || 0)}</span>
                            </span>
                            <span class="meta-item">
                                <span>👁️</span>
                                <span>${(episode.views || 0).toLocaleString()} views</span>
                            </span>
                        </div>
                        <div class="episode-actions">
                            <button class="action-btn" data-action="bookmark" data-episode-id="${episode.id}">
                                <span>🔖</span>
                                <span>Save</span>
                            </button>
                            <button class="action-btn" data-action="share" data-episode-id="${episode.id}">
                                <span>📤</span>
                                <span>Share</span>
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }

        getListItemHTML(episode) {
            const categoryClass = episode.category ? `placeholder-${episode.category.toLowerCase()}` : 'placeholder-js';
            return `
                <article class="episode-item" data-episode-id="${episode.id}">
                    <div class="episode-thumbnail">
                        <div class="episode-thumbnail placeholder ${categoryClass}" 
                             alt="${sanitizeHTML(episode.title)}"
                             data-duration="${formatDuration(episode.duration || 0)}"></div>
                    </div>
                    <div class="episode-info">
                        <h3 class="episode-title">
                            <a href="/episodes/${episode.slug || episode.id}.html">${sanitizeHTML(episode.title)}</a>
                        </h3>
                        <p class="episode-summary">${sanitizeHTML(episode.description)}</p>
                        <div class="episode-meta">
                            <span class="meta-item">
                                <span>📅</span>
                                <span>${formatDate(episode.publishDate)}</span>
                            </span>
                            <span class="meta-item">
                                <span>👁️</span>
                                <span>${(episode.views || 0).toLocaleString()} views</span>
                            </span>
                            <span class="meta-item">
                                <span>📂</span>
                                <span>${episode.category}</span>
                            </span>
                        </div>
                    </div>
                    <div class="episode-actions">
                        <button class="action-btn" data-action="bookmark" data-episode-id="${episode.id}">
                            <span>🔖</span>
                        </button>
                        <button class="action-btn" data-action="share" data-episode-id="${episode.id}">
                            <span>📤</span>
                        </button>
                    </div>
                </article>
            `;
        }

        getNoResultsHTML() {
            return `
                <div class="no-results">
                    <div class="no-results-icon">🔍</div>
                    <h3 class="no-results-title">No episodes found</h3>
                    <p class="no-results-text">
                        Try adjusting your search criteria or browse all episodes.
                    </p>
                    <button class="cta-button" onclick="window.filtersManager?.clearFilters()">
                        Clear Filters
                    </button>
                </div>
            `;
        }

        addScrollAnimations() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }
                });
            }, { threshold: 0.1 });

            document.querySelectorAll('.episode-card, .episode-item').forEach((card, index) => {
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
                observer.observe(card);
            });
        }
    }

    // ===== FILTERS & SEARCH =====
    class FiltersManager {
        constructor() {
            this.bindEvents();
        }

        bindEvents() {
            // Search input
            const searchInput = document.getElementById('episode-search');
            if (searchInput) {
                const debouncedSearch = debounce((e) => {
                    state.filters.search = e.target.value;
                    this.applyFilters();
                }, 300);
                
                searchInput.addEventListener('input', debouncedSearch);
            }

            // Filter dropdowns
            ['category-filter', 'sort-filter', 'duration-filter'].forEach(id => {
                const select = document.getElementById(id);
                if (select) {
                    select.addEventListener('change', (e) => {
                        const filterType = id.replace('-filter', '');
                        state.filters[filterType] = e.target.value;
                        this.applyFilters();
                    });
                }
            });

            // Clear filters
            const clearBtn = document.getElementById('clear-filters');
            if (clearBtn) {
                clearBtn.addEventListener('click', () => this.clearFilters());
            }

            // View toggle
            const viewButtons = document.querySelectorAll('.view-button');
            viewButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    viewButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.applyFilters();
                });
            });
        }

        applyFilters() {
            state.currentPage = 1;
            const filtered = window.dataManager.filterEpisodes(state.filters);
            
            // Update active filters display
            this.updateActiveFiltersDisplay();
            
            // Update pagination
            if (window.paginationManager) {
                window.paginationManager.render(filtered, state.currentPage, state.itemsPerPage);
            }
            
            // Update URL
            this.updateURL();
            
            // Show loading indicator briefly
            this.showLoadingIndicator();
        }

        clearFilters() {
            state.filters = {
                category: 'all',
                sort: 'newest',
                duration: 'all',
                search: ''
            };

            // Reset form elements
            const searchInput = document.getElementById('episode-search');
            if (searchInput) searchInput.value = '';

            ['category-filter', 'sort-filter', 'duration-filter'].forEach(id => {
                const select = document.getElementById(id);
                if (select) select.value = state.filters[id.replace('-filter', '')];
            });

            this.applyFilters();
        }

        updateActiveFiltersDisplay() {
            const container = document.getElementById('active-filters');
            if (!container) return;

            const activeFilters = [];

            if (state.filters.search) {
                activeFilters.push({
                    type: 'search',
                    label: `Search: "${state.filters.search}"`,
                    value: state.filters.search
                });
            }

            if (state.filters.category !== 'all') {
                activeFilters.push({
                    type: 'category',
                    label: `Category: ${state.filters.category}`,
                    value: state.filters.category
                });
            }

            if (state.filters.duration !== 'all') {
                activeFilters.push({
                    type: 'duration',
                    label: `Duration: ${state.filters.duration}`,
                    value: state.filters.duration
                });
            }

            if (activeFilters.length === 0) {
                container.innerHTML = '';
                container.style.display = 'none';
                return;
            }

            container.style.display = 'flex';
            container.innerHTML = activeFilters.map(filter => `
                <div class="filter-tag">
                    <span>${filter.label}</span>
                    <button onclick="window.filtersManager.removeFilter('${filter.type}')" aria-label="Remove filter">
                        ✕
                    </button>
                </div>
            `).join('');
        }

        removeFilter(type) {
            switch (type) {
                case 'search':
                    state.filters.search = '';
                    const searchInput = document.getElementById('episode-search');
                    if (searchInput) searchInput.value = '';
                    break;
                case 'category':
                    state.filters.category = 'all';
                    const categorySelect = document.getElementById('category-filter');
                    if (categorySelect) categorySelect.value = 'all';
                    break;
                case 'duration':
                    state.filters.duration = 'all';
                    const durationSelect = document.getElementById('duration-filter');
                    if (durationSelect) durationSelect.value = 'all';
                    break;
            }
            this.applyFilters();
        }

        updateURL() {
            const params = new URLSearchParams();
            
            Object.entries(state.filters).forEach(([key, value]) => {
                if (value && value !== 'all' && value !== 'newest') {
                    params.set(key, value);
                }
            });

            if (state.currentPage > 1) {
                params.set('page', state.currentPage);
            }

            const url = new URL(window.location);
            url.search = params.toString();
            window.history.replaceState({}, '', url);
        }

        showLoadingIndicator() {
            const indicator = document.getElementById('loading-indicator');
            if (indicator) {
                indicator.classList.add('active');
                setTimeout(() => {
                    indicator.classList.remove('active');
                }, 500);
            }
        }

        loadFromURL() {
            const params = new URLSearchParams(window.location.search);
            
            state.filters.search = params.get('search') || '';
            state.filters.category = params.get('category') || 'all';
            state.filters.sort = params.get('sort') || 'newest';
            state.filters.duration = params.get('duration') || 'all';
            state.currentPage = parseInt(params.get('page')) || 1;

            // Update form elements
            const searchInput = document.getElementById('episode-search');
            if (searchInput) searchInput.value = state.filters.search;

            ['category', 'sort', 'duration'].forEach(type => {
                const select = document.getElementById(`${type}-filter`);
                if (select) select.value = state.filters[type];
            });
        }
    }

    // ===== VIDEO PLAYER =====
    class VideoPlayer {
        constructor(videoElement) {
            this.video = videoElement;
            this.container = videoElement.closest('.video-container');
            this.controls = this.container?.querySelector('.video-controls');
            this.isPlaying = false;
            this.currentTime = 0;
            this.duration = 0;
            
            if (this.video && this.controls) {
                this.init();
            }
        }

        init() {
            this.createControls();
            this.bindEvents();
            this.updateTimeDisplay();
        }

        createControls() {
            // Controls are already in HTML, just need to bind functionality
            this.playPauseBtn = this.controls.querySelector('.play-pause-btn');
            this.progressBar = this.controls.querySelector('.progress-bar');
            this.progressFill = this.controls.querySelector('.progress-fill');
            this.progressHandle = this.controls.querySelector('.progress-handle');
            this.timeDisplay = this.controls.querySelector('.time-display');
            this.volumeSlider = this.controls.querySelector('.volume-slider');
            this.volumeBtn = this.controls.querySelector('.volume-btn');
            this.fullscreenBtn = this.controls.querySelector('.fullscreen-btn');
        }

        bindEvents() {
            // Play/pause
            if (this.playPauseBtn) {
                this.playPauseBtn.addEventListener('click', () => this.togglePlay());
            }

            // Video events
            this.video.addEventListener('loadedmetadata', () => {
                this.duration = this.video.duration;
                this.updateTimeDisplay();
            });

            this.video.addEventListener('timeupdate', () => {
                this.currentTime = this.video.currentTime;
                this.updateProgress();
                this.updateTimeDisplay();
                this.updateTranscript();
            });

            this.video.addEventListener('play', () => {
                this.isPlaying = true;
                this.updatePlayButton();
            });

            this.video.addEventListener('pause', () => {
                this.isPlaying = false;
                this.updatePlayButton();
            });

            // Progress bar
            if (this.progressBar) {
                this.progressBar.addEventListener('click', (e) => this.seekTo(e));
            }

            // Volume
            if (this.volumeSlider) {
                this.volumeSlider.addEventListener('input', (e) => {
                    this.video.volume = e.target.value / 100;
                });
            }

            if (this.volumeBtn) {
                this.volumeBtn.addEventListener('click', () => this.toggleMute());
            }

            // Fullscreen
            if (this.fullscreenBtn) {
                this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
            }

            // Keyboard controls
            document.addEventListener('keydown', (e) => this.handleKeydown(e));
        }

        togglePlay() {
            if (this.isPlaying) {
                this.video.pause();
            } else {
                this.video.play();
            }
        }

        updatePlayButton() {
            if (this.playPauseBtn) {
                this.playPauseBtn.innerHTML = this.isPlaying ? '⏸️' : '▶️';
            }
        }

        updateProgress() {
            if (this.progressFill && this.duration > 0) {
                const progress = (this.currentTime / this.duration) * 100;
                this.progressFill.style.width = `${progress}%`;
                
                if (this.progressHandle) {
                    this.progressHandle.style.left = `${progress}%`;
                }
            }
        }

        updateTimeDisplay() {
            if (this.timeDisplay) {
                const current = formatDuration(Math.floor(this.currentTime));
                const total = formatDuration(Math.floor(this.duration));
                this.timeDisplay.textContent = `${current} / ${total}`;
            }
        }

        seekTo(e) {
            if (!this.progressBar || this.duration === 0) return;
            
            const rect = this.progressBar.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            const time = percent * this.duration;
            
            this.video.currentTime = time;
        }

        toggleMute() {
            this.video.muted = !this.video.muted;
            if (this.volumeBtn) {
                this.volumeBtn.innerHTML = this.video.muted ? '🔇' : '🔊';
            }
        }

        toggleFullscreen() {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else {
                this.container.requestFullscreen();
            }
        }

        handleKeydown(e) {
            if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
                return;
            }

            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlay();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.video.currentTime = Math.max(0, this.video.currentTime - 10);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.video.currentTime = Math.min(this.duration, this.video.currentTime + 10);
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.video.volume = Math.min(1, this.video.volume + 0.1);
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.video.volume = Math.max(0, this.video.volume - 0.1);
                    break;
                case 'KeyF':
                    e.preventDefault();
                    this.toggleFullscreen();
                    break;
                case 'KeyM':
                    e.preventDefault();
                    this.toggleMute();
                    break;
            }
        }

        updateTranscript() {
            if (!state.transcript.length) return;
            
            const currentItem = state.transcript.find(item => {
                const time = this.parseTimestamp(item.timestamp);
                return time <= this.currentTime && 
                       (state.transcript.indexOf(item) === state.transcript.length - 1 || 
                        this.parseTimestamp(state.transcript[state.transcript.indexOf(item) + 1].timestamp) > this.currentTime);
            });
            
            if (currentItem) {
                const index = state.transcript.indexOf(currentItem);
                if (index !== state.currentTranscriptIndex) {
                    state.currentTranscriptIndex = index;
                    this.highlightTranscriptItem(index);
                }
            }
        }

        parseTimestamp(timestamp) {
            const parts = timestamp.split(':').map(Number);
            return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0] * 3600 + parts[1] * 60 + parts[2];
        }

        highlightTranscriptItem(index) {
            document.querySelectorAll('.transcript-item').forEach((item, i) => {
                item.classList.toggle('active', i === index);
            });
        }
    }

    // ===== GAMIFICATION =====
    class GamificationManager {
        constructor() {
            this.points = parseInt(localStorage.getItem('userPoints')) || 0;
            this.watchedEpisodes = JSON.parse(localStorage.getItem('watchedEpisodes')) || [];
            this.achievements = JSON.parse(localStorage.getItem('achievements')) || [];
        }

        addPoints(amount, reason) {
            this.points += amount;
            localStorage.setItem('userPoints', this.points.toString());
            
            this.showPointsNotification(amount, reason);
            this.checkAchievements();
        }

        markEpisodeWatched(episodeId) {
            if (!this.watchedEpisodes.includes(episodeId)) {
                this.watchedEpisodes.push(episodeId);
                localStorage.setItem('watchedEpisodes', JSON.stringify(this.watchedEpisodes));
                
                this.addPoints(10, 'Watched episode');
            }
        }

        showPointsNotification(amount, reason) {
            const notification = document.createElement('div');
            notification.className = 'points-notification';
            notification.innerHTML = `
                <div class="points-content">
                    <span class="points-amount">+${amount} points</span>
                    <span class="points-reason">${reason}</span>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('show');
            }, 100);
            
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 3000);
        }

        checkAchievements() {
            const newAchievements = [];
            
            // First episode
            if (this.watchedEpisodes.length === 1 && !this.achievements.includes('first-episode')) {
                newAchievements.push({
                    id: 'first-episode',
                    title: 'Getting Started',
                    description: 'Watched your first episode'
                });
            }
            
            // Episode marathon
            if (this.watchedEpisodes.length >= 10 && !this.achievements.includes('marathon')) {
                newAchievements.push({
                    id: 'marathon',
                    title: 'Episode Marathon',
                    description: 'Watched 10 episodes'
                });
            }
            
            // Point milestones
            if (this.points >= 100 && !this.achievements.includes('century')) {
                newAchievements.push({
                    id: 'century',
                    title: 'Century Club',
                    description: 'Earned 100 points'
                });
            }
            
            newAchievements.forEach(achievement => {
                this.achievements.push(achievement.id);
                this.showAchievementNotification(achievement);
            });
            
            if (newAchievements.length > 0) {
                localStorage.setItem('achievements', JSON.stringify(this.achievements));
            }
        }

        showAchievementNotification(achievement) {
            const notification = document.createElement('div');
            notification.className = 'achievement-notification';
            notification.innerHTML = `
                <div class="achievement-content">
                    <div class="achievement-icon">🏆</div>
                    <div class="achievement-info">
                        <div class="achievement-title">${achievement.title}</div>
                        <div class="achievement-description">${achievement.description}</div>
                    </div>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('show');
            }, 100);
            
            setTimeout(() => {
                notification.classList.remove('show');
                setTimeout(() => {
                    document.body.removeChild(notification);
                }, 300);
            }, 5000);
        }
    }

    // ===== INITIALIZATION =====
    class App {
        constructor() {
            this.init();
        }

        async init() {
            // Initialize managers
            window.themeManager = new ThemeManager();
            window.dataManager = new DataManager();
            window.gamificationManager = new GamificationManager();
            
            // Load episodes data
            await window.dataManager.loadEpisodes();
            
            // Initialize page-specific functionality
            this.initPageSpecific();
            
            // Global event listeners
            this.bindGlobalEvents();
            
            console.log('Surrey User Group app initialized');
        }

        initPageSpecific() {
            const path = window.location.pathname;
            
            if (path.includes('/podcasts.html') || path === '/') {
                this.initPodcastsPage();
            } else if (path.includes('/episodes/')) {
                this.initEpisodePage();
            } else if (path.includes('/about.html')) {
                this.initAboutPage();
            }
        }

        initPodcastsPage() {
            const itemsContainer = document.getElementById('episodes-container');
            const paginationContainer = document.getElementById('pagination-container');
            
            if (itemsContainer) {
                window.paginationManager = new PaginationManager(paginationContainer, itemsContainer);
                window.filtersManager = new FiltersManager();
                
                // Load initial state from URL
                window.filtersManager.loadFromURL();
                window.filtersManager.applyFilters();
                
                // Listen for page changes
                window.addEventListener('pageChanged', (e) => {
                    state.currentPage = e.detail.page;
                    const filtered = window.dataManager.filterEpisodes(state.filters);
                    window.paginationManager.render(filtered, state.currentPage, state.itemsPerPage);
                    
                    // Scroll to top
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            }
        }

        initEpisodePage() {
            const videoElement = document.getElementById('episode-video');
            if (videoElement) {
                state.videoPlayer = new VideoPlayer(videoElement);
                
                // Load transcript if available
                this.loadTranscript();
                
                // Mark as watched when video ends
                videoElement.addEventListener('ended', () => {
                    const episodeId = this.getEpisodeIdFromPath();
                    if (episodeId) {
                        window.gamificationManager.markEpisodeWatched(episodeId);
                    }
                });
            }
            
            // Initialize comments
            this.initComments();
        }

        initAboutPage() {
            // Animate stats counters
            this.animateCounters();
            
            // Initialize contact form
            this.initContactForm();
        }

        async loadTranscript() {
            try {
                const episodeId = this.getEpisodeIdFromPath();
                if (!episodeId) return;
                
                const response = await fetch(`/data/transcripts/${episodeId}.json`);
                if (response.ok) {
                    const transcriptData = await response.json();
                    state.transcript = transcriptData.segments || [];
                    this.renderTranscript();
                }
            } catch (error) {
                console.log('No transcript available for this episode');
            }
        }

        renderTranscript() {
            const container = document.getElementById('transcript-content');
            if (!container || !state.transcript.length) return;
            
            container.innerHTML = state.transcript.map((item, index) => `
                <div class="transcript-item" data-index="${index}" data-time="${item.timestamp}">
                    <div class="transcript-timestamp">${item.timestamp}</div>
                    <div class="transcript-text">
                        ${item.speaker ? `<div class="transcript-speaker">${item.speaker}:</div>` : ''}
                        ${sanitizeHTML(item.text)}
                    </div>
                </div>
            `).join('');
            
            // Bind click events for seeking
            container.addEventListener('click', (e) => {
                const item = e.target.closest('.transcript-item');
                if (item && state.videoPlayer) {
                    const time = state.videoPlayer.parseTimestamp(item.dataset.time);
                    state.videoPlayer.video.currentTime = time;
                }
            });
        }

        initComments() {
            const commentForm = document.getElementById('comment-form');
            if (commentForm) {
                commentForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.submitComment(new FormData(commentForm));
                });
            }
        }

        submitComment(formData) {
            // Simulate comment submission
            const comment = {
                author: formData.get('name') || 'Anonymous',
                text: formData.get('comment'),
                timestamp: new Date().toISOString()
            };
            
            // Add points for engagement
            window.gamificationManager.addPoints(5, 'Posted comment');
            
            // Show success message
            this.showNotification('Comment submitted! Thanks for engaging with our content.', 'success');
            
            // Reset form
            document.getElementById('comment-form').reset();
        }

        animateCounters() {
            const counters = document.querySelectorAll('.stat-number[data-count]');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            });
            
            counters.forEach(counter => observer.observe(counter));
        }

        animateCounter(element) {
            const target = parseInt(element.dataset.count);
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;
            
            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    element.textContent = target.toLocaleString();
                    clearInterval(timer);
                } else {
                    element.textContent = Math.floor(current).toLocaleString();
                }
            }, 16);
        }

        initContactForm() {
            const form = document.getElementById('contact-form');
            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.submitContactForm(new FormData(form));
                });
            }
        }

        submitContactForm(formData) {
            // Simulate form submission
            this.showNotification('Message sent! We\'ll get back to you soon.', 'success');
            document.getElementById('contact-form').reset();
        }

        bindGlobalEvents() {
            // Episode actions (bookmark, share)
            document.addEventListener('click', (e) => {
                if (e.target.matches('[data-action="bookmark"]')) {
                    this.handleBookmark(e.target.dataset.episodeId);
                } else if (e.target.matches('[data-action="share"]')) {
                    this.handleShare(e.target.dataset.episodeId);
                }
            });
            
            // Newsletter signup
            const newsletterForm = document.getElementById('newsletter-form');
            if (newsletterForm) {
                newsletterForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleNewsletterSignup(new FormData(newsletterForm));
                });
            }
        }

        handleBookmark(episodeId) {
            const bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];
            
            if (bookmarks.includes(episodeId)) {
                const index = bookmarks.indexOf(episodeId);
                bookmarks.splice(index, 1);
                this.showNotification('Removed from bookmarks', 'info');
            } else {
                bookmarks.push(episodeId);
                this.showNotification('Added to bookmarks', 'success');
                window.gamificationManager.addPoints(2, 'Bookmarked episode');
            }
            
            localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
        }

        async handleShare(episodeId) {
            const episode = window.dataManager.getEpisodeById(episodeId);
            if (!episode) return;
            
            const shareData = {
                title: episode.title,
                text: episode.description,
                url: `${window.location.origin}/episodes/${episode.slug || episode.id}.html`
            };
            
            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                    window.gamificationManager.addPoints(3, 'Shared episode');
                } else {
                    await navigator.clipboard.writeText(shareData.url);
                    this.showNotification('Link copied to clipboard!', 'success');
                }
            } catch (error) {
                console.log('Share failed:', error);
            }
        }

        handleNewsletterSignup(formData) {
            const email = formData.get('email');
            this.showNotification('Successfully subscribed to newsletter!', 'success');
            window.gamificationManager.addPoints(5, 'Newsletter signup');
            
            // Reset form
            document.getElementById('newsletter-form').reset();
        }

        showNotification(message, type = 'info') {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
                <div class="notification-content">
                    <span class="notification-message">${message}</span>
                    <button class="notification-close" onclick="this.parentElement.parentElement.remove()">✕</button>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.classList.add('show');
            }, 100);
            
            setTimeout(() => {
                notification.remove();
            }, 5000);
        }

        getEpisodeIdFromPath() {
            const path = window.location.pathname;
            const match = path.match(/\/episodes\/([^\/]+)\.html/);
            return match ? match[1] : null;
        }
    }

    // ===== START APP =====
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => new App());
    } else {
        new App();
    }

})();