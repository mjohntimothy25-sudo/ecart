/*
 * FoodExpress - Slider / Carousel System (slider.js)
 * High performance, touch responsive custom carousels
 */

(function () {
  class FoodExpressSlider {
    constructor(container, options = {}) {
      this.container = container;
      this.track = container.querySelector('.slider-track');
      this.slides = Array.from(container.querySelectorAll('.slider-slide'));
      this.dotsContainer = container.querySelector('.slider-dots');
      
      this.options = Object.assign({
        autoplay: true,
        autoplaySpeed: 5000,
        loop: true,
        slidesToShow: 1
      }, options);

      this.currentIndex = 0;
      this.autoplayTimer = null;
      this.isDragging = false;
      this.startX = 0;
      this.currentX = 0;
      this.prevTranslation = 0;
      this.currentTranslation = 0;
      
      this.init();
    }

    init() {
      if (!this.track || this.slides.length === 0) return;

      this.createDots();
      this.updateSlideWidths();
      this.bindEvents();
      this.goTo(0);
      this.startAutoplay();

      window.addEventListener('resize', () => {
        this.updateSlideWidths();
        this.goTo(this.currentIndex);
      });
    }

    createDots() {
      if (!this.dotsContainer) return;
      this.dotsContainer.innerHTML = '';
      
      const count = Math.ceil(this.slides.length / this.options.slidesToShow);
      for (let i = 0; i < count; i++) {
        const dot = document.createElement('span');
        dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
        dot.addEventListener('click', () => {
          this.goTo(i * this.options.slidesToShow);
          this.stopAutoplay();
          this.startAutoplay();
        });
        this.dotsContainer.appendChild(dot);
      }
    }

    updateSlideWidths() {
      const parentWidth = this.container.clientWidth;
      const width = parentWidth / this.options.slidesToShow;
      this.slides.forEach(slide => {
        slide.style.width = `${width}px`;
      });
    }

    bindEvents() {
      // Touch/mouse events
      this.track.addEventListener('touchstart', (e) => this.dragStart(e));
      this.track.addEventListener('touchmove', (e) => this.dragMove(e));
      this.track.addEventListener('touchend', () => this.dragEnd());
      
      this.track.addEventListener('mousedown', (e) => this.dragStart(e));
      this.track.addEventListener('mousemove', (e) => this.dragMove(e));
      this.track.addEventListener('mouseup', () => this.dragEnd());
      this.track.addEventListener('mouseleave', () => {
        if (this.isDragging) this.dragEnd();
      });
    }

    dragStart(e) {
      this.isDragging = true;
      this.startX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
      this.track.style.transition = 'none';
      this.stopAutoplay();
    }

    dragMove(e) {
      if (!this.isDragging) return;
      this.currentX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
      const diffX = this.currentX - this.startX;
      this.currentTranslation = this.prevTranslation + diffX;
      this.track.style.transform = `translateX(${this.currentTranslation}px)`;
    }

    dragEnd() {
      this.isDragging = false;
      const diffX = this.currentX - this.startX;
      const threshold = this.container.clientWidth / 4;
      
      if (Math.abs(diffX) > threshold) {
        if (diffX > 0) {
          this.prev();
        } else {
          this.next();
        }
      } else {
        this.goTo(this.currentIndex);
      }
      
      this.startAutoplay();
    }

    goTo(index) {
      const maxIndex = this.slides.length - this.options.slidesToShow;
      this.currentIndex = Math.max(0, Math.min(index, maxIndex));
      
      const width = this.slides[0].clientWidth;
      this.currentTranslation = -this.currentIndex * width;
      this.prevTranslation = this.currentTranslation;
      
      this.track.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
      this.track.style.transform = `translateX(${this.currentTranslation}px)`;
      
      this.updateDots();
    }

    next() {
      const maxIndex = this.slides.length - this.options.slidesToShow;
      if (this.currentIndex >= maxIndex) {
        if (this.options.loop) {
          this.goTo(0);
        } else {
          this.goTo(this.currentIndex);
        }
      } else {
        this.goTo(this.currentIndex + 1);
      }
    }

    prev() {
      if (this.currentIndex <= 0) {
        if (this.options.loop) {
          this.goTo(this.slides.length - this.options.slidesToShow);
        } else {
          this.goTo(0);
        }
      } else {
        this.goTo(this.currentIndex - 1);
      }
    }

    updateDots() {
      if (!this.dotsContainer) return;
      const dots = Array.from(this.dotsContainer.querySelectorAll('.slider-dot'));
      if (dots.length === 0) return;
      
      dots.forEach(dot => dot.classList.remove('active'));
      const activeDotIndex = Math.floor(this.currentIndex / this.options.slidesToShow);
      if (dots[activeDotIndex]) {
        dots[activeDotIndex].classList.add('active');
      }
    }

    startAutoplay() {
      if (this.options.autoplay && !this.autoplayTimer) {
        this.autoplayTimer = setInterval(() => {
          this.next();
        }, this.options.autoplaySpeed);
      }
    }

    stopAutoplay() {
      if (this.autoplayTimer) {
        clearInterval(this.autoplayTimer);
        this.autoplayTimer = null;
      }
    }
  }

  // Bind sliders globally once document is loaded
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.foodexpress-slider').forEach(sliderEl => {
      const isReview = sliderEl.classList.contains('reviews-slider');
      new FoodExpressSlider(sliderEl, {
        autoplay: true,
        autoplaySpeed: isReview ? 6000 : 5000,
        slidesToShow: isReview ? (window.innerWidth > 992 ? 3 : window.innerWidth > 768 ? 2 : 1) : 1,
        loop: true
      });
    });
  });

  // Export
  window.FoodExpressSlider = FoodExpressSlider;
})();
