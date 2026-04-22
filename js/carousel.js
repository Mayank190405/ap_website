/**
 * AP Meadows - Carousel Module
 * Handles hero slider, testimonials carousel
 */

(function () {
  'use strict';

  // ==================== HERO SLIDER ====================
  const heroSlides = document.querySelectorAll('.hero__slide');
  const heroDots = document.querySelectorAll('.hero__dot');
  let heroIndex = 0;
  let heroInterval;

  function showHeroSlide(index) {
    heroSlides.forEach(function (slide, i) {
      slide.classList.toggle('active', i === index);
    });
    heroDots.forEach(function (dot, i) {
      dot.classList.toggle('active', i === index);
    });
    heroIndex = index;
  }

  function nextHeroSlide() {
    showHeroSlide((heroIndex + 1) % heroSlides.length);
  }

  if (heroSlides.length > 1) {
    heroInterval = setInterval(nextHeroSlide, 5000);

    heroDots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        clearInterval(heroInterval);
        showHeroSlide(parseInt(this.dataset.slide));
        heroInterval = setInterval(nextHeroSlide, 5000);
      });
    });

    // Touch support for Hero Slider
    let heroStartX = 0;
    const heroContent = document.querySelector('.hero');
    if (heroContent) {
      heroContent.addEventListener('touchstart', function (e) {
        heroStartX = e.touches[0].clientX;
      }, { passive: true });

      heroContent.addEventListener('touchend', function (e) {
        let heroEndX = e.changedTouches[0].clientX;
        let diff = heroStartX - heroEndX;
        if (Math.abs(diff) > 50) {
          clearInterval(heroInterval);
          if (diff > 0) {
            showHeroSlide((heroIndex + 1) % heroSlides.length);
          } else {
            showHeroSlide((heroIndex - 1 + heroSlides.length) % heroSlides.length);
          }
          heroInterval = setInterval(nextHeroSlide, 5000);
        }
      }, { passive: true });
    }
  }

  // ==================== TESTIMONIALS CAROUSEL ====================
  const track = document.getElementById('testimonial-track');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');

  if (track && prevBtn && nextBtn) {
    const cards = track.querySelectorAll('.testimonial-card');
    let currentIndex = 0;
    let autoInterval;

    function goToSlide(index) {
      if (index < 0) index = cards.length - 1;
      if (index >= cards.length) index = 0;
      currentIndex = index;
      track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';
    }

    prevBtn.addEventListener('click', function () {
      clearInterval(autoInterval);
      goToSlide(currentIndex - 1);
      autoInterval = setInterval(function () { goToSlide(currentIndex + 1); }, 6000);
    });

    nextBtn.addEventListener('click', function () {
      clearInterval(autoInterval);
      goToSlide(currentIndex + 1);
      autoInterval = setInterval(function () { goToSlide(currentIndex + 1); }, 6000);
    });

    // Auto-play
    autoInterval = setInterval(function () { goToSlide(currentIndex + 1); }, 6000);

    // Touch/swipe support
    let startX = 0;
    let endX = 0;

    track.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', function (e) {
      endX = e.changedTouches[0].clientX;
      const diff = startX - endX;
      if (Math.abs(diff) > 50) {
        clearInterval(autoInterval);
        if (diff > 0) {
          goToSlide(currentIndex + 1);
        } else {
          goToSlide(currentIndex - 1);
        }
        autoInterval = setInterval(function () { goToSlide(currentIndex + 1); }, 6000);
      }
    }, { passive: true });
  }

})();
