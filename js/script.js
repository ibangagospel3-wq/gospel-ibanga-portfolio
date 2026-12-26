// Shared interactions for the complete portfolio website.
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");

  // Mobile hamburger menu.
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Keep the current year current in every footer.
  document.querySelectorAll("#year").forEach((year) => {
    year.textContent = new Date().getFullYear();
  });

  // Reveal elements as they enter the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  // Hero title rotation.
  const rotatingTitle = document.querySelector(".rotating-title span");
  if (rotatingTitle) {
    const titles = [
      "Full-Stack Developer.",
      "Digital Marketer.",
      "UI/UX Designer.",
      "Graphic & Flyer Designer."
    ];
    let titleIndex = 0;
    window.setInterval(() => {
      titleIndex = (titleIndex + 1) % titles.length;
      rotatingTitle.textContent = titles[titleIndex];
      rotatingTitle.style.animation = "none";
      void rotatingTitle.offsetWidth;
      rotatingTitle.style.animation = "titleFade 0.45s ease";
    }, 2800);
  }

  // Back-to-top control.
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    window.addEventListener("scroll", () => {
      backToTop.classList.toggle("visible", window.scrollY > 500);
    }, { passive: true });
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Gallery category filters.
  const filterButtons = document.querySelectorAll(".gallery-filter button");
  const galleryItems = document.querySelectorAll(".gallery-item");
  if (filterButtons.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        filterButtons.forEach((item) => item.classList.remove("active"));
        button.classList.add("active");
        const filter = button.dataset.filter;
        galleryItems.forEach((item) => {
          item.classList.toggle("filtered-out", filter !== "all" && item.dataset.category !== filter);
        });
      });
    });
  }

  // Lightbox for real images and styled placeholders.
  const lightbox = document.querySelector(".lightbox");
  const lightboxContent = document.querySelector(".lightbox-content");
  if (lightbox && lightboxContent) {
    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const image = item.querySelector("img");
        const placeholder = item.querySelector(".gallery-placeholder");
        lightboxContent.innerHTML = "";
        if (image && !image.hidden) {
          const preview = document.createElement("img");
          preview.src = image.src;
          preview.alt = image.alt;
          lightboxContent.appendChild(preview);
        } else if (placeholder) {
          lightboxContent.appendChild(placeholder.cloneNode(true));
        }
        lightbox.hidden = false;
        lightbox.classList.add("open");
        document.body.style.overflow = "hidden";
      });
    });

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      lightbox.hidden = true;
      document.body.style.overflow = "";
    };
    document.querySelector(".lightbox-close")?.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
    });
  }

  // Missing CV feedback instead of a broken download.
  document.querySelectorAll(".cv-download").forEach((link) => {
    link.addEventListener("click", (event) => {
      fetch(link.href, { method: "HEAD" })
        .then((response) => {
          if (!response.ok) throw new Error("missing");
        })
        .catch(() => {
          event.preventDefault();
          window.alert("The CV PDF has not been uploaded yet. Upload it to cv/gospel-ibanga-cv.pdf.");
        });
    });
  });

  // Missing certificate files show clear guidance instead of opening an error page.
  document.querySelectorAll('a[href*="certificates/"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      fetch(link.href, { method: "HEAD" })
        .then((response) => {
          if (!response.ok) throw new Error("missing");
        })
        .catch(() => {
          event.preventDefault();
          window.alert("This certificate PDF has not been uploaded yet. Add the real file to the certificates folder.");
        });
    });
  });

  // Contact form validation and WhatsApp message generation.
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const requiredFields = [...contactForm.querySelectorAll("[required]")];
      let firstInvalid = null;

      requiredFields.forEach((field) => {
        const invalid = !field.value.trim() || (field.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value));
        field.classList.toggle("invalid", invalid);
        if (invalid && !firstInvalid) firstInvalid = field;
      });

      const status = document.querySelector("#form-status");
      if (firstInvalid) {
        status.textContent = "Please complete the required fields with valid information.";
        firstInvalid.focus();
        return;
      }

      const data = new FormData(contactForm);
      const message = [
        "Hello Gospel, I have a project inquiry.",
        "",
        `Name: ${data.get("name")}`,
        `Email: ${data.get("email")}`,
        `Phone: ${data.get("phone") || "Not provided"}`,
        `Service: ${data.get("service")}`,
        `Budget: ${data.get("budget") || "Not provided"}`,
        `Project: ${data.get("description")}`
      ].join("\n");

      status.textContent = "Opening WhatsApp with your project message...";
      window.open(`https://wa.me/2347034736696?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    });
  }
});
