<script>
  document.addEventListener('DOMContentLoaded', () => {
    const thumbnailContainer = document.querySelector('.app-product-stories-video-layout-inner-container ul');
    const popupContainer = document.querySelector('.app-popup-container');

    // append the popup container to the body
    document.body.appendChild(popupContainer);

    let isDragging = false;
    let isHolding = false;
    let startX;
    let scrollLeft;
    let holdTimeout;

    thumbnailContainer.addEventListener('mousedown', (e) => {
      isDragging = false;
      isHolding = false;

      // Set a timeout to detect "hold"
      holdTimeout = setTimeout(() => {
        isHolding = true;
        thumbnailContainer.classList.add('holding');
      }, 150); // Adjust hold duration as needed

      startX = e.pageX - thumbnailContainer.offsetLeft;
      scrollLeft = thumbnailContainer.scrollLeft;
    });

    thumbnailContainer.addEventListener('mouseleave', () => {
      clearTimeout(holdTimeout);
      isDragging = false;
      isHolding = false;
      thumbnailContainer.classList.remove('dragging');
      thumbnailContainer.classList.remove('holding');
    });

    thumbnailContainer.addEventListener('mouseup', (e) => {
      clearTimeout(holdTimeout);

      if (isHolding) {
        thumbnailContainer.classList.remove('holding');
      }

      if (!isDragging && !isHolding) {
        // Trigger click logic
        const clickedItem = e.target.closest('li');
        if (clickedItem) {
          // get the video list
          const videoLoaded = clickedItem.querySelector('video');
          const videoList = clickedItem.querySelector('.app-hidden-video-list').children;

          // remove all app-popup-video-item-container
          const videoContainers = popupContainer.querySelectorAll('.app-popup-video-item-container');
          videoContainers.forEach((container) => {
            container.remove();
          });

          // generate the progress segments
          handleGenerateProgressSegments(videoList);

          // generate the video story videos
          handleGenerateVideoStoryVideos(videoLoaded, videoList);

          const videoItems = popupContainer.querySelectorAll('.app-popup-video-item-container video');
          handleVideoProgressUpdate(videoItems);

          // show the popup add delay
          setTimeout(() => {
            popupContainer.style.display = 'block';
            // make the body not scrollable
            document.body.style.overflow = 'hidden';
          }, 300);
        }
      }

      isDragging = false;
      isHolding = false;
      thumbnailContainer.classList.remove('dragging');
    });

    thumbnailContainer.addEventListener('mousemove', (e) => {
      clearTimeout(holdTimeout); // Cancel the hold detection if the user starts moving
      if (isHolding) {
        isDragging = true;
        thumbnailContainer.classList.add('dragging');
        e.preventDefault();
        const x = e.pageX - thumbnailContainer.offsetLeft;
        const walk = (x - startX) * 2; // Adjust drag speed
        thumbnailContainer.scrollLeft = scrollLeft - walk;
      }
    });

    // close popup
    const popupOverlay = popupContainer.querySelector('.app-popup-backdrop-overlay');
    const popupCloseButton = popupContainer.querySelector('.app-popup-video-container a');

    function handleClosePopup() {
      const videoItems = popupContainer.querySelectorAll('.app-popup-video-item-container video');
      pauseAllVideos(videoItems);

      popupContainer.style.display = 'none';
      // make the body scrollable again
      document.body.style.overflow = 'auto';
    }

    popupOverlay.addEventListener('click', (e) => {
      // prevent the click event from bubbling up to the thumbnail container
      e.stopPropagation();
      handleClosePopup();
    });

    popupCloseButton.addEventListener('click', (e) => {
      e.preventDefault();
      //add delay to allow the video to stop playing
      setTimeout(() => {
        handleClosePopup();
      }, 300);
    });

    let currentIndex = 0;
    let isVideoMuted = false;

    // Video popup container
    const targetContainer = popupContainer.querySelector('.app-popup-video-container');
    const altTextContainer = popupContainer.querySelector('.app-popup-video-alt-text');

    function handleGenerateVideoStoryVideos(videoLoaded, videoList) {
      
      altTextContainer.innerHTML = videoList[0].getAttribute('data-alt-text');

      const clonedVideo = videoLoaded.cloneNode(true);
      clonedVideo.setAttribute('data-alt-text', videoList[0].getAttribute('data-alt-text'));
      const videoItemContainer = document.createElement('div');
      videoItemContainer.classList.add('app-popup-video-item-container');

      // remove loop attributes
      clonedVideo.removeAttribute('loop');
      clonedVideo.muted = false;
      videoItemContainer.appendChild(clonedVideo);

      targetContainer.appendChild(videoItemContainer);

      const videoElements = [];

      // generate video items from the video list
      Array.from(videoList).forEach((video, index) => {
        if (index === 0) return; // Skip the first video since it's already loaded

        const videoItemContainer = document.createElement('div');
        videoItemContainer.classList.add('app-popup-video-item-container');
        videoItemContainer.classList.add('app-popup-video-item-container--hidden');

        const videoItem = document.createElement('video');
        videoItem.setAttribute('playsinline', '');
        videoItem.setAttribute('data-alt-text', video.getAttribute('data-alt-text'));
        videoItem.src = video.getAttribute('data-video-group-list');
        videoItemContainer.appendChild(videoItem);

        targetContainer.appendChild(videoItemContainer);
        // Initialize play next functionality
        videoElements.push(videoItem);
      });

      // Add the first video to the list
      videoElements.unshift(clonedVideo);

      // add event listner to each video
      Array.from(videoElements).forEach((video, index) => {
        video.addEventListener('ended', () => {
          console.log('video ended'); 
          if (index < videoElements.length - 1) {
            // Play the next video
            currentIndex = index + 1;
          } else {
            // Loop back to the first video when the last video ends
            currentIndex = 0;
          }
          switchVideo(videoElements);
        });
      });

      // Initialize play next functionality
      handlePlayNext(videoElements);
      handlePlayPrevious(videoElements);
      handleMuteToggle(videoElements);
    }

    function handleGenerateProgressSegments(videoList) {
      const targetContainer = document.querySelector('.app-popup-video-progress'); // Select the container

      // Remove all existing progress segments
      const progressSegments = targetContainer.querySelectorAll('.app-video-progress-segment');
      progressSegments.forEach((segment) => {
        segment.remove();
      });

      // Loop through the videoList array and create segments
      Array.from(videoList).forEach((video) => {
        // Create the segment container
        const segment = document.createElement('div');
        segment.classList.add('app-video-progress-segment');

        // Create the progress fill
        const progressFill = document.createElement('div');
        progressFill.classList.add('app-video-progress-fill');

        // Append the progress fill to the segment
        segment.appendChild(progressFill);

        // Append the segment to the target container
        targetContainer.appendChild(segment);
      });
    }

    function handleVideoProgressUpdate(videoList) {
      const progressSegments = popupContainer.querySelectorAll('.app-video-progress-segment .app-video-progress-fill');

      // Add event listeners to each video to update the progress bar
      Array.from(videoList).forEach((video, index) => {
        video.addEventListener('timeupdate', () => {
          const progress = (video.currentTime / video.duration) * 100 || 0;

          // Update the corresponding progress fill using translateX
          const progressFill = progressSegments[index];
          if (progressFill) {
            progressFill.style.transform = `translateX(${progress - 100}%)`;
          }
        });
      });
    }

    function handlePlayNext(videoItems) {
      // Handle manual play next (optional, e.g., for a button)
      const nextButton = popupContainer.querySelector('.app-popup-nav-next');
      if (nextButton) {
        nextButton.addEventListener('click', (e) => {
          e.preventDefault();
          if (currentIndex < videoItems.length - 1) {
            currentIndex += 1;
          } else {
            currentIndex = 0; // Loop back to the first video
          }
          console.log('active Index', currentIndex);
          // set video alt text
          altTextContainer.innerHTML = videoItems[currentIndex].getAttribute('data-alt-text');
          switchVideo(videoItems);
        });
      }
    }

    function handlePlayPrevious(videoItems, altTextContainer) {
      // Handle manual play previous (e.g., for a button)
      const previousButton = popupContainer.querySelector('.app-popup-nav-prev');
      if (previousButton) {
        previousButton.addEventListener('click', (e) => {
          e.preventDefault();
          // set video alt text
          if (currentIndex > 0) {
            currentIndex -= 1; // Move to the previous video
          } else {
            currentIndex = videoItems.length - 1; // Loop back to the last video
          }
          switchVideo(videoItems);
        });

      }
      console.log('active Index', currentIndex);
    }

    // Helper function to switch videos
    function switchVideo(videoItems) {
      // Hide the current video and show the next one
      videoItems.forEach((video, i) => {
        const container = video.closest('.app-popup-video-item-container');
        if (i === currentIndex) {
          container.classList.remove('app-popup-video-item-container--hidden');
          video.play(); // Automatically play the next video
        } else {
          container.classList.add('app-popup-video-item-container--hidden');
          video.pause(); // Pause other videos
        }
      });

      // Scroll to the active video container
      const currentVideoContainer = videoItems[currentIndex].closest('.app-popup-video-item-container');
      if (currentVideoContainer) {
        currentVideoContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    function handleMuteToggle(videoItems) {
      const muteToggleButton = document.querySelector('.app-popup-audio-control');

      muteToggleButton.addEventListener('click', (e) => {
        e.preventDefault(); // Prevent default anchor behavior

        // Check if the button currently has the `is-active` class
        const isIconMuted = muteToggleButton.querySelector('.app-popup-action').classList.contains('is-active');

        // Toggle the mute state for all videos
        Array.from(videoItems).forEach((video) => {
          video.muted = !isVideoMuted;
        });

        isVideoMuted = !isVideoMuted;

        // Toggle the `is-active` class on the icons
        if (isIconMuted) {
          muteToggleButton.querySelector('.app-popup-action').classList.remove('is-active');
          muteToggleButton.querySelector('.app-popup-action--muted').classList.add('is-active');
        } else {
          muteToggleButton.querySelector('.app-popup-action').classList.add('is-active');
          muteToggleButton.querySelector('.app-popup-action--muted').classList.remove('is-active');
        }
      });
    }

    // Pause all videos
    function pauseAllVideos(videoItems) {
      Array.from(videoItems).forEach((video) => {
        video.pause(); // Pause the video
        video.currentTime = 0; // Optionally reset the playback to the start
      });
    }
  });
</script>
