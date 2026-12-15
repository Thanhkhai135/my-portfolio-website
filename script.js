document.querySelectorAll("video").forEach((video) => {
  video.setAttribute("controlsList", "nodownload");
});

const galleryVideos = [...document.querySelectorAll(".masonry-gallery video")];

if (galleryVideos.length) {
  const generatePoster = (video) => {
    const captureFrame = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      if (!canvas.width || !canvas.height) return;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      try {
        video.poster = canvas.toDataURL("image/jpeg", 0.75);
      } catch (error) {
        // canvas tainted by cross-origin source; skip silently
      }
    };

    const seekToFrame = () => {
      video.currentTime = Math.min(0.5, (video.duration || 1) / 4);
    };

    video.addEventListener("seeked", captureFrame, { once: true });

    if (video.readyState >= 1) {
      seekToFrame();
    } else {
      video.addEventListener("loadedmetadata", seekToFrame, { once: true });
    }
  };

  const posterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        posterObserver.unobserve(entry.target);
        generatePoster(entry.target);
      });
    },
    { rootMargin: "300px 0px" }
  );

  galleryVideos.forEach((video) => posterObserver.observe(video));
}

document.addEventListener("contextmenu", (event) => {
  if (event.target.tagName === "IMG" || event.target.tagName === "VIDEO") {
    event.preventDefault();
  }
});

document.addEventListener("dragstart", (event) => {
  if (event.target.tagName === "IMG" || event.target.tagName === "VIDEO") {
    event.preventDefault();
  }
});

const heroVideo = document.querySelector("[data-hero-video]");

if (heroVideo) {
  if (heroVideo.readyState >= 3) {
    heroVideo.classList.add("is-ready");
  } else {
    heroVideo.addEventListener("canplay", () => heroVideo.classList.add("is-ready"), { once: true });
  }
}

const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const revealItems = [...document.querySelectorAll(".reveal")];
const currentPage = window.location.pathname.split("/").pop() || "index.html";

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  document.body.classList.toggle("menu-open", isOpen);
  header.classList.toggle("menu-active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

navLinks.forEach((link) => {
  const linkPage = link.getAttribute("href");
  const isProjectDetail = currentPage.startsWith("project-") && linkPage === "projects.html";

  link.classList.toggle("is-active", linkPage === currentPage || isProjectDetail);

  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
    header.classList.remove("menu-active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});

const masonryImages = [...document.querySelectorAll(".masonry-gallery img")];

if (masonryImages.length) {
  const overlay = document.createElement("div");
  overlay.className = "lightbox-overlay";

  const closeButton = document.createElement("button");
  closeButton.className = "lightbox-close";
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Close image");
  closeButton.textContent = "×";

  const overlayImg = document.createElement("img");
  overlay.append(overlayImg);
  document.body.append(overlay, closeButton);

  const openLightbox = (img) => {
    overlayImg.src = img.currentSrc || img.src;
    overlayImg.alt = img.alt;
    overlay.classList.add("is-open");
    closeButton.hidden = false;
    document.body.classList.add("lightbox-open");
  };

  const closeLightbox = () => {
    overlay.classList.remove("is-open");
    closeButton.hidden = true;
    document.body.classList.remove("lightbox-open");
  };

  closeButton.hidden = true;

  masonryImages.forEach((img) => {
    img.addEventListener("click", () => openLightbox(img));
  });

  overlay.addEventListener("click", closeLightbox);
  closeButton.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-open")) closeLightbox();
  });
}

const masonryItems = [...document.querySelectorAll(".masonry-gallery > img, .masonry-gallery > video")];

if (masonryItems.length) {
  masonryItems.forEach((item, index) => {
    item.style.setProperty("--stagger", `${(index % 6) * 70}ms`);
  });

  const masonryRevealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          masonryRevealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  masonryItems.forEach((item) => masonryRevealObserver.observe(item));
}

const scrollProgress = document.createElement("div");
scrollProgress.className = "scroll-progress";
document.body.prepend(scrollProgress);

const updateScrollProgress = () => {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;
};

updateScrollProgress();
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0, rootMargin: "0px 0px -10% 0px" }
);

revealItems.forEach((item) => revealObserver.observe(item));

const skillsModal = document.querySelector("[data-skills-modal]");

