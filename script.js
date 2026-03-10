/* ============================================
   久屋パーク歯科 口ゴボ矯正LP - JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // --- Header scroll effect ---
  const header = document.querySelector('.header');
  const handleScroll = () => {
    if (window.scrollY > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // --- Scroll animation (Intersection Observer) ---
  const fadeTargets = document.querySelectorAll(
    '.problem-item, .type-card, .reason-item, .price-card, .flow-step, .case-item, .faq-list, .fv-proof-item, .fv-ba-card, .credential-item, .trust-item'
  );

  fadeTargets.forEach(el => el.classList.add('fade-in'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        // stagger animation
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, index * 80);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  fadeTargets.forEach(el => observer.observe(el));

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        const headerHeight = header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // --- Counter animation for FV proof numbers ---
  const animateCounter = (el, target, suffix = '') => {
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(start + (target - start) * eased);

      el.textContent = current.toLocaleString() + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  };

  // Observe proof items for counter animation
  const proofItems = document.querySelectorAll('.fv-proof-item');
  const proofObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const numEl = entry.target.querySelector('.fv-proof-num');
        const text = numEl.textContent;
        const num = parseFloat(text.replace(/,/g, ''));

        if (text.includes('.')) {
          // decimal
          const decimals = text.split('.')[1].length;
          const duration = 2000;
          const startTime = performance.now();
          const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            const current = (num * eased).toFixed(decimals);
            numEl.textContent = current;
            if (progress < 1) requestAnimationFrame(update);
          };
          requestAnimationFrame(update);
        } else {
          animateCounter(numEl, num);
        }

        proofObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  proofItems.forEach(item => proofObserver.observe(item));

  // --- Case filter & "もっと見る" ---
  const INITIAL_SHOW = 8;
  const caseItems = document.querySelectorAll('.case-item');
  const filterBtns = document.querySelectorAll('.case-filter-btn');
  const moreBtn = document.getElementById('caseMoreBtn');
  let currentFilter = 'all';
  let showAll = false;

  const updateCases = () => {
    let visibleCount = 0;
    let totalMatch = 0;

    caseItems.forEach(item => {
      const cats = item.dataset.category || '';
      const matches = currentFilter === 'all' || cats.includes(currentFilter);

      if (matches) {
        totalMatch++;
        if (showAll || visibleCount < INITIAL_SHOW) {
          item.classList.remove('hidden');
          visibleCount++;
        } else {
          item.classList.add('hidden');
        }
      } else {
        item.classList.add('hidden');
      }
    });

    // Update "もっと見る" button
    if (moreBtn) {
      const remaining = totalMatch - INITIAL_SHOW;
      if (remaining > 0 && !showAll) {
        moreBtn.classList.remove('hidden');
        moreBtn.querySelector('.case-more-count').textContent = `（残り${remaining}件）`;
      } else {
        moreBtn.classList.add('hidden');
      }
    }
  };

  // Filter button clicks
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      showAll = false;
      updateCases();
    });
  });

  // "もっと見る" click
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      showAll = true;
      updateCases();
    });
  }

  // Initial state
  updateCases();

});
