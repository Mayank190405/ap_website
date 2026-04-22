/**
 * AP Meadows - Main Module
 * Scroll reveal animations, lightbox gallery, utility functions
 */

(function () {
  'use strict';
  // ==================== LENIS + GSAP SMOOTH SCROLL ====================
  var lenis;
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.2,
      easing: function(t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smooth: true,
      direction: 'vertical',
      gestureDirection: 'vertical',
      smoothTouch: false,
      touchMultiplier: 2,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function(time) {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }
  // ==================== CUSTOM CURSOR ====================
  if (matchMedia('(pointer: fine)').matches) {
    var cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', function(e) {
      cursor.style.transform = 'translate3d(' + e.clientX + 'px, ' + e.clientY + 'px, 0) translate(-50%, -50%)';
    });

    // We must delegate hover since elements might be added or we just want to catch all
    document.addEventListener('mouseover', function(e) {
      var target = e.target;
      var isHoverable = target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a') || target.closest('button') || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.closest('.gallery-item');
      if (isHoverable) {
        cursor.classList.add('hover');
      }
    });

    document.addEventListener('mouseout', function(e) {
      var target = e.target;
      var isHoverable = target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a') || target.closest('button') || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.closest('.gallery-item');
      if (isHoverable) {
        cursor.classList.remove('hover');
      }
    });
  }

  // ==================== GSAP SCROLL & HOVER ANIMATIONS ====================
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    var reveals = document.querySelectorAll('.reveal');
    reveals.forEach(function(el) {
      // Defer to GSAP purely over CSS transitions
      el.style.transition = 'none';
      
      gsap.fromTo(el, 
        { y: 50, opacity: 0 }, 
        {
          y: 0,
          opacity: 1,
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            toggleActions: "play none none none"
          }
        }
      );
    });

    // Premium image hover fx
    var galleryItems = document.querySelectorAll('.gallery-item');
    galleryItems.forEach(function(item) {
      var img = item.querySelector('img');
      if (img) {
        item.addEventListener('mouseenter', function() {
          gsap.to(img, { scale: 1.08, duration: 1.2, ease: "power3.out" });
        });
        item.addEventListener('mouseleave', function() {
          gsap.to(img, { scale: 1, duration: 1.2, ease: "power3.out" });
        });
      }
    });
  } else {
    // Fallback native behavior
    function initScrollReveal() {
      var reveals = document.querySelectorAll('.reveal');
      if (!reveals.length) return;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });
      reveals.forEach(function (el) { observer.observe(el); });
    }
    initScrollReveal();
  }

  // ==================== PARALLAX HERO ====================
  // JS Parallax disabled. Handled natively to prevent scroll flickering with Lenis.

  // ==================== LIGHTBOX GALLERY ====================
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');

  if (lightbox) {
    var galleryItems = document.querySelectorAll('[data-gallery]');
    var galleryImages = [];
    var currentGalleryIndex = 0;

    galleryItems.forEach(function (item, index) {
      var img = item.querySelector('img');
      if (img) {
        galleryImages.push(img.src);
        item.addEventListener('click', function () {
          currentGalleryIndex = index;
          openLightbox(img.src);
        });
      }
    });

    function openLightbox(src) {
      lightboxImg.src = src;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      lightboxImg.src = '';
    }

    function navigateLightbox(direction) {
      currentGalleryIndex += direction;
      if (currentGalleryIndex < 0) currentGalleryIndex = galleryImages.length - 1;
      if (currentGalleryIndex >= galleryImages.length) currentGalleryIndex = 0;
      lightboxImg.src = galleryImages[currentGalleryIndex];
    }

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', function () { navigateLightbox(-1); });
    if (lightboxNext) lightboxNext.addEventListener('click', function () { navigateLightbox(1); });

    // Touch support for swiping in lightbox
    var startX = 0;
    lightbox.addEventListener('touchstart', function(e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function(e) {
      var endX = e.changedTouches[0].clientX;
      var diffX = startX - endX;
      if (Math.abs(diffX) > 50) {
        if (diffX > 0) {
          navigateLightbox(1); // Swipe left -> Next
        } else {
          navigateLightbox(-1); // Swipe right -> Previous
        }
      }
    }, { passive: true });

    // Close on background click
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });
  }

  // ==================== LAZY LOAD IMAGES ====================
  if ('IntersectionObserver' in window) {
    var lazyImages = document.querySelectorAll('img[loading="lazy"]');
    var imgObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          imgObserver.unobserve(img);
        }
      });
    });

    lazyImages.forEach(function (img) {
      imgObserver.observe(img);
    });
  }

  // ==================== SMOOTH SCROLL ON PAGE LOAD (Hash) ====================
  if (window.location.hash) {
    setTimeout(function () {
      var target = document.querySelector(window.location.hash);
      if (target) {
        var headerH = document.getElementById('site-header');
        var offset = headerH ? headerH.offsetHeight : 0;
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - offset - 20,
          behavior: 'smooth'
        });
      }
    }, 300);
  }

  // ==================== COUNTER ANIMATION ====================
  function animateCounters() {
    var counters = document.querySelectorAll('.stat-item__value');
    counters.forEach(function (counter) {
      var text = counter.textContent;
      // Only animate numbers
      var match = text.match(/^([\d,]+)/);
      if (match) {
        var target = parseInt(match[1].replace(/,/g, ''));
        var suffix = text.replace(match[1], '');
        var duration = 1500;
        var startTime = null;

        function step(timestamp) {
          if (!startTime) startTime = timestamp;
          var progress = Math.min((timestamp - startTime) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          var current = Math.floor(eased * target);
          counter.textContent = current.toLocaleString('en-IN') + suffix;
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        }

        var obs = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) {
            requestAnimationFrame(step);
            obs.unobserve(counter);
          }
        }, { threshold: 0.5 });

        obs.observe(counter);
      }
    });
  }

  // ==================== SPEC MORPH MODAL ====================
  var specModal = document.getElementById('spec-modal');
  var specModalBg = document.getElementById('spec-modal-bg');
  var specModalContainer = document.querySelector('.spec-modal__container');
  var specModalClose = document.getElementById('spec-modal-close');
  
  if (specModal && typeof gsap !== 'undefined') {
    var specIcons = document.querySelectorAll('.spec-item__icon');
    
    specIcons.forEach(function(icon) {
      icon.addEventListener('click', function(e) {
        e.stopPropagation();
        var parent = icon.closest('.spec-item');
        if (!parent) return;

        // Data Retrieval
        var title = parent.querySelector('.spec-item__label').textContent;
        var subtitle = parent.querySelector('.spec-item__value').textContent;
        var desc = parent.querySelector('.spec-item__details').textContent;
        var iconHtml = icon.innerHTML;

        // Populate
        document.getElementById('spec-modal-title').textContent = title;
        document.getElementById('spec-modal-subtitle').textContent = subtitle;
        document.getElementById('spec-modal-desc').textContent = desc;
        document.getElementById('spec-modal-icon').innerHTML = iconHtml;

        // Position for morph
        var rect = icon.getBoundingClientRect();
        
        // Open Animation
        specModal.classList.add('is-open');
        document.body.style.overflow = 'hidden';

        gsap.set(specModalBg, { 
          clipPath: `circle(0% at ${rect.left + rect.width/2}px ${rect.top + rect.height/2}px)`,
          opacity: 1 
        });

        gsap.to(specModalBg, {
          clipPath: `circle(150% at ${rect.left + rect.width/2}px ${rect.top + rect.height/2}px)`,
          duration: 1,
          ease: "power3.inOut"
        });

        gsap.fromTo(specModalContainer, 
          { y: 50, opacity: 0, scale: 0.9 }, 
          { y: 0, opacity: 1, scale: 1, duration: 0.8, delay: 0.4, ease: "back.out(1.7)" }
        );
      });
    });

    function closeSpecModal() {
      gsap.to(specModalContainer, { y: 30, opacity: 0, scale: 0.95, duration: 0.4, ease: "power2.in" });
      gsap.to(specModalBg, { opacity: 0, duration: 0.5, delay: 0.2, onComplete: function() {
        specModal.classList.remove('is-open');
        document.body.style.overflow = '';
      }});
    }

    if (specModalClose) specModalClose.addEventListener('click', closeSpecModal);
    specModalBg.addEventListener('click', closeSpecModal);
  }

  animateCounters();

})();
