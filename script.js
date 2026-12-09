/* ==========================================================================
   PORTFOLIO SCRIPT (script.js)
   Handles:
   1. Interactive Table of Contents (ToC) scroll-spy on project/journal pages
   2. Automatic ToC open/collapse state between desktop and mobile viewports
   3. Mermaid.js dark-theme initialization (when a page contains .mermaid blocks)
   4. Hover-to-play preview videos on project cards (resets to poster on leave)
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     0. AUTO-POPULATE TABLE OF CONTENTS
     If .post-contents is empty, automatically builds links from .post-body
     h2 and h3 headings (h3 items get .toc-sub for subtle indentation).
     Add data-toc-ignore on any heading you want to exclude.
     ------------------------------------------------------------------------ */
  const tocContainer = document.querySelector(".post-contents");
  if (tocContainer && tocContainer.children.length === 0) {
    const headings = document.querySelectorAll(
      ".post-body h2:not([data-toc-ignore]), .post-body h3:not([data-toc-ignore])"
    );
    const usedIds = new Set();

    headings.forEach(function (heading) {
      let id = heading.id;
      if (!id) {
        let base = heading.textContent
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-");
        id = base || "section";
        let counter = 2;
        while (usedIds.has(id) || document.getElementById(id)) {
          id = base + "-" + counter++;
        }
        heading.id = id;
      }
      usedIds.add(id);

      const link = document.createElement("a");
      link.href = "#" + id;
      link.textContent = heading.textContent.trim();
      if (heading.tagName === "H3") {
        link.classList.add("toc-sub");
      }
      tocContainer.appendChild(link);
    });
  }

  /* ------------------------------------------------------------------------
     1. INTERACTIVE TABLE OF CONTENTS (Scroll-Spy & Responsive Details)
     ------------------------------------------------------------------------ */
  const tocLinks = Array.from(document.querySelectorAll(".post-contents a"));

  if (tocLinks.length > 0) {
    // Map each ToC link to its target heading element in the article body
    const sections = tocLinks
      .map(function (link) {
        const id = link.hash ? link.hash.slice(1) : "";
        const heading = id ? document.getElementById(id) : null;
        return heading ? { link: link, heading: heading } : null;
      })
      .filter(Boolean);

    let scheduled = false;

    function updateActiveSection() {
      scheduled = false;
      if (sections.length === 0) return;

      // The active section is the last heading that has scrolled past 130px from top
      let active = sections[0];
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].heading.getBoundingClientRect().top <= 130) {
          active = sections[i];
        } else {
          break;
        }
      }

      // Highlight active link in the left ToC
      for (let i = 0; i < sections.length; i++) {
        if (sections[i] === active) {
          sections[i].link.setAttribute("aria-current", "location");
        } else {
          sections[i].link.removeAttribute("aria-current");
        }
      }
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!scheduled) {
          scheduled = true;
          window.requestAnimationFrame(updateActiveSection);
        }
      },
      { passive: true }
    );

    // Run once on load
    updateActiveSection();
  }

  /* ------------------------------------------------------------------------
     2. RESPONSIVE <details class="post-outline"> TOGGLE
     Keeps the ToC expanded on desktop (>= 1180px) and collapsed on mobile.
     ------------------------------------------------------------------------ */
  const outline = document.querySelector(".post-outline");
  if (outline) {
    const desktopQuery = window.matchMedia("(min-width: 1180px)");

    function syncOutlineState() {
      outline.open = desktopQuery.matches;
    }

    syncOutlineState();
    if (typeof desktopQuery.addEventListener === "function") {
      desktopQuery.addEventListener("change", syncOutlineState);
    }
  }

  /* ------------------------------------------------------------------------
     3. MERMAID.JS DARK THEME INITIALIZATION
     Automatically renders <pre class="mermaid"> diagrams if Mermaid is loaded.
     ------------------------------------------------------------------------ */
  if (typeof window.mermaid !== "undefined") {
    window.mermaid.initialize({
      startOnLoad: true,
      theme: "dark",
      themeVariables: {
        darkMode: true,
        background: "#0e0e0e",
        primaryColor: "#171717",
        primaryTextColor: "#eeeeee",
        primaryBorderColor: "#454545",
        lineColor: "#d1d1d1",
        secondaryColor: "#141414",
        tertiaryColor: "#111111",
        fontFamily: "Allo, sans-serif",
        fontSize: "14px"
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. HOVER-TO-PLAY PROJECT CARD PREVIEW VIDEOS
     Plays .doc-card-media videos on hover/focus and resets to poster on leave.
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".doc-card-media").forEach(function (card) {
    const video = card.querySelector("video");
    if (!video) return;

    function startPreview() {
      video.play().catch(function () {});
    }

    function stopPreview() {
      video.pause();
      video.load();
    }

    card.addEventListener("mouseenter", startPreview);
    card.addEventListener("mouseleave", stopPreview);
    card.addEventListener("focus", startPreview);
    card.addEventListener("blur", stopPreview);
  });
})();
