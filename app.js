(function () {
  const EMAIL = "contact.nabhitgarg@gmail.com";

  // Sticky header depth & silky sliding nav pill scrollspy
  const header = document.getElementById("site-header");
  const navPill = document.getElementById("nav-pill");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = ["projects", "skills", "education", "certifications", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let currentSec = "";
  let manualLockTimer = null;
  let manualLock = false;

  function moveNavPill(activeLink) {
    if (!navPill) return;
    if (!activeLink || window.innerWidth <= 600) {
      navPill.style.opacity = "0";
      return;
    }
    navPill.style.width = `${activeLink.offsetWidth}px`;
    navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
    navPill.style.opacity = "1";
  }

  function setActiveNav(id) {
    if (id === currentSec && navPill && navPill.style.opacity !== "") return;
    currentSec = id;
    let activeEl = null;
    navLinks.forEach((link) => {
      const isMatch = link.dataset.sec === id;
      link.classList.toggle("active", isMatch);
      if (isMatch) activeEl = link;
    });
    moveNavPill(activeEl);
  }

  // Respect explicit nav clicks so clicking "Certs" never gets hijacked by "Contact"
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.dataset.sec;
      if (!targetId) return;
      manualLock = true;
      setActiveNav(targetId);
      clearTimeout(manualLockTimer);
      manualLockTimer = setTimeout(() => {
        manualLock = false;
      }, 900);
    });
  });

  // Cancel the click lock immediately if the user manually scrolls
  const releaseLock = () => {
    if (manualLock) {
      manualLock = false;
      clearTimeout(manualLockTimer);
    }
  };
  window.addEventListener("wheel", releaseLock, { passive: true });
  window.addEventListener("touchmove", releaseLock, { passive: true });

  function updateActiveSection() {
    if (!sections.length || manualLock) return;
    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 6;

    if (atBottom) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    const triggerY = window.scrollY + window.innerHeight * 0.3;
    let current = "";
    for (const sec of sections) {
      if (sec.offsetTop <= triggerY) current = sec.id;
    }
    setActiveNav(current);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      if (header) header.classList.toggle("scrolled", window.scrollY > 18);
      updateActiveSection();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    const activeEl = document.querySelector(".nav-link.active");
    moveNavPill(activeEl);
    updateActiveSection();
  }, { passive: true });
  onScroll();

  // Mouse-tracking spotlight on desktop + responsive touch glare on phones (zero scroll jank)
  const spotCards = document.querySelectorAll(".spot-card");
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    spotCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }, { passive: true });
    });
  } else {
    spotCards.forEach((card) => {
      const setTouchPos = (touch) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${touch.clientX - r.left}px`);
        card.style.setProperty("--my", `${touch.clientY - r.top}px`);
      };
      card.addEventListener("touchstart", (e) => {
        if (e.touches.length > 0) {
          setTouchPos(e.touches[0]);
          card.classList.add("is-touching");
        }
      }, { passive: true });
      card.addEventListener("touchmove", (e) => {
        if (e.touches.length > 0) setTouchPos(e.touches[0]);
      }, { passive: true });
      const clearTouch = () => card.classList.remove("is-touching");
      card.addEventListener("touchend", clearTouch, { passive: true });
      card.addEventListener("touchcancel", clearTouch, { passive: true });
    });
  }

  // Smooth scroll reveals
  const reveals = document.querySelectorAll(".reveal");
  const revObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  reveals.forEach((el) => revObs.observe(el));

  // Inline email copy button -> "Copied!"
  const copyBtn = document.getElementById("copy-email");
  const toast = document.getElementById("toast");
  let toastTimer = null;
  let resetTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2000);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
      } catch (_) {
        const ta = document.createElement("textarea");
        ta.value = EMAIL;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      copyBtn.textContent = "Copied!";
      copyBtn.classList.add("copied");
      showToast("Email copied");
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.textContent = "Copy";
        copyBtn.classList.remove("copied");
      }, 1900);
    });
  }

  // Podar highlights modal
  const modal = document.getElementById("podar-modal");
  const openPodar = document.getElementById("open-podar");
  const closePodar = document.getElementById("close-podar");

  function setModal(open) {
    if (!modal) return;
    modal.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open && closePodar) closePodar.focus();
  }

  if (openPodar) openPodar.addEventListener("click", () => setModal(true));
  if (closePodar) closePodar.addEventListener("click", () => setModal(false));
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) setModal(false);
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) setModal(false);
  });
})();