if (skillsModal) {
  const modalTitle = skillsModal.querySelector("#skills-modal-title");
  const slideshow = skillsModal.querySelector("[data-skills-slideshow]");
  const dots = skillsModal.querySelector("[data-skills-dots]");
  const openButtons = [...document.querySelectorAll("[data-skill-open]")];
  let activeSlide = 0;
  let trigger = null;

  const setSlide = (index) => {
    const slides = [...slideshow.querySelectorAll(".skills-slide")];
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("is-active", isActive);
      slide.querySelectorAll("video").forEach((video) => {
        if (isActive) {
          video.currentTime = 0;
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    });
    [...dots.children].forEach((dot, dotIndex) => {
      const isActive = dotIndex === activeSlide;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", String(isActive));
    });
  };

  const closeModal = () => {
    skillsModal.classList.remove("is-open");
    skillsModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("skills-modal-open");
    slideshow.querySelectorAll("video").forEach((video) => video.pause());
    trigger?.focus();
  };

  const openModal = (skill, button) => {
    const gallery = document.querySelector(`[data-skill-gallery="${skill}"]`);
    if (!gallery) return;
    trigger = button;
    modalTitle.textContent = gallery.dataset.title;
    slideshow.innerHTML = gallery.innerHTML;
    [...slideshow.children].forEach((slide) => slide.classList.add("skills-slide"));
    dots.innerHTML = "";
    [...slideshow.children].forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = "skills-dot";
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
      dot.addEventListener("click", () => setSlide(index));
      dots.append(dot);
    });
    setSlide(0);
    skillsModal.classList.add("is-open");
    skillsModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("skills-modal-open");
    skillsModal.querySelector("[data-skills-close]").focus();
  };

  openButtons.forEach((button) => button.addEventListener("click", () => openModal(button.dataset.skillOpen, button)));

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    openButtons.forEach((button) => {
      const preview = button.querySelector("img[data-skill-preview]");
      const previewVideo = button.querySelector("video[data-skill-preview-video]");
      const gallery = document.querySelector(`[data-skill-gallery="${button.dataset.skillOpen}"]`);
      const media = gallery ? [...gallery.querySelectorAll("figure img, figure video")] : [];
      if (!preview || media.length < 2) return;
      let previewIndex = 0;
      let previewTimer;
      const showPreview = (index) => {
        window.clearTimeout(previewTimer);
        previewIndex = (index + media.length) % media.length;
        const item = media[previewIndex];
        const isVideo = item.tagName === "VIDEO";
        if (isVideo && previewVideo) {
          preview.classList.add("is-preview-hidden");
          previewVideo.classList.add("is-preview-active");
          previewVideo.currentTime = 0;
          previewVideo.play().catch(() => {});
          previewVideo.onended = () => showPreview(previewIndex + 1);
          return;
        }
        if (previewVideo) {
          previewVideo.pause();
          previewVideo.classList.remove("is-preview-active");
          previewVideo.onended = null;
        }
        preview.classList.remove("is-preview-hidden");
        preview.classList.add("is-changing");
        window.setTimeout(() => {
          preview.src = item.src;
          preview.alt = item.alt;
          preview.classList.remove("is-changing");
        }, 180);
        previewTimer = window.setTimeout(() => showPreview(previewIndex + 1), 3200);
      };
      previewTimer = window.setTimeout(() => showPreview(previewIndex + 1), 3200);
    });
  }

  skillsModal.querySelectorAll("[data-skills-close]").forEach((button) => button.addEventListener("click", closeModal));
  skillsModal.querySelector("[data-skills-prev]").addEventListener("click", () => setSlide(activeSlide - 1));
  skillsModal.querySelector("[data-skills-next]").addEventListener("click", () => setSlide(activeSlide + 1));
  document.addEventListener("keydown", (event) => {
    if (!skillsModal.classList.contains("is-open")) return;
    if (event.key === "Escape") closeModal();
    if (event.key === "ArrowLeft") setSlide(activeSlide - 1);
    if (event.key === "ArrowRight") setSlide(activeSlide + 1);
  });
}

/* ===== Gallery page: category tabs + lightbox ===== */
const galleryRoot = document.querySelector("[data-gallery]");

