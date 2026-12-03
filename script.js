/**
 * Portfolio interactive features (vanilla JavaScript):
 * - Dynamic footer year
 * - Accessible mobile navigation menu & smooth section scrolling
 * - Scroll progress indicator, active nav highlighting & back-to-top button
 * - Lightweight scroll-reveal effects (prefers-reduced-motion aware)
 * - Smooth desktop cursor-follow glow (disabled on touch & reduced motion)
 * - Accent color theme preset switcher (Cyan / Blue / Violet)
 * - Interactive DevOps CLI terminal in Hero (factual CV data + history)
 * - Live skill category filter + keyword search
 * - Project category filter + accessible project details modal
 * - Quick command palette (Ctrl+K)
 * - Copy-to-clipboard with toast notifications & mailto: message composer
 */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // --------------------------------------------------------------------------
  // Shared Helpers
  // --------------------------------------------------------------------------
  const toastRegion = document.getElementById("toast-region");

  function showToast(message) {
    if (!toastRegion) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastRegion.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, 2400);
  }

  function scrollToTarget(selector) {
    const targetEl = document.querySelector(selector);
    if (!targetEl) return;
    targetEl.scrollIntoView({
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      block: "start",
    });
    if (history.pushState) {
      history.pushState(null, "", selector);
    }
  }

  async function copyText(value, triggerBtn) {
    if (!value) return;
    if (!navigator.clipboard) {
      showToast(`Clipboard unavailable — value: ${value}`);
      return;
    }

    const originalLabel = triggerBtn ? triggerBtn.textContent : "";
    try {
      await navigator.clipboard.writeText(value);
      showToast(`Copied "${value}" to clipboard`);
      if (triggerBtn) {
        triggerBtn.textContent = "Copied";
        window.setTimeout(() => {
          triggerBtn.textContent = originalLabel;
        }, 1600);
      }
    } catch {
      showToast("Copy failed — please copy manually");
    }
  }

  // --------------------------------------------------------------------------
  // 1. Dynamic Footer Year & Print Button
  // --------------------------------------------------------------------------
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const printBtn = document.getElementById("print-resume-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  const cvPlaceholderBtn = document.getElementById("cv-placeholder-btn");
  if (cvPlaceholderBtn) {
    cvPlaceholderBtn.addEventListener("click", () => {
      showToast("Placeholder: add your CV PDF to the project folder and update index.html.");
    });
  }

  // --------------------------------------------------------------------------
  // 2. Accent Preset Switcher (Cyan -> Blue -> Violet)
  // --------------------------------------------------------------------------
  const accents = [
    { id: "cyan", label: "Cyan" },
    { id: "blue", label: "Blue" },
    { id: "violet", label: "Violet" },
  ];
  const accentToggle = document.getElementById("accent-toggle");
  const accentLabel = document.getElementById("accent-label");

  function applyAccent(accentId) {
    const match = accents.find((item) => item.id === accentId) || accents[0];
    document.documentElement.setAttribute("data-accent", match.id);
    if (accentLabel) {
      accentLabel.textContent = match.label;
    }
    try {
      localStorage.setItem("portfolio-accent", match.id);
    } catch {
      // Ignore storage errors in restricted file:// contexts
    }
  }

  function cycleAccent() {
    const current = document.documentElement.getAttribute("data-accent") || "cyan";
    const index = accents.findIndex((item) => item.id === current);
    const next = accents[(index + 1) % accents.length];
    applyAccent(next.id);
    showToast(`Accent theme: ${next.label}`);
  }

  try {
    const savedAccent = localStorage.getItem("portfolio-accent");
    if (savedAccent) applyAccent(savedAccent);
  } catch {
    // Ignore storage errors
  }

  if (accentToggle) {
    accentToggle.addEventListener("click", cycleAccent);
  }

  // --------------------------------------------------------------------------
  // 3. Mobile Navigation Toggle & Smooth Scrolling
  // --------------------------------------------------------------------------
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const setMenuOpen = (isOpen) => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("is-open", isOpen);
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (!navMenu.classList.contains("is-open")) return;
      const target = event.target;
      if (target instanceof Node && !navMenu.contains(target) && !navToggle.contains(target)) {
        setMenuOpen(false);
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      if (!document.querySelector(targetId)) return;
      event.preventDefault();
      scrollToTarget(targetId);
    });
  });

  // --------------------------------------------------------------------------
  // 4. Scroll Progress, Back-to-Top & Active Nav Highlighting
  // --------------------------------------------------------------------------
  const scrollProgressBar = document.getElementById("scroll-progress");
  const backToTopBtn = document.getElementById("back-to-top");

  function updateScrollUI() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const scrollable = doc.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(100, Math.max(0, (scrollTop / scrollable) * 100)) : 0;

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${ratio}%`;
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 420);
    }

    // Ensure final section (#contact) highlights when scrolled to page bottom
    if (scrollable > 0 && scrollTop >= scrollable - 40) {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === "#contact");
      });
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    });
  }

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // --------------------------------------------------------------------------
  // 5. Scroll Reveal Effects
  // --------------------------------------------------------------------------
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 6. Smooth Cursor-Follow Glow & Subtle Depth Parallax (desktop fine-pointer)
  // --------------------------------------------------------------------------
  const cursorGlow = document.getElementById("cursor-glow");
  const parallaxItems = Array.from(document.querySelectorAll("[data-depth]"));
  const supportsFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  if ((cursorGlow || parallaxItems.length > 0) && supportsFinePointer.matches && !prefersReducedMotion.matches) {
    const glowHalfSize = 220;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    const resetParallax = () => {
      parallaxItems.forEach((item) => {
        item.style.transform = "translate3d(0, 0, 0)";
      });
    };

    const renderPointerEffects = () => {
      if (prefersReducedMotion.matches) {
        rafId = null;
        cursorGlow?.classList.remove("is-active");
        resetParallax();
        return;
      }

      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      if (cursorGlow) {
        cursorGlow.style.transform = `translate3d(${currentX - glowHalfSize}px, ${currentY - glowHalfSize}px, 0)`;
      }

      if (parallaxItems.length > 0) {
        const normX = window.innerWidth > 0 ? currentX / window.innerWidth - 0.5 : 0;
        const normY = window.innerHeight > 0 ? currentY / window.innerHeight - 0.5 : 0;
        parallaxItems.forEach((item) => {
          const depth = Number(item.getAttribute("data-depth")) || 0;
          item.style.transform = `translate3d(${(normX * depth).toFixed(2)}px, ${(normY * depth).toFixed(2)}px, 0)`;
        });
      }

      if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) > 0.4) {
        rafId = window.requestAnimationFrame(renderPointerEffects);
      } else {
        rafId = null;
      }
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse" || prefersReducedMotion.matches) return;
        targetX = event.clientX;
        targetY = event.clientY;
        cursorGlow?.classList.add("is-active");
        if (!rafId) {
          rafId = window.requestAnimationFrame(renderPointerEffects);
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      cursorGlow?.classList.remove("is-active");
      targetX = window.innerWidth / 2;
      targetY = window.innerHeight / 2;
      if (!rafId && !prefersReducedMotion.matches) {
        rafId = window.requestAnimationFrame(renderPointerEffects);
      }
    });

    prefersReducedMotion.addEventListener("change", (event) => {
      if (event.matches) {
        cursorGlow?.classList.remove("is-active");
        resetParallax();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 7. Local Static Profile Terminal (editable below; not connected to a server)
  // --------------------------------------------------------------------------
  const terminalOutput = document.getElementById("terminal-output");
  const terminalForm = document.getElementById("terminal-form");
  const terminalInput = document.getElementById("terminal-input");
  const commandHistory = [];
  let historyIndex = -1;

  // Edit or add local preview responses here:
  const terminalResponses = {
    help: [
      { key: "commands:", val: "whoami, learning, skills, education, project, strengths, languages, contact, clear" },
    ],
    whoami: [
      { key: "name:", val: "Ajaz Abdulla" },
      { key: "title:", val: "Junior DevOps Engineer | DevOps Trainee" },
      { key: "location:", val: "Alappuzha, Kerala" },
    ],
    learning: [
      { key: "focus:", val: "Linux operations, AWS cloud services, Python & shell scripting" },
      { key: "devops:", val: "Docker fundamentals, Infrastructure as Code (CloudFormation, CDK), CI/CD concepts" },
      { key: "goal:", val: "Developing practical skills through hands-on projects" },
    ],
    skills: [
      { key: "cloud:", val: "AWS fundamentals, Amazon S3 concepts, AWS CLI" },
      { key: "systems:", val: "Linux command-line, Unix commands, File & directory management" },
      { key: "scripting:", val: "Shell scripting fundamentals, Python (Basic)" },
      { key: "containers_cicd:", val: "Docker fundamentals, CI/CD pipeline & deployment fundamentals" },
      { key: "iac_vcs:", val: "AWS CloudFormation & CDK fundamentals, Git & GitHub" },
      { key: "web_lang:", val: "HTML5, CSS3, C, C++" },
    ],
    education: [
      { key: "degree:", val: "B.Tech in Computer Science & Engineering (2020–2024)" },
      { key: "college:", val: "College of Engineering, Thiruvananthapuram (CEM)" },
    ],
    project: [
      { key: "academic:", val: "ML-Based Image Enhancement Software (Python, Machine Learning)" },
      { key: "note:", val: "See the Projects section for details and editable DevOps placeholders." },
    ],
    strengths: [
      { key: "strengths:", val: "Logical problem-solving, Adaptability, Attention to detail, Teamwork, Time management" },
    ],
    languages: [
      { key: "languages:", val: "English, Malayalam, Hindi, Tamil" },
    ],
    contact: [
      { key: "email:", val: "ajazpnr@gmail.com" },
      { key: "phone:", val: "+91 95265 88660" },
      { key: "location:", val: "Alappuzha, Kerala" },
    ],
  };

  function appendTerminalLine(label, value, labelClass = "code-key") {
    if (!terminalOutput) return;
    const p = document.createElement("p");
    p.className = "code-line";

    const spanKey = document.createElement("span");
    spanKey.className = labelClass;
    spanKey.textContent = `${label} `;

    const spanVal = document.createElement("span");
    spanVal.className = "code-val";
    spanVal.textContent = value;

    p.append(spanKey, spanVal);
    terminalOutput.appendChild(p);
  }

  function runTerminalCommand(rawCmd) {
    if (!terminalOutput) return;
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      terminalOutput.replaceChildren();
      appendTerminalLine("info:", 'Terminal cleared. Type "help" for commands.', "code-muted");
      return;
    }

    appendTerminalLine("$", cmd, "code-cmd");
    const lines = terminalResponses[cmd];

    if (lines) {
      lines.forEach((item) => appendTerminalLine(item.key, item.val));
    } else {
      appendTerminalLine("error:", `Command "${cmd}" not found. Type "help" for available commands.`, "code-muted");
    }

    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  document.querySelectorAll(".term-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const cmd = chip.getAttribute("data-cmd") || "";
      runTerminalCommand(cmd);
    });
  });

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = terminalInput.value.trim();
      if (!value) return;
      commandHistory.unshift(value);
      historyIndex = -1;
      runTerminalCommand(value);
      terminalInput.value = "";
    });

    terminalInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") {
        if (historyIndex + 1 < commandHistory.length) {
          historyIndex += 1;
          terminalInput.value = commandHistory[historyIndex];
          event.preventDefault();
        }
      } else if (event.key === "ArrowDown") {
        if (historyIndex > 0) {
          historyIndex -= 1;
          terminalInput.value = commandHistory[historyIndex];
        } else {
          historyIndex = -1;
          terminalInput.value = "";
        }
        event.preventDefault();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 8. Skills Filter Tabs & Live Search
  // --------------------------------------------------------------------------
  const skillFilterTabs = Array.from(document.querySelectorAll("[data-skill-filter]"));
  const skillCards = Array.from(document.querySelectorAll("#skills-grid .skill-card"));
  const skillSearchInput = document.getElementById("skill-search");
  const skillsStatus = document.getElementById("skills-status");
  const skillsEmpty = document.getElementById("skills-empty");
  const skillsResetBtn = document.getElementById("skills-reset");
  let activeSkillGroup = "all";

  function filterSkills() {
    const query = (skillSearchInput ? skillSearchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    skillCards.forEach((card) => {
      const group = card.getAttribute("data-skill-group") || "";
      const matchesGroup = activeSkillGroup === "all" || group === activeSkillGroup;
      const pills = Array.from(card.querySelectorAll(".pill"));
      const headingText = (card.querySelector("h3")?.textContent || "").toLowerCase();

      let matchesQuery = !query || headingText.includes(query);
      pills.forEach((pill) => {
        const pillMatch = Boolean(query) && pill.textContent.toLowerCase().includes(query);
        pill.classList.toggle("is-match", pillMatch);
        if (pillMatch) matchesQuery = true;
      });

      const show = matchesGroup && matchesQuery;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (skillsEmpty) {
      skillsEmpty.hidden = visibleCount > 0;
    }

    if (skillsStatus) {
      if (activeSkillGroup === "all" && !query) {
        skillsStatus.textContent = "";
      } else {
        skillsStatus.textContent = `Showing ${visibleCount} of ${skillCards.length} skill categories.`;
      }
    }
  }

  skillFilterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeSkillGroup = tab.getAttribute("data-skill-filter") || "all";
      skillFilterTabs.forEach((btn) => btn.classList.toggle("is-active", btn === tab));
      filterSkills();
    });
  });

  if (skillSearchInput) {
    skillSearchInput.addEventListener("input", filterSkills);
  }

  if (skillsResetBtn) {
    skillsResetBtn.addEventListener("click", () => {
      activeSkillGroup = "all";
      if (skillSearchInput) skillSearchInput.value = "";
      skillFilterTabs.forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === "all");
      });
      filterSkills();
    });
  }

  // --------------------------------------------------------------------------
  // 9. Featured Project & Details Modal
  // --------------------------------------------------------------------------
  const projectModal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close");
  const modalTitle = document.getElementById("modal-title");
  const modalBadge = document.getElementById("modal-badge");
  const modalSummary = document.getElementById("modal-summary");
  const modalDetails = document.getElementById("modal-details");
  const modalTech = document.getElementById("modal-tech");
  let lastFocusedTrigger = null;

  function openProjectModal(card, triggerEl) {
    if (!projectModal || !modalTitle || !modalBadge || !modalSummary || !modalDetails || !modalTech) return;

    lastFocusedTrigger = triggerEl || null;
    modalTitle.textContent = card.getAttribute("data-modal-title") || "";
    modalBadge.textContent = card.getAttribute("data-modal-badge") || "Project";
    modalSummary.textContent = card.getAttribute("data-modal-summary") || "";

    modalDetails.replaceChildren();
    const detailsRaw = card.getAttribute("data-modal-details") || "";
    detailsRaw
      .split("|")
      .map((line) => line.trim())
      .filter(Boolean)
      .forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        modalDetails.appendChild(li);
      });

    modalTech.replaceChildren();
    const techRaw = card.getAttribute("data-modal-tech") || "";
    techRaw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalTech.appendChild(li);
      });

    projectModal.hidden = false;
    modalCloseBtn?.focus();
  }

  function closeProjectModal() {
    if (!projectModal || projectModal.hidden) return;
    projectModal.hidden = true;
    lastFocusedTrigger?.focus();
  }

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".project-card");
      if (card) openProjectModal(card, btn);
    });
  });

  modalCloseBtn?.addEventListener("click", closeProjectModal);
  projectModal?.addEventListener("click", (event) => {
    if (event.target === projectModal) closeProjectModal();
  });

  // --------------------------------------------------------------------------
  // 10. Quick Command Palette (Ctrl+K)
  // --------------------------------------------------------------------------
  const cmdModal = document.getElementById("cmd-modal");
  const cmdTrigger = document.getElementById("cmd-palette-trigger");
  const cmdCloseBtn = document.getElementById("cmd-close");
  const cmdSearchInput = document.getElementById("cmd-search");
  const cmdItems = Array.from(document.querySelectorAll("#cmd-list .cmd-item"));

  function openCmdPalette() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    if (cmdSearchInput) {
      cmdSearchInput.value = "";
      cmdItems.forEach((item) => {
        item.parentElement.hidden = false;
      });
      cmdSearchInput.focus();
    }
  }

  function closeCmdPalette() {
    if (!cmdModal || cmdModal.hidden) return;
    cmdModal.hidden = true;
    cmdTrigger?.focus();
  }

  cmdTrigger?.addEventListener("click", openCmdPalette);
  cmdCloseBtn?.addEventListener("click", closeCmdPalette);
  cmdModal?.addEventListener("click", (event) => {
    if (event.target === cmdModal) closeCmdPalette();
  });

  cmdSearchInput?.addEventListener("input", () => {
    const query = cmdSearchInput.value.trim().toLowerCase();
    cmdItems.forEach((item) => {
      const text = item.textContent.toLowerCase();
      item.parentElement.hidden = Boolean(query) && !text.includes(query);
    });
  });

  cmdItems.forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.getAttribute("data-cmd-action") || "";
      closeCmdPalette();

      if (action.startsWith("nav:")) {
        scrollToTarget(action.slice(4));
      } else if (action.startsWith("copy:")) {
        copyText(action.slice(5), null);
      } else if (action === "theme") {
        cycleAccent();
      } else if (action === "print") {
        window.print();
      }
    });
  });

  // Global keyboard shortcuts (Escape & Ctrl+K / Cmd+K)
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (cmdModal?.hidden) {
        openCmdPalette();
      } else {
        closeCmdPalette();
      }
      return;
    }

    if (event.key === "Escape") {
      if (cmdModal && !cmdModal.hidden) {
        closeCmdPalette();
      } else if (projectModal && !projectModal.hidden) {
        closeProjectModal();
      } else if (navMenu && navMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle?.focus();
      }
    }
  });

  // --------------------------------------------------------------------------
  // 11. Copy-to-Clipboard & Contact Mailto Composer
  // --------------------------------------------------------------------------
  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(btn.getAttribute("data-copy") || "", btn);
    });
  });

  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameInput = document.getElementById("sender-name");
      const subjectInput = document.getElementById("message-subject");
      const bodyInput = document.getElementById("message-body");

      const name = nameInput?.value.trim() || "";
      const subject = subjectInput?.value.trim() || "";
      const message = bodyInput?.value.trim() || "";

      if (!name || !subject || !message) {
        if (formFeedback) {
          formFeedback.textContent = "Please fill in your name, subject, and message.";
        }
        return;
      }

      const fullBody = `Hi Ajaz,\n\n${message}\n\nBest regards,\n${name}`;
      const mailtoUrl = `mailto:ajazpnr@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

      if (formFeedback) {
        formFeedback.textContent = "Opening your default email client...";
      }
      showToast("Prepared email draft to ajazpnr@gmail.com");
      window.location.href = mailtoUrl;
    });
  }
});
