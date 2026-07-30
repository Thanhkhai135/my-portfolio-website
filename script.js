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
