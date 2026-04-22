/**
 * AP Meadows - Form Handler
 * Handles booking form validation and submission, FAQ accordion, newsletter
 */

(function () {
  'use strict';

  // ==================== BOOKING FORM ====================
  const bookingForm = document.getElementById('booking-form-el');

  if (bookingForm) {
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    const checkinInput = document.getElementById('b-checkin');
    const checkoutInput = document.getElementById('b-checkout');

    if (checkinInput) checkinInput.setAttribute('min', today);
    if (checkoutInput) checkoutInput.setAttribute('min', today);

    // Update checkout min when checkin changes
    if (checkinInput && checkoutInput) {
      checkinInput.addEventListener('change', function () {
        checkoutInput.setAttribute('min', this.value);
        if (checkoutInput.value && checkoutInput.value <= this.value) {
          checkoutInput.value = '';
        }
      });
    }

    // Validation functions
    function isValidEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function isValidPhone(phone) {
      return /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\./0-9]{7,15}$/.test(phone.replace(/\s/g, ''));
    }

    function setError(fieldId, show) {
      var group = document.getElementById(fieldId).closest('.form-group');
      if (show) {
        group.classList.add('error');
      } else {
        group.classList.remove('error');
      }
    }

    // Real-time validation
    bookingForm.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('blur', function () {
        validateField(this);
      });
      field.addEventListener('input', function () {
        if (this.closest('.form-group').classList.contains('error')) {
          validateField(this);
        }
      });
    });

    function validateField(field) {
      var id = field.id;
      var value = field.value.trim();
      var valid = true;

      if (field.required && !value) {
        valid = false;
      } else if (id === 'b-email' && value && !isValidEmail(value)) {
        valid = false;
      } else if (id === 'b-phone' && value && !isValidPhone(value)) {
        valid = false;
      }

      setError(id, !valid);
      return valid;
    }

    // Submit
    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var isValid = true;
      var requiredFields = ['b-name', 'b-email', 'b-phone', 'b-guests', 'b-checkin', 'b-checkout'];

      requiredFields.forEach(function (id) {
        var field = document.getElementById(id);
        if (!validateField(field)) {
          isValid = false;
        }
      });

      if (!isValid) {
        // Scroll to first error
        var firstError = bookingForm.querySelector('.form-group.error');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Collect data
      var formData = {
        name: document.getElementById('b-name').value,
        email: document.getElementById('b-email').value,
        phone: document.getElementById('b-phone').value,
        guests: document.getElementById('b-guests').value,
        checkin: document.getElementById('b-checkin').value,
        checkout: document.getElementById('b-checkout').value,
        package: document.getElementById('b-package').value,
        requests: document.getElementById('b-requests').value
      };

      // Show success (in production, send to backend/EmailJS)
      var submitBtn = bookingForm.querySelector('button[type="submit"]');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      submitBtn.disabled = true;

      setTimeout(function () {
        submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Booking Request Sent!';
        submitBtn.style.background = '#27ae60';

        // Create success message
        var msg = document.createElement('div');
        msg.style.cssText = 'background:#d4edda;color:#155724;padding:16px 24px;border-radius:8px;margin-top:16px;text-align:center;font-size:0.95rem;';
        msg.innerHTML = '<strong>Thank you, ' + formData.name + '!</strong><br>Your booking request has been received. Our team will confirm your reservation within 2 hours at <strong>' + formData.email + '</strong>.';
        bookingForm.appendChild(msg);

        // console log for demo
        console.log('Booking Data:', formData);

        // Reset after 5 seconds
        setTimeout(function () {
          bookingForm.reset();
          submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Booking Request';
          submitBtn.style.background = '';
          submitBtn.disabled = false;
          if (msg.parentNode) msg.parentNode.removeChild(msg);
        }, 5000);
      }, 1500);
    });
  }

  // ==================== FAQ ACCORDION ====================
  document.querySelectorAll('.faq-item__question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = this.closest('.faq-item');
      var wasOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item').forEach(function (faq) {
        faq.classList.remove('open');
      });

      // Toggle current
      if (!wasOpen) {
        item.classList.add('open');
      }
    });
  });

  // ==================== NEWSLETTER ====================
  var newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = this.querySelector('input');
      var btn = this.querySelector('button');

      if (input.value && isValidEmailSimple(input.value)) {
        btn.textContent = 'Subscribed ✓';
        btn.style.background = '#27ae60';
        input.value = '';
        setTimeout(function () {
          btn.textContent = 'Subscribe';
          btn.style.background = '';
        }, 3000);
      }
    });
  }

  function isValidEmailSimple(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

})();
