class AppStories extends HTMLElement {
    constructor() {
      super();
  
      // Attach Shadow DOM for encapsulation
      this.attachShadow({ mode: 'open' });
  
      // Add HTML template for the component
      this.shadowRoot.innerHTML = `
        <style>
          /* Add your component-specific styles here */
        </style>
        <div class="app-product-stories-video-layout-inner-container">
          <ul>
            <!-- Populate your list items dynamically or through HTML -->
          </ul>
        </div>
        <div class="app-popup-container" style="display: none;">
          <div class="app-popup-backdrop-overlay"></div>
          <div class="app-popup-video-container"></div>
          <div class="app-popup-video-progress"></div>
          <div class="app-popup-video-alt-text"></div>
          <a class="app-popup-close-button">Close</a>
          <button class="app-popup-nav-prev">Previous</button>
          <button class="app-popup-nav-next">Next</button>
          <button class="app-popup-audio-control">
            <div class="app-popup-action"></div>
            <div class="app-popup-action--muted"></div>
          </button>
        </div>
      `;
  
      this.thumbnailContainer = null;
      this.popupContainer = null;
      this.altTextContainer = null;
      this.targetContainer = null;
      this.videoItems = [];
      this.currentIndex = 0;
      this.isDragging = false;
      this.isHolding = false;
      this.isVideoMuted = false;
      this.startX = 0;
      this.scrollLeft = 0;
      this.holdTimeout = null;
    }
  
    connectedCallback() {
      this.initializeElements();
      this.attachThumbnailEvents();
      this.attachPopupEvents();
    }
  
    initializeElements() {
      this.thumbnailContainer = this.shadowRoot.querySelector(
        '.app-product-stories-video-layout-inner-container ul'
      );
      this.popupContainer = this.shadowRoot.querySelector('.app-popup-container');
      this.altTextContainer = this.shadowRoot.querySelector('.app-popup-video-alt-text');
      this.targetContainer = this.shadowRoot.querySelector('.app-popup-video-container');
    }
  
    attachThumbnailEvents() {
      this.thumbnailContainer.addEventListener('mousedown', (e) => this.onMouseDown(e));
      this.thumbnailContainer.addEventListener('mouseleave', () => this.onMouseLeave());
      this.thumbnailContainer.addEventListener('mouseup', (e) => this.onMouseUp(e));
      this.thumbnailContainer.addEventListener('mousemove', (e) => this.onMouseMove(e));
    }
  
    attachPopupEvents() {
      const popupOverlay = this.popupContainer.querySelector('.app-popup-backdrop-overlay');
      const popupCloseButton = this.popupContainer.querySelector('.app-popup-close-button');
      const muteToggleButton = this.popupContainer.querySelector('.app-popup-audio-control');
      const nextButton = this.popupContainer.querySelector('.app-popup-nav-next');
      const prevButton = this.popupContainer.querySelector('.app-popup-nav-prev');
  
      popupOverlay.addEventListener('click', (e) => this.handleClosePopup(e));
      popupCloseButton.addEventListener('click', (e) => this.handleClosePopup(e));
      muteToggleButton.addEventListener('click', (e) => this.handleMuteToggle(e));
      nextButton.addEventListener('click', (e) => this.handleNextVideo(e));
      prevButton.addEventListener('click', (e) => this.handlePreviousVideo(e));
    }
  
    // Thumbnail events
    onMouseDown(e) {
      this.isDragging = false;
      this.isHolding = false;
  
      this.holdTimeout = setTimeout(() => {
        this.isHolding = true;
        this.thumbnailContainer.classList.add('holding');
      }, 150);
  
      this.startX = e.pageX - this.thumbnailContainer.offsetLeft;
      this.scrollLeft = this.thumbnailContainer.scrollLeft;
    }
  
    onMouseLeave() {
      clearTimeout(this.holdTimeout);
      this.resetDraggingState();
    }
  
    onMouseUp(e) {
      clearTimeout(this.holdTimeout);
  
      if (this.isHolding) {
        this.thumbnailContainer.classList.remove('holding');
      }
  
      if (!this.isDragging && !this.isHolding) {
        const clickedItem = e.target.closest('li');
        if (clickedItem) {
          this.handleItemClick(clickedItem);
        }
      }
  
      this.resetDraggingState();
    }
  
    onMouseMove(e) {
      if (this.isHolding) {
        this.isDragging = true;
        this.thumbnailContainer.classList.add('dragging');
        e.preventDefault();
  
        const x = e.pageX - this.thumbnailContainer.offsetLeft;
        const walk = (x - this.startX) * 2; // Adjust drag speed
        this.thumbnailContainer.scrollLeft = this.scrollLeft - walk;
      }
    }
  
    resetDraggingState() {
      this.isDragging = false;
      this.isHolding = false;
      this.thumbnailContainer.classList.remove('dragging', 'holding');
    }
  
    // Handle item click
    handleItemClick(clickedItem) {
      const videoLoaded = clickedItem.querySelector('video');
      const videoList = clickedItem.querySelector('.app-hidden-video-list').children;
  
      this.clearPopupVideos();
      this.generateProgressSegments(videoList);
      this.generateVideoStoryVideos(videoLoaded, videoList);
  
      setTimeout(() => {
        this.popupContainer.style.display = 'block';
        document.body.style.overflow = 'hidden';
      }, 300);
    }
  
    clearPopupVideos() {
      const videoContainers = this.popupContainer.querySelectorAll('.app-popup-video-item-container');
      videoContainers.forEach((container) => container.remove());
    }
  
    // Generate and update videos, progress, etc.
    generateVideoStoryVideos(videoLoaded, videoList) {
      // Logic for cloning and appending videos, adding event listeners, etc.
    }
  
    generateProgressSegments(videoList) {
      const progressContainer = this.shadowRoot.querySelector('.app-popup-video-progress');
      progressContainer.innerHTML = ''; // Clear existing progress segments
  
      Array.from(videoList).forEach(() => {
        const segment = document.createElement('div');
        segment.classList.add('app-video-progress-segment');
        const fill = document.createElement('div');
        fill.classList.add('app-video-progress-fill');
        segment.appendChild(fill);
        progressContainer.appendChild(segment);
      });
    }
  
    handleVideoProgressUpdate(videoList) {
      // Logic for updating progress segments as videos play
    }
  
    handleClosePopup() {
      this.popupContainer.style.display = 'none';
      document.body.style.overflow = 'auto';
      this.pauseAllVideos();
    }
  
    pauseAllVideos() {
      const videos = this.popupContainer.querySelectorAll('video');
      videos.forEach((video) => {
        video.pause();
        video.currentTime = 0;
      });
    }
  
    handleMuteToggle(e) {
      e.preventDefault();
      this.isVideoMuted = !this.isVideoMuted;
  
      const videos = this.popupContainer.querySelectorAll('video');
      videos.forEach((video) => (video.muted = this.isVideoMuted));
    }
  
    handleNextVideo(e) {
      e.preventDefault();
      // Logic for playing the next video
    }
  
    handlePreviousVideo(e) {
      e.preventDefault();
      // Logic for playing the previous video
    }
  }
  
  customElements.define('app-stories', AppStories);