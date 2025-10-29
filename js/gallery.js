/* ==========================================
   BIERBAR ZUM KAISER - GALLERY & LIGHTBOX
   Image Gallery with Lightbox Functionality
   ========================================== */

(function() {
    'use strict';

    // ==========================================
    // GALLERY LIGHTBOX
    // ==========================================

    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');

    let currentImageIndex = 0;
    const images = [];

    // Collect all gallery images
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        images.push({
            src: img.src,
            alt: img.alt
        });

        // Click handler to open lightbox
        item.addEventListener('click', () => {
            openLightbox(index);
        });

        // Keyboard accessibility
        item.setAttribute('role', 'button');
        item.setAttribute('tabindex', '0');
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });
    });

    // Open Lightbox
    function openLightbox(index) {
        currentImageIndex = index;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling

        // Focus on close button for accessibility
        setTimeout(() => {
            lightboxClose.focus();
        }, 100);
    }

    // Close Lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
    }

    // Update Lightbox Image
    function updateLightboxImage() {
        if (images[currentImageIndex]) {
            lightboxImage.src = images[currentImageIndex].src;
            lightboxImage.alt = images[currentImageIndex].alt;

            // Add fade animation
            lightboxImage.style.opacity = '0';
            setTimeout(() => {
                lightboxImage.style.transition = 'opacity 0.3s ease';
                lightboxImage.style.opacity = '1';
            }, 50);
        }
    }

    // Next Image
    function nextImage() {
        currentImageIndex = (currentImageIndex + 1) % images.length;
        updateLightboxImage();
    }

    // Previous Image
    function prevImage() {
        currentImageIndex = (currentImageIndex - 1 + images.length) % images.length;
        updateLightboxImage();
    }

    // Event Listeners
    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', (e) => {
            e.stopPropagation();
            nextImage();
        });
    }

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            prevImage();
        });
    }

    // Close on background click
    if (lightbox) {
        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });
    }

    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowRight':
                nextImage();
                break;
            case 'ArrowLeft':
                prevImage();
                break;
        }
    });

    // Touch/Swipe Support for Mobile
    let touchStartX = 0;
    let touchEndX = 0;

    if (lightbox) {
        lightbox.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        lightbox.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, { passive: true });
    }

    function handleSwipe() {
        const swipeThreshold = 50;
        const swipeDistance = touchEndX - touchStartX;

        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                // Swipe right - previous image
                prevImage();
            } else {
                // Swipe left - next image
                nextImage();
            }
        }
    }

    // ==========================================
    // LAZY LOADING FOR GALLERY IMAGES
    // ==========================================

    // Intersection Observer for lazy loading
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;

                // If image has data-src, load it
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }

                // Add loaded class for fade-in effect
                img.classList.add('loaded');

                // Stop observing this image
                observer.unobserve(img);
            }
        });
    }, {
        rootMargin: '50px'
    });

    // Observe all gallery images
    const lazyImages = document.querySelectorAll('.gallery-item img');
    lazyImages.forEach(img => {
        imageObserver.observe(img);
    });

    // ==========================================
    // GALLERY FILTERING (Optional Feature)
    // ==========================================

    // If you want to add category filtering in the future
    const filterButtons = document.querySelectorAll('[data-filter]');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.dataset.filter;

            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            // Filter gallery items
            galleryItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 10);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });

    // ==========================================
    // IMAGE LOADING ERROR HANDLING
    // ==========================================

    lazyImages.forEach(img => {
        img.addEventListener('error', function() {
            // If image fails to load, show placeholder
            this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%23999"%3EBild nicht verfügbar%3C/text%3E%3C/svg%3E';
            this.alt = 'Bild konnte nicht geladen werden';
        });
    });

    // ==========================================
    // PRELOAD ADJACENT IMAGES IN LIGHTBOX
    // ==========================================

    function preloadAdjacentImages() {
        const nextIndex = (currentImageIndex + 1) % images.length;
        const prevIndex = (currentImageIndex - 1 + images.length) % images.length;

        // Preload next and previous images
        [nextIndex, prevIndex].forEach(index => {
            const img = new Image();
            img.src = images[index].src;
        });
    }

    // Call preload when lightbox opens
    lightbox.addEventListener('transitionend', () => {
        if (lightbox.classList.contains('active')) {
            preloadAdjacentImages();
        }
    });

    // ==========================================
    // ACCESSIBILITY IMPROVEMENTS
    // ==========================================

    // Add ARIA labels to lightbox controls
    if (lightboxClose) {
        lightboxClose.setAttribute('aria-label', 'Galerie schließen');
    }
    if (lightboxNext) {
        lightboxNext.setAttribute('aria-label', 'Nächstes Bild');
    }
    if (lightboxPrev) {
        lightboxPrev.setAttribute('aria-label', 'Vorheriges Bild');
    }

    // Announce current image to screen readers
    function announceCurrentImage() {
        const announcement = `Bild ${currentImageIndex + 1} von ${images.length}: ${images[currentImageIndex].alt}`;

        // Create or update live region for screen readers
        let liveRegion = document.getElementById('gallery-live-region');
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = 'gallery-live-region';
            liveRegion.setAttribute('role', 'status');
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.style.cssText = 'position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden;';
            document.body.appendChild(liveRegion);
        }

        liveRegion.textContent = announcement;
    }

    // Update announcement when image changes
    const originalUpdateLightboxImage = updateLightboxImage;
    updateLightboxImage = function() {
        originalUpdateLightboxImage();
        announceCurrentImage();
    };

    // ==========================================
    // PERFORMANCE OPTIMIZATION
    // ==========================================

    // Throttle function for better performance
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Apply throttle to swipe handler if needed
    const throttledHandleSwipe = throttle(handleSwipe, 300);

    // Console log for debugging
    console.log(`%c📸 Gallery initialized with ${images.length} images`, 'color: #8B4513; font-weight: bold;');

})();
