/* ==========================================================================
   Iron Metric Studios — Client Interactions (Vanilla JS, Zero Dependencies)
   ========================================================================== */

(function () {
  'use strict';

  const OFFICIAL_EMAIL = 'vishnu@ironmetricstudios.co.in';

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!navToggle || !mobileMenu) return;
    mobileMenu.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', function () {
      const currentlyOpen = mobileMenu.classList.contains('is-open');
      setMenuOpen(!currentlyOpen);
    });

    // Close menu when clicking a navigation link inside it
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    // Close menu on Escape key
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    // Close menu if viewport widens past mobile breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. CAD Portfolio Category Filtering
     ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
  const portfolioCards = document.querySelectorAll('.portfolio-card[data-category]');
  const portfolioCount = document.getElementById('portfolio-count');

  if (filterButtons.length > 0 && portfolioCards.length > 0) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const selected = btn.getAttribute('data-filter');

        filterButtons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        let visibleCount = 0;
        portfolioCards.forEach(function (card) {
          const category = card.getAttribute('data-category');
          const matches = selected === 'all' || category === selected;
          card.hidden = !matches;
          if (matches) visibleCount += 1;
        });

        if (portfolioCount) {
          portfolioCount.textContent =
            visibleCount === 1
              ? 'SHOWING 01 CASE STUDY'
              : 'SHOWING 0' + visibleCount + ' CASE STUDIES';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Clipboard Copy Helpers (One-Click Email Fallback)
     ------------------------------------------------------------------------ */
  function copyText(text, onSuccess, onError) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess, onError);
      return;
    }

    // Legacy textarea fallback for non-HTTPS local file:// previews
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(temp);
      if (ok) {
        onSuccess();
      } else {
        onError();
      }
    } catch (err) {
      document.body.removeChild(temp);
      onError();
    }
  }

  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    const defaultLabel = copyEmailBtn.textContent;
    copyEmailBtn.addEventListener('click', function () {
      copyText(
        OFFICIAL_EMAIL,
        function () {
          copyEmailBtn.textContent = 'Copied!';
          setTimeout(function () {
            copyEmailBtn.textContent = defaultLabel;
          }, 2200);
        },
        function () {
          copyEmailBtn.textContent = 'Copy Failed';
          setTimeout(function () {
            copyEmailBtn.textContent = defaultLabel;
          }, 2200);
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     4. Static Contact / Inquiry Form (Mailto Composer + Clipboard Fallback)
     ------------------------------------------------------------------------ */
  const inquiryForm = document.getElementById('inquiry-form');
  const formStatus = document.getElementById('form-status');
  const copyInquiryBtn = document.getElementById('copy-inquiry-btn');

  function buildInquiryPayload() {
    const name = (document.getElementById('contact-name')?.value || '').trim();
    const email = (document.getElementById('contact-email')?.value || '').trim();
    const projectType = (document.getElementById('contact-type')?.value || '3D CAD Modeling').trim();
    const message = (document.getElementById('contact-message')?.value || '').trim();

    const subject = '[Iron Metric Studios] ' + projectType + (name ? ' — ' + name : '');
    const bodyLines = [
      'Name: ' + name,
      'Reply-To Email: ' + email,
      'Project Type: ' + projectType,
      '',
      'Project Details:',
      message
    ];
    return {
      name: name,
      email: email,
      projectType: projectType,
      message: message,
      subject: subject,
      body: bodyLines.join('\n')
    };
  }

  function setStatus(text, isError) {
    if (!formStatus) return;
    formStatus.textContent = text;
    formStatus.classList.toggle('form-status--error', Boolean(isError));
  }

  if (inquiryForm) {
    inquiryForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const payload = buildInquiryPayload();

      if (!payload.name || !payload.email || !payload.message) {
        setStatus('Please complete your name, email address, and project message.', true);
        return;
      }

      const mailtoUri =
        'mailto:' +
        encodeURIComponent(OFFICIAL_EMAIL) +
        '?subject=' +
        encodeURIComponent(payload.subject) +
        '&body=' +
        encodeURIComponent(payload.body);

      setStatus('Opening your email client for ' + OFFICIAL_EMAIL + '...', false);
      window.location.href = mailtoUri;
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener('click', function () {
      const payload = buildInquiryPayload();
      const formatted =
        'To: ' + OFFICIAL_EMAIL + '\n' +
        'Subject: ' + payload.subject + '\n\n' +
        payload.body;

      copyText(
        formatted,
        function () {
          setStatus('Inquiry details copied to clipboard. Send directly to ' + OFFICIAL_EMAIL + '.', false);
        },
        function () {
          setStatus('Could not copy automatically. Please email ' + OFFICIAL_EMAIL + ' directly.', true);
        }
      );
    });
  }
})();