if (galleryRoot) {
  const tabs = [...galleryRoot.querySelectorAll("[data-gallery-tab]")];
  const panels = [...galleryRoot.querySelectorAll("[data-gallery-panel]")];
  const tabsWrap = galleryRoot.querySelector("[data-gallery-tabs-wrap]");
  const siteHeader = document.querySelector("[data-header]");

  const syncHeaderHeight = () => {
    if (siteHeader) document.documentElement.style.setProperty("--header-h", `${siteHeader.offsetHeight}px`);
  };
  syncHeaderHeight();
  window.addEventListener("resize", syncHeaderHeight);

  /* Row-by-row masonry: item 1,2,3 across the first row, 4,5,6 next, so the
     order always follows the file numbering. DOM order is kept in data-idx. */
  const grids = [...galleryRoot.querySelectorAll(".gallery-grid")];
  grids.forEach((grid) => {
    [...grid.children].forEach((item, index) => { item.dataset.idx = String(index); });
  });
  const mq = window.matchMedia("(max-width: 920px)");
  let laidOutCols = 0;
  const layoutGrids = () => {
    const cols = mq.matches ? 2 : 3;
    if (cols === laidOutCols) return;
    laidOutCols = cols;
    grids.forEach((grid) => {
      const items = [...grid.querySelectorAll(".gallery-item")].sort((a, b) => a.dataset.idx - b.dataset.idx);
      grid.classList.add("is-cols");
      grid.replaceChildren();
      const columns = Array.from({ length: cols }, () => {
        const col = document.createElement("div");
        col.className = "gallery-col";
        grid.append(col);
        return col;
      });
      items.forEach((item, index) => columns[index % cols].append(item));
    });
  };
  layoutGrids();
  mq.addEventListener("change", layoutGrids);

  const showTab = (key, { focus = false, updateHash = true, scroll = true } = {}) => {
    const tab = tabs.find((item) => item.dataset.galleryTab === key) || tabs[0];
    const target = tab.dataset.galleryTab;

    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });

    panels.forEach((panel) => {
      const active = panel.dataset.galleryPanel === target;
      if (!active) {
        panel.querySelectorAll("video").forEach((video) => video.pause());
        panel.hidden = true;
        panel.classList.remove("is-entering");
        return;
      }
      panel.hidden = false;
      panel.querySelectorAll(".gallery-item").forEach((item) => item.style.setProperty("--i", item.dataset.idx));
      panel.classList.remove("is-entering");
      void panel.offsetWidth;
      panel.classList.add("is-entering");
    });

    if (updateHash) history.replaceState(null, "", `#${target}`);
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });

    if (scroll && tabsWrap) {
      const top = galleryRoot.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "auto" });
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showTab(tab.dataset.galleryTab));
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      showTab(tabs[next].dataset.galleryTab, { focus: true });
    });
  });

  const fromHash = () => {
    const key = window.location.hash.replace("#", "");
    showTab(tabs.some((tab) => tab.dataset.galleryTab === key) ? key : tabs[0].dataset.galleryTab, {
      updateHash: false,
      scroll: false,
    });
  };
  fromHash();
  window.addEventListener("hashchange", fromHash);

  /* Lightbox (images of the active tab only) */
  const box = document.createElement("div");
  box.className = "gl-lightbox";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<button class="gl-btn gl-close" type="button" aria-label="Close">×</button>' +
    '<button class="gl-btn gl-prev" type="button" aria-label="Previous photo">‹</button>' +
    '<img alt="" />' +
    '<button class="gl-btn gl-next" type="button" aria-label="Next photo">›</button>' +
    '<div class="gl-counter" aria-live="polite"></div>';
  document.body.append(box);

  const boxImg = box.querySelector("img");
  const counter = box.querySelector(".gl-counter");
  let list = [];
  let current = 0;
  let opener = null;

  const preload = (index) => {
    const item = list[index];
    if (item) new Image().src = item.dataset.full;
  };

  const render = () => {
    const item = list[current];
    boxImg.src = item.dataset.full;
    boxImg.alt = item.querySelector("img")?.alt || "";
    counter.textContent = `${current + 1} / ${list.length}`;
    preload((current + 1) % list.length);
    preload((current - 1 + list.length) % list.length);
  };

  const step = (delta) => {
    current = (current + delta + list.length) % list.length;
    render();
  };

  const closeBox = () => {
    box.classList.remove("is-open");
    document.body.classList.remove("lightbox-open");
    opener?.focus({ preventScroll: true });
  };

  galleryRoot.addEventListener("click", (event) => {
    const item = event.target.closest("button.gallery-item");
    if (!item) return;
    const panel = item.closest("[data-gallery-panel]");
    list = [...panel.querySelectorAll("button.gallery-item")].sort((a, b) => a.dataset.idx - b.dataset.idx);
    current = list.indexOf(item);
    opener = item;
    render();
    box.classList.add("is-open");
    document.body.classList.add("lightbox-open");
    box.querySelector(".gl-close").focus({ preventScroll: true });
  });

  box.querySelector(".gl-close").addEventListener("click", closeBox);
  box.querySelector(".gl-prev").addEventListener("click", () => step(-1));
  box.querySelector(".gl-next").addEventListener("click", () => step(1));
  box.addEventListener("click", (event) => {
    if (event.target === box) closeBox();
  });

  document.addEventListener("keydown", (event) => {
    if (!box.classList.contains("is-open")) return;
    if (event.key === "Escape") closeBox();
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  });

  let touchX = null;
  box.addEventListener("touchstart", (event) => { touchX = event.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (event) => {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  });
}
