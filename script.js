/* ==========================================================================
   Personal Resume & Portfolio Interactive Script
   - Dark / Light theme toggle (persisted)
   - Active section navigation & sticky header shadow
   - Project category filtering
   - Print / PDF export
   - One-click email copy & mailto contact composer
   - Live Customize drawer (upload own photo & edit bio/name/links locally)
   ========================================================================== */

(() => {
  const STORAGE_KEY = "resume_profile_v1";
  const THEME_KEY = "resume_theme_v1";

  const DEFAULT_PROFILE = {
    name: "Jordan Avery",
    role: "Software Engineer & Product Designer",
    availability: "Open to new opportunities",
    location: "Bengaluru, India · Remote Friendly",
    email: "hello@jordanavery.dev",
    bio: "I design and build fast, human-centered web products from early concept to reliable production systems. Over the past 5+ years I have helped startups and engineering teams ship tools that simplify complex workflows.",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    photo: "assets/profile.jpg",
  };

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function getInitials(name) {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "ME";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function loadProfile() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return { ...DEFAULT_PROFILE };
      return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch {
      return { ...DEFAULT_PROFILE };
    }
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      return true;
    } catch {
      showToast("Image too large for browser storage — try a smaller photo.");
      return false;
    }
  }

  let currentProfile = loadProfile();

  function applyProfile(profile) {
    const initials = getInitials(profile.name);
    const locationShort = (profile.location || "").split("·")[0].trim() || profile.location;

    document.querySelectorAll("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      if (key === "initials") {
        el.textContent = initials;
      } else if (key === "locationShort") {
        el.textContent = locationShort;
      } else if (profile[key]) {
        el.textContent = profile[key];
      }
    });

    document.querySelectorAll("[data-bind-href]").forEach((el) => {
      const key = el.getAttribute("data-bind-href");
      if (key === "mailto") {
        el.setAttribute("href", `mailto:${profile.email}`);
      } else if (profile[key]) {
        el.setAttribute("href", profile[key]);
      }
    });

    const photoSrc = profile.photo || DEFAULT_PROFILE.photo;
    const profilePhoto = document.getElementById("profilePhoto");
    const drawerPreview = document.getElementById("drawerPhotoPreview");
    if (profilePhoto) {
      profilePhoto.src = photoSrc;
      profilePhoto.alt = `Portrait headshot of ${profile.name}`;
    }
    if (drawerPreview) {
      drawerPreview.src = photoSrc;
    }

    document.title = `${profile.name} — ${profile.role}`;
  }

  function populateForm(profile) {
    document.getElementById("inputName").value = profile.name || "";
    document.getElementById("inputRole").value = profile.role || "";
    document.getElementById("inputAvailability").value = profile.availability || "";
    document.getElementById("inputLocation").value = profile.location || "";
    document.getElementById("inputEmail").value = profile.email || "";
    document.getElementById("inputBio").value = profile.bio || "";
    document.getElementById("inputGithub").value = profile.github || "";
    document.getElementById("inputLinkedin").value = profile.linkedin || "";
  }

  // Theme initialization
  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
  }

  // Drawer open/close
  const drawer = document.getElementById("customizeDrawer");
  const backdrop = document.getElementById("drawerBackdrop");

  function openDrawer() {
    populateForm(currentProfile);
    drawer.classList.add("open");
    backdrop.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    document.getElementById("inputName").focus();
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  // Copy email helper
  async function copyEmail() {
    const email = currentProfile.email || DEFAULT_PROFILE.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = email;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
      showToast(`Copied ${email}`);
    }
  }

  // Scroll header & active nav tracking
  function initScrollEffects() {
    const header = document.getElementById("siteHeader");
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));

    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 12);

      let activeId = "";
      const scrollPos = window.scrollY + 130;
      sections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) {
          activeId = sec.id;
        }
      });

      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        link.classList.toggle("active", href === `#${activeId}`);
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Intersection observer for reveal animations
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      reveals.forEach((el) => observer.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("visible"));
    }
  }

  // Project filter
  function initFilters() {
    const buttons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".project-card");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        buttons.forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        cards.forEach((card) => {
          const category = card.getAttribute("data-category");
          const show = filter === "all" || category === filter;
          card.classList.toggle("hidden", !show);
        });
      });
    });
  }

  // Initialize everything
  initTheme();
  applyProfile(currentProfile);
  initScrollEffects();
  initFilters();

  const yearSpan = document.getElementById("yearSpan");
  if (yearSpan) yearSpan.textContent = String(new Date().getFullYear());

  // Event bindings
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("printResumeBtn").addEventListener("click", () => window.print());
  document.getElementById("heroPrintBtn").addEventListener("click", () => window.print());

  document.getElementById("copyEmailBtn").addEventListener("click", copyEmail);
  document.getElementById("quickCopyEmailBtn").addEventListener("click", copyEmail);

  document.getElementById("openCustomizeBtn").addEventListener("click", openDrawer);
  document.getElementById("contactCustomizeBtn").addEventListener("click", openDrawer);
  document.getElementById("closeCustomizeBtn").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer.classList.contains("open")) {
      closeDrawer();
    }
  });

  // Photo upload (triggered from portrait hover button or drawer)
  const photoInput = document.getElementById("photoFileInput");
  document.getElementById("triggerPhotoUploadBtn").addEventListener("click", () => photoInput.click());
  document.getElementById("swapPhotoBtn").addEventListener("click", () => photoInput.click());

  photoInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      currentProfile = { ...currentProfile, photo: dataUrl };
      applyProfile(currentProfile);
      saveProfile(currentProfile);
      showToast("Photo updated!");
    };
    reader.readAsDataURL(file);
  });

  // Save profile from drawer
  document.getElementById("saveProfileBtn").addEventListener("click", () => {
    const updated = {
      ...currentProfile,
      name: document.getElementById("inputName").value.trim() || DEFAULT_PROFILE.name,
      role: document.getElementById("inputRole").value.trim() || DEFAULT_PROFILE.role,
      availability: document.getElementById("inputAvailability").value.trim() || DEFAULT_PROFILE.availability,
      location: document.getElementById("inputLocation").value.trim() || DEFAULT_PROFILE.location,
      email: document.getElementById("inputEmail").value.trim() || DEFAULT_PROFILE.email,
      bio: document.getElementById("inputBio").value.trim() || DEFAULT_PROFILE.bio,
      github: document.getElementById("inputGithub").value.trim() || DEFAULT_PROFILE.github,
      linkedin: document.getElementById("inputLinkedin").value.trim() || DEFAULT_PROFILE.linkedin,
    };

    currentProfile = updated;
    applyProfile(currentProfile);
    if (saveProfile(currentProfile)) {
      showToast("Resume updated and saved!");
    }
    closeDrawer();
  });

  // Reset demo profile
  document.getElementById("resetProfileBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    currentProfile = { ...DEFAULT_PROFILE };
    applyProfile(currentProfile);
    populateForm(currentProfile);
    showToast("Reset to default sample.");
  });

  // Contact form -> opens default email client with prefilled message
  document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const senderName = document.getElementById("senderName").value.trim();
    const senderEmail = document.getElementById("senderEmail").value.trim();
    const senderMessage = document.getElementById("senderMessage").value.trim();

    const subject = encodeURIComponent(`Inquiry from ${senderName}`);
    const body = encodeURIComponent(`${senderMessage}\n\n— ${senderName}\n${senderEmail}`);
    window.location.href = `mailto:${currentProfile.email}?subject=${subject}&body=${body}`;
    showToast("Opening your email app...");
  });
})();
