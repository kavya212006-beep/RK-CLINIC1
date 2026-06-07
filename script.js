(function () {
  "use strict";

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const loader = qs("#loader");
  const header = qs("#siteHeader");
  const nav = qs("#mainNav");
  const menuToggle = qs("#menuToggle");
  const themeToggle = qs("#themeToggle");
  const scrollTop = qs("#scrollTop");
  const productSearch = qs("#productSearch");
  const categoryFilter = qs("#categoryFilter");
  const productCards = qsa(".product-card");
  const emptyState = qs("#emptyState");

  window.addEventListener("load", () => {
    loader?.classList.add("hidden");
  });

  function syncHeader() {
    const scrolled = window.scrollY > 24;
    header?.classList.toggle("scrolled", scrolled);
    scrollTop?.classList.toggle("visible", window.scrollY > 600);
  }

  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  menuToggle?.addEventListener("click", () => {
    nav?.classList.toggle("open");
    menuToggle.classList.toggle("open");
  });

  qsa(".nav a, .header-cta, .footer a").forEach((link) => {
    link.addEventListener("click", () => {
      nav?.classList.remove("open");
      menuToggle?.classList.remove("open");
    });
  });

  const sections = qsa("main section[id]");
  const navLinks = qsa(".nav a");
  const activeNavObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
          });
        });
      }, { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 })
    : null;

  sections.forEach((section) => activeNavObserver?.observe(section));

  themeToggle?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("rkDentalTheme", isDark ? "dark" : "light");
    themeToggle.textContent = isDark ? "☀" : "☾";
  });

  if (localStorage.getItem("rkDentalTheme") === "dark") {
    document.body.classList.add("dark");
    if (themeToggle) themeToggle.textContent = "☀";
  }

  scrollTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" })
    : null;

  qsa(".reveal").forEach((element) => {
    if (revealObserver) revealObserver.observe(element);
    else element.classList.add("visible");
  });

  const counterObserver = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      }, { threshold: 0.5 })
    : null;

  qsa("[data-counter]").forEach((counter) => {
    if (counterObserver) counterObserver.observe(counter);
    else animateCounter(counter);
  });

  function animateCounter(counter) {
    const target = Number(counter.dataset.counter || "0");
    const duration = 1600;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(frame);
      else counter.textContent = target.toLocaleString("en-IN");
    }

    requestAnimationFrame(frame);
  }

  function setupSlider(rootSelector, slideSelector, prevSelector, nextSelector, intervalTime) {
    const root = qs(rootSelector);
    if (!root) return;

    const slides = qsa(slideSelector, root);
    const prev = qs(prevSelector, root);
    const next = qs(nextSelector, root);
    let activeIndex = 0;
    let timer;

    function showSlide(index) {
      slides[activeIndex]?.classList.remove("active");
      activeIndex = (index + slides.length) % slides.length;
      slides[activeIndex]?.classList.add("active");
    }

    function restart() {
      clearInterval(timer);
      timer = setInterval(() => showSlide(activeIndex + 1), intervalTime);
    }

    prev?.addEventListener("click", () => {
      showSlide(activeIndex - 1);
      restart();
    });

    next?.addEventListener("click", () => {
      showSlide(activeIndex + 1);
      restart();
    });

    root.addEventListener("mouseenter", () => clearInterval(timer));
    root.addEventListener("mouseleave", restart);
    restart();
  }

  setupSlider("#imageSlider", ".slide", "[data-slider-prev]", "[data-slider-next]", 4800);
  setupSlider("#testimonialSlider", ".testimonial", "[data-testimonial-prev]", "[data-testimonial-next]", 6200);

  function filterProducts() {
    const query = (productSearch?.value || "").trim().toLowerCase();
    const category = categoryFilter?.value || "all";
    let visibleCount = 0;

    productCards.forEach((card) => {
      const name = (card.dataset.name || "").toLowerCase();
      const text = card.textContent.toLowerCase();
      const cardCategory = card.dataset.category || "";
      const matchesSearch = !query || name.includes(query) || text.includes(query);
      const matchesCategory = category === "all" || cardCategory === category;
      const visible = matchesSearch && matchesCategory;

      card.style.display = visible ? "" : "none";
      if (visible) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.style.display = visibleCount ? "none" : "block";
    }
  }

  productSearch?.addEventListener("input", filterProducts);
  categoryFilter?.addEventListener("change", filterProducts);

  qsa(".faq-item button").forEach((button) => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const isOpen = item?.classList.contains("open");
      qsa(".faq-item.open").forEach((openItem) => {
        if (openItem !== item) openItem.classList.remove("open");
      });
      item?.classList.toggle("open", !isOpen);
    });
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];
  qsa('input[type="date"]').forEach((input) => {
    input.min = minDate;
  });

  function validateField(field) {
    const valid = field.checkValidity();
    field.classList.toggle("invalid", !valid);
    const row = field.closest(".form-row");
    row?.classList.toggle("invalid", !valid);
    return valid;
  }

  function validateForm(form) {
    const fields = qsa("input[required], select[required], textarea[required]", form);
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      const firstInvalid = qs(".invalid", form);
      firstInvalid?.focus();
    }
    return valid;
  }

  qsa("input, select, textarea").forEach((field) => {
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) validateField(field);
    });
  });

  const appointmentForm = qs("#appointmentForm");
  appointmentForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const success = qs("#formSuccess");
    if (!validateForm(appointmentForm)) return;

    appointmentForm.reset();
    qsa(".invalid", appointmentForm).forEach((field) => field.classList.remove("invalid"));
    qsa(".form-row.invalid", appointmentForm).forEach((row) => row.classList.remove("invalid"));
    if (success) {
      success.textContent = "Thank you. Your free consultancy request has been received. R.K Dental Clinic will contact you shortly.";
      success.classList.add("show");
    }
  });

  const contactForm = qs("#contactForm");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const success = qs("#contactSuccess");
    if (!validateForm(contactForm)) return;

    contactForm.reset();
    qsa(".invalid", contactForm).forEach((field) => field.classList.remove("invalid"));
    if (success) {
      success.textContent = "Message sent successfully. Our care desk will reply soon.";
      success.classList.add("show");
    }
  });

  qs("#newsletterForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    alert("Thank you for joining R.K Dental Clinic updates.");
  });
})();
