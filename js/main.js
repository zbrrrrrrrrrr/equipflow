/* ============================================
   EQUIPFLOW — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---------- Check for successful submission redirect ----------
  if (window.location.search.includes('submitted=true')) {
    const funnelCard = document.querySelector('.funnel-card');
    if (funnelCard) {
      funnelCard.innerHTML = '<div style="text-align:center;padding:60px 20px;"><div style="width:64px;height:64px;border-radius:50%;background:#e6f9ed;display:flex;align-items:center;justify-content:center;font-size:2rem;margin:0 auto 16px;">&#10003;</div><h3 style="margin-bottom:8px;color:#0a0a0a;">Application Received!</h3><p style="color:#495057;">Our team will reach out shortly. Call <a href="tel:8134006567" style="color:#0071e3;">(813) 400-6567</a> for immediate assistance.</p></div>';
    }
    // Clean up URL
    window.history.replaceState({}, '', window.location.pathname);
  }

  // ---------- Mobile Navigation ----------
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileNav = document.querySelector('.mobile-nav');

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      mobileNav.classList.toggle('active');
      mobileToggle.classList.toggle('active');
      document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('active');
        mobileToggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ---------- Scroll Animations ----------
  const fadeEls = document.querySelectorAll('.fade-up, .stagger');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  fadeEls.forEach(el => observer.observe(el));

  // ---------- FAQ Accordion ----------
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      faqItems.forEach(i => i.classList.remove('active'));
      if (!isActive) item.classList.add('active');
    });
  });

  // ---------- Counter Animation ----------
  const counters = document.querySelectorAll('[data-count]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'));
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 2000;
    const start = performance.now();

    if (target === 0) {
      el.textContent = prefix + '0' + suffix;
      return;
    }

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = prefix + current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  // ============================================
  // Funnel State Machine
  // ============================================
  const funnelData = {
    financingAmount: '',
    industry: '',
    businessAge: '',
    creditScore: '',
    fullName: '',
    phone: '',
    email: '',
    businessName: ''
  };

  const funnelKeys = ['financingAmount', 'industry', 'businessAge', 'creditScore'];
  let currentStep = 1;
  const totalSteps = 5;

  const funnelStepsContainer = document.getElementById('funnelStepsContainer');
  const funnelProgressFill = document.getElementById('funnelProgressFill');
  const funnelStepCounter = document.getElementById('funnelStepCounter');

  if (funnelStepsContainer) {

    // --- Show Step ---
    function showStep(stepNumber, direction) {
      const currentStepEl = funnelStepsContainer.querySelector('.funnel-step.active');
      const nextStepEl = funnelStepsContainer.querySelector(`.funnel-step[data-step="${stepNumber}"]`);

      if (!nextStepEl) return;

      if (currentStepEl && currentStepEl !== nextStepEl) {
        currentStepEl.classList.remove('active');
        currentStepEl.style.display = 'none';
      }

      nextStepEl.style.display = 'block';
      nextStepEl.classList.add('active');

      if (direction === 'forward') {
        nextStepEl.style.animation = 'none';
        nextStepEl.offsetHeight;
        nextStepEl.style.animation = 'slideInRight 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) forwards';
      } else if (direction === 'back') {
        nextStepEl.style.animation = 'none';
        nextStepEl.offsetHeight;
        nextStepEl.style.animation = 'slideInLeft 0.35s cubic-bezier(0.25, 0.1, 0.25, 1) forwards';
      }

      currentStep = stepNumber;
      updateProgress();
    }

    // --- Update Progress ---
    function updateProgress() {
      const percent = (currentStep / totalSteps) * 100;
      if (funnelProgressFill) {
        funnelProgressFill.style.width = percent + '%';
      }
      if (funnelStepCounter) {
        funnelStepCounter.textContent = 'Step ' + currentStep + ' of ' + totalSteps;
      }
    }

    // --- Option Selection (auto-advance) ---
    const allOptions = funnelStepsContainer.querySelectorAll('.funnel-option');
    allOptions.forEach(option => {
      option.addEventListener('click', function () {
        const step = this.closest('.funnel-step');
        const stepNum = parseInt(step.getAttribute('data-step'), 10);

        // Remove selected from siblings
        step.querySelectorAll('.funnel-option').forEach(sib => sib.classList.remove('selected'));

        // Add selected
        this.classList.add('selected');

        // Store value
        const value = this.getAttribute('data-value');
        if (stepNum >= 1 && stepNum <= funnelKeys.length) {
          funnelData[funnelKeys[stepNum - 1]] = value;
        }

        // Auto-advance after short delay
        setTimeout(() => {
          if (currentStep < totalSteps) {
            showStep(currentStep + 1, 'forward');
          }
        }, 400);
      });
    });

    // --- Back Buttons ---
    const backButtons = funnelStepsContainer.querySelectorAll('.funnel-back');
    backButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentStep > 1) {
          showStep(currentStep - 1, 'back');
        }
      });
    });

    // --- Form Submit (Last Step) — populate hidden fields before native POST ---
    const funnelForm = document.getElementById('funnelForm');
    if (funnelForm) {
      funnelForm.addEventListener('submit', () => {
        document.getElementById('hiddenAmount').value = funnelData.financingAmount;
        document.getElementById('hiddenIndustry').value = funnelData.industry;
        document.getElementById('hiddenAge').value = funnelData.businessAge;
        document.getElementById('hiddenCredit').value = funnelData.creditScore;
        // Form submits natively via POST to FormSubmit
      });
    }

    // Initialize
    updateProgress();
  }

  // ---------- Contact Form ----------
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;

      const formData = new FormData(contactForm);

      try {
        await fetch('https://formsubmit.co/ajax/inbound@go.nexus', {
          method: 'POST',
          body: formData,
        });

        contactForm.style.display = 'none';
        const success = contactForm.parentElement.querySelector('.form-success');
        if (success) success.classList.add('show');
      } catch (err) {
        btn.textContent = originalText;
        btn.disabled = false;
        alert('Something went wrong. Please try again or call us directly.');
      }
    });
  }

  // ---------- Apply Form ----------
  const applyForm = document.getElementById('applyForm');
  if (applyForm) {
    applyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = applyForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Submitting...';
      btn.disabled = true;

      const formData = new FormData(applyForm);

      try {
        await fetch('https://formsubmit.co/ajax/inbound@go.nexus', {
          method: 'POST',
          body: formData,
        });

        applyForm.style.display = 'none';
        const success = applyForm.parentElement.querySelector('.form-success');
        if (success) success.classList.add('show');
      } catch (err) {
        btn.textContent = originalText;
        btn.disabled = false;
        alert('Something went wrong. Please try again or call us directly.');
      }
    });
  }

  // ---------- Smooth Scroll for anchor links ----------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ---------- Header scroll effect ----------
  const header = document.querySelector('.header');

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 100) {
      header.style.boxShadow = 'var(--shadow-sm)';
    } else {
      header.style.boxShadow = 'none';
    }
  });

});
