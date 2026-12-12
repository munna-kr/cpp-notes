"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const byId = (id) => document.getElementById(id);
  const escapeHtml = (value) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ------------------------------------------------------------------------
     1. CODE BLOCK WRAPPER + COPY-TO-CLIPBOARD + notes++ SYNTAX HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const cppTokens =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[ \t]*[A-Za-z_]\w*|\b(?:consteval|constinit|constexpr|decltype|static_assert|static_cast|reinterpret_cast|const_cast|dynamic_cast|namespace|using|auto|const|volatile|inline|return|if|else|for|while|do|switch|case|default|break|continue|goto|struct|class|enum|typename|template|sizeof|alignof|noexcept|true|false|nullptr)\b|\b(?:int|void|bool|char|char8_t|char16_t|char32_t|wchar_t|short|long|signed|unsigned|float|double|size_t|int8_t|uint8_t|int16_t|uint16_t|int32_t|uint32_t|int64_t|uint64_t)\b|\b(?:0[xX][\da-fA-F']+|0[bB][01']+|0[0-7']*|\d[\d']*)(?:\.\d[\d']*)?(?:[eE][+-]?\d+)?[uUlLfF]*|\bstd::[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*|\b[A-Za-z_]\w*(?=\s*\()|[^\s])/g;

  document.querySelectorAll("pre").forEach((pre) => {
    const code = pre.querySelector("code");
    if (code && !code.querySelector(".tok-kw, .tok-type, .tok-num")) {
      code.classList.add("language-cpp");
      const source = code.textContent;
      code.innerHTML = source.replace(cppTokens, (token) => {
        let cls = "";
        if (token.startsWith("//") || token.startsWith("/*")) cls = "tok-com";
        else if (token.startsWith('"') || token.startsWith("'")) cls = "tok-str";
        else if (token.startsWith("#")) cls = "tok-prep";
        else if (/^(?:true|false|nullptr)$/.test(token)) cls = "tok-num";
        else if (
          /^(?:int|void|bool|char8?_t|char16_t|char32_t|wchar_t|short|long|signed|unsigned|float|double|size_t|u?int(?:8|16|32|64)_t)$/.test(
            token
          )
        )
          cls = "tok-type";
        else if (
          /^(?:consteval|constinit|constexpr|decltype|static_assert|static_cast|reinterpret_cast|const_cast|dynamic_cast|namespace|using|auto|const|volatile|inline|return|if|else|for|while|do|switch|case|default|break|continue|goto|struct|class|enum|typename|template|sizeof|alignof|noexcept)$/.test(
            token
          )
        )
          cls = "tok-kw";
        else if (token.startsWith("std::")) cls = "tok-fn";
        else if (/^(?:0[xX]|0[bB]|0[0-7]|\d)/.test(token)) cls = "tok-num";
        else if (/^[A-Za-z_]\w*$/.test(token)) cls = "tok-fn";
        else if ("{}()[];,.<>+=*/%&|!?:~^-".includes(token)) cls = "syntax-operator";
        return cls ? `<span class="${cls}">${escapeHtml(token)}</span>` : escapeHtml(token);
      });
    }

    if (!pre.closest(".code-block-wrapper") && !pre.closest(".error-card")) {
      const wrapper = document.createElement("div");
      wrapper.className = "code-block-wrapper";
      const header = document.createElement("div");
      header.className = "code-block-header";
      const label = pre.getAttribute("data-filename") || "modern_cpp.cpp";
      header.innerHTML = `
        <div class="code-window-dots">
          <span class="dot dot-red"></span>
          <span class="dot dot-amber"></span>
          <span class="dot dot-green"></span>
          <span class="code-filename">${escapeHtml(label)}</span>
        </div>
        <button type="button" class="copy-btn">Copy</button>
      `;
      pre.parentNode.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);
    }
  });

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const wrapper = btn.closest(".code-block-wrapper");
      const codeEl = wrapper ? wrapper.querySelector("code") : null;
      if (!codeEl) return;

      const text = codeEl.innerText;
      const onSuccess = () => {
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        btn.classList.add("copied");
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("copied");
        }, 1600);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand("copy");
          onSuccess();
        } catch (_) {
          btn.textContent = "Failed";
        } finally {
          document.body.removeChild(textarea);
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
     2. READING PROGRESS, SIDEBAR TOGGLE & BACK TO TOP
     ------------------------------------------------------------------------ */
  const readingProgress = byId("readingProgress");
  const sidebarProgress = byId("sidebarProgress");
  const heroProgressBar = byId("heroProgressBar");
  const progressText = byId("progressText");
  const heroProgressText = byId("heroProgressText");

  function updateReadingProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    [readingProgress, sidebarProgress, heroProgressBar].forEach((el) => {
      if (el) el.style.width = `${progress}%`;
    });
    const label = `Reading progress: ${Math.round(progress)}%`;
    if (progressText) progressText.textContent = label;
    if (heroProgressText) heroProgressText.textContent = label;
  }
  window.addEventListener("scroll", updateReadingProgress, { passive: true });
  window.addEventListener("resize", updateReadingProgress);
  updateReadingProgress();

  const pageLayout = document.querySelector(".page-layout");
  const sidebar = byId("sidebar") || document.querySelector(".sidebar");
  let menuToggle = byId("menuToggle");
  if (!menuToggle && pageLayout && sidebar) {
    if (!sidebar.id) sidebar.id = "sidebar";
    menuToggle = document.createElement("button");
    menuToggle.id = "menuToggle";
    menuToggle.className = "menu-toggle";
    menuToggle.type = "button";
    menuToggle.setAttribute("aria-label", "Toggle navigation");
    pageLayout.parentNode.insertBefore(menuToggle, pageLayout);
  }

  const narrowView = window.matchMedia("(max-width: 850px)");
  function syncContentsToggle() {
    if (!pageLayout || !sidebar || !menuToggle) return;
    if (narrowView.matches) {
      pageLayout.classList.remove("sidebar-hidden");
      const open = sidebar.classList.contains("open");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "✕ Close contents" : "☰ Contents";
    } else {
      sidebar.classList.remove("open");
      const open = !pageLayout.classList.contains("sidebar-hidden");
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.textContent = open ? "☰ Hide contents" : "☰ Show contents";
    }
  }
  if (menuToggle && sidebar && pageLayout) {
    menuToggle.type = "button";
    menuToggle.setAttribute("aria-controls", sidebar.id || "sidebar");
    menuToggle.addEventListener("click", () => {
      const opening = narrowView.matches
        ? !sidebar.classList.contains("open")
        : pageLayout.classList.contains("sidebar-hidden");
      if (narrowView.matches) sidebar.classList.toggle("open", opening);
      else pageLayout.classList.toggle("sidebar-hidden", !opening);
      syncContentsToggle();
      if (opening) {
        requestAnimationFrame(() =>
          sidebar.scrollIntoView({ behavior: "smooth", block: "start" })
        );
      }
    });
    window.addEventListener("resize", syncContentsToggle);
    if (narrowView.addEventListener) narrowView.addEventListener("change", syncContentsToggle);
    else narrowView.addListener(syncContentsToggle);
    syncContentsToggle();
  }

  /* ------------------------------------------------------------------------
     3. SIDEBAR CONCEPT SEARCH FILTER (notes++) + ACTIVE TOC TRACKING
     ------------------------------------------------------------------------ */
  const chapterNav = byId("chapterNav");
  if (sidebar && chapterNav && !byId("concept-search")) {
    const searchWrap = document.createElement("div");
    searchWrap.className = "sidebar-search no-print";
    searchWrap.innerHTML = `
      <svg class="sidebar-search-icon" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
      </svg>
      <input id="concept-search" type="text" placeholder="Filter concepts (e.g. <=>, bitwise, UB)..." aria-label="Filter concepts and sections" />
      <button id="clear-search-btn" type="button" class="sidebar-search-clear hidden" title="Clear search">✕</button>
    `;
    const statusEl = document.createElement("div");
    statusEl.id = "search-status";
    statusEl.className = "search-status hidden";
    sidebar.insertBefore(searchWrap, chapterNav);
    sidebar.insertBefore(statusEl, chapterNav);
  }

  const searchInput = byId("concept-search");
  const clearBtn = byId("clear-search-btn");
  const searchStatus = byId("search-status");
  const contentSections = [...document.querySelectorAll(".main-content > .content-section")];

  if (searchInput && clearBtn && searchStatus && contentSections.length > 0) {
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      clearBtn.classList.toggle("hidden", q.length === 0);

      if (!q) {
        contentSections.forEach((sec) => sec.classList.remove("hidden"));
        searchStatus.classList.add("hidden");
        return;
      }

      let matched = 0;
      contentSections.forEach((sec) => {
        const hit = sec.innerText.toLowerCase().includes(q);
        sec.classList.toggle("hidden", !hit);
        if (hit) matched++;
      });

      searchStatus.classList.remove("hidden");
      searchStatus.textContent =
        matched > 0
          ? `Showing ${matched} matching section${matched > 1 ? "s" : ""}`
          : `No sections matched "${q}"`;
    });

    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
      searchInput.focus();
    });
  }

  const navigationLinks = [...document.querySelectorAll("#chapterNav a[href^='#']")];
  const sections = navigationLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry) => {
            navigationLinks.forEach((link) =>
              link.classList.toggle("active", link.hash === `#${entry.target.id}`)
            );
          });
      },
      { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }

  navigationLinks.forEach((link) =>
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.hash);
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, "", link.hash);
      if (narrowView.matches && sidebar) {
        sidebar.classList.remove("open");
        syncContentsToggle();
      }
      requestAnimationFrame(() =>
        target.scrollIntoView({ behavior: "smooth", block: "start" })
      );
    })
  );

  /* ------------------------------------------------------------------------
     4. THEME TOGGLE, PRINT & BACK TO TOP
     ------------------------------------------------------------------------ */
  const themeToggle = byId("themeToggle");
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("cpp-notes-theme");
  } catch (_) {}
  if (savedTheme === "light") document.documentElement.dataset.theme = "light";

  function updateThemeButton() {
    if (themeToggle) {
      themeToggle.textContent =
        document.documentElement.dataset.theme === "light" ? "☾ Dark" : "☀ Light";
    }
  }
  updateThemeButton();
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const light = document.documentElement.dataset.theme !== "light";
      if (light) document.documentElement.dataset.theme = "light";
      else delete document.documentElement.dataset.theme;
      try {
        localStorage.setItem("cpp-notes-theme", light ? "light" : "dark");
      } catch (_) {}
      updateThemeButton();
    });
  }

  const printButton = byId("printButton");
  if (printButton) printButton.addEventListener("click", () => window.print());

  const backToTop = byId("backToTop");
  function updateBackToTop() {
    if (backToTop) backToTop.classList.toggle("visible", window.scrollY > 500);
  }
  window.addEventListener("scroll", updateBackToTop, { passive: true });
  updateBackToTop();
  if (backToTop) {
    backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ------------------------------------------------------------------------
     5. INTERACTIVE LAB 1: 8-BIT BITWISE & SHIFT PLAYGROUND
     ------------------------------------------------------------------------ */
  const bwA = byId("bw-a");
  const bwB = byId("bw-b");
  const bwShift = byId("bw-shift");
  const bwBitsA = byId("bw-bits-a");
  const bwBitsB = byId("bw-bits-b");
  const bwBitsRes = byId("bw-bits-res");
  const bwSummary = byId("bw-summary");
  const bwOpBtns = document.querySelectorAll(".bw-op-btn");
  let currentBwOp = "AND";

  function renderByteRow(container, value, highlightClass = "bit-on") {
    if (!container) return;
    const v = value & 0xff;
    container.innerHTML = "";
    for (let bit = 7; bit >= 0; bit--) {
      const on = (v >> bit) & 1;
      const cell = document.createElement("div");
      cell.className = `bit-cell ${on ? highlightClass : ""}`;
      cell.innerHTML = `<span class="bit-val">${on}</span><span class="bit-idx">${bit}</span>`;
      container.appendChild(cell);
    }
  }

  function updateBitwiseLab() {
    if (!bwA || !bwB || !bwShift || !bwSummary) return;
    const a = Math.max(0, Math.min(255, Number(bwA.value) || 0)) & 0xff;
    const b = Math.max(0, Math.min(255, Number(bwB.value) || 0)) & 0xff;
    const shift = Math.max(0, Math.min(7, Number(bwShift.value) || 0));

    byId("bw-a-val").textContent = `${a} (0x${a.toString(16).toUpperCase().padStart(2, "0")})`;
    byId("bw-b-val").textContent = `${b} (0x${b.toString(16).toUpperCase().padStart(2, "0")})`;
    byId("bw-shift-val").textContent = String(shift);

    let res = 0;
    let expr = "";
    let note = "";
    switch (currentBwOp) {
      case "AND":
        res = (a & b) & 0xff;
        expr = `A & B = ${a} & ${b}`;
        note = "Bitwise AND keeps a bit 1 only when both A and B have 1 (ideal for masking/testing flags).";
        break;
      case "OR":
        res = (a | b) & 0xff;
        expr = `A | B = ${a} | ${b}`;
        note = "Bitwise OR sets a bit to 1 if either A or B has 1 (ideal for turning flags ON).";
        break;
      case "XOR":
        res = (a ^ b) & 0xff;
        expr = `A ^ B = ${a} ^ ${b}`;
        note = "Bitwise XOR produces 1 where A and B differ (ideal for toggling bits in mask B).";
        break;
      case "NOT":
        res = (~a) & 0xff;
        expr = `~A (masked to uint8_t) = ~${a}`;
        note = "Bitwise NOT inverts all bits. Note: in C++, ~uint8_t promotes to int first!";
        break;
      case "SHL":
        res = (a << shift) & 0xff;
        expr = `(A << ${shift}) & 0xFF`;
        note = `Left shift by ${shift} multiplies by 2^${shift} (discarding bits shifted past bit 7 in uint8_t).`;
        break;
      case "SHR":
        res = (a >> shift) & 0xff;
        expr = `A >> ${shift}`;
        note = `Right shift by ${shift} divides unsigned A by 2^${shift} (truncating toward zero).`;
        break;
    }

    renderByteRow(bwBitsA, a, "bit-on");
    renderByteRow(bwBitsB, b, "bit-on");
    renderByteRow(bwBitsRes, res, "mag-on");

    const bin = res.toString(2).padStart(8, "0");
    const hex = "0x" + res.toString(16).toUpperCase().padStart(2, "0");
    bwSummary.innerHTML = `<strong>${expr}</strong> &rarr; Decimal: <code class="accent-emerald">${res}</code> · Hex: <code class="accent-cyan">${hex}</code> · Binary: <code class="accent-violet">0b${bin}</code><br><span class="lab-subcopy">${note}</span>`;
  }

  bwOpBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      bwOpBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentBwOp = btn.dataset.op;
      updateBitwiseLab();
    });
  });

  [bwA, bwB, bwShift].forEach((el) => {
    if (el) el.addEventListener("input", updateBitwiseLab);
  });
  updateBitwiseLab();

  /* ------------------------------------------------------------------------
     6. INTERACTIVE LAB 2: PRECEDENCE & TYPE CONVERSION SANDBOX
     ------------------------------------------------------------------------ */
  const exprPresets = document.querySelectorAll(".expr-preset-btn");
  const exprGrouping = byId("expr-grouping");
  const exprResult = byId("expr-result");
  const exprWhy = byId("expr-why");

  const exprCatalog = {
    precedence: {
      grouping: "50 + (50 * 12)   // * is level 5, + is level 6",
      result: "int -> 650",
      why: "Multiplication has higher precedence than addition, so 50 * 12 (600) is grouped before adding 50."
    },
    mixed_sign: {
      grouping: "unsigned int(5u) - static_cast<unsigned int>(10)",
      result: "unsigned int -> 4294967291 (on 32-bit int)",
      why: "Usual arithmetic conversions convert signed int 10 to unsigned int. Unsigned subtraction wraps modulo 2^32."
    },
    signed_cmp: {
      grouping: "static_cast<unsigned int>(-3) < 5u",
      result: "bool -> false (0)",
      why: "-3 converts to ~4,294,967,293 (unsigned), which is NOT less than 5u! Never mix signed and unsigned in comparisons."
    },
    chained_cmp: {
      grouping: "(5 < 3) < 10   // parsed as bool(false) < 10",
      result: "bool -> true (1)  [TRAP!]",
      why: "Relational operators group left-to-right. (5 < 3) is false (promotes to int 0), and 0 < 10 is true! Always write (a < b) && (b < c)."
    },
    int_div: {
      grouping: "10 / 4   vs.   static_cast<double>(10) / 4",
      result: "2 (int)   vs.   2.5 (double)",
      why: "Two int operands perform truncating integer division. Casting one operand to double triggers usual arithmetic conversion."
    },
    float_eq: {
      grouping: "(0.1 + 0.2) == 0.3",
      result: "bool -> false (0)",
      why: "0.1 and 0.2 cannot be represented exactly in binary IEEE 754 floating-point; their sum differs slightly from 0.3. Use epsilon tolerance."
    }
  };

  function showExprPreset(key) {
    const item = exprCatalog[key];
    if (!item || !exprGrouping || !exprResult || !exprWhy) return;
    exprGrouping.textContent = item.grouping;
    exprResult.textContent = item.result;
    exprWhy.textContent = item.why;
    exprPresets.forEach((b) => b.classList.toggle("active", b.dataset.expr === key));
  }

  exprPresets.forEach((btn) => {
    btn.addEventListener("click", () => showExprPreset(btn.dataset.expr));
  });
  showExprPreset("precedence");

  /* ------------------------------------------------------------------------
     7. COLLAPSIBLE PITFALL ACCORDION CARDS
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".accordion-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".accordion-card");
      const content = card.querySelector(".accordion-content");
      const icon = trigger.querySelector(".accordion-icon");
      const isHidden = content.classList.contains("hidden");
      content.classList.toggle("hidden", !isHidden);
      icon.textContent = isHidden ? "−" : "+";
    });
  });

  byId("expand-all-btn")?.addEventListener("click", () => {
    document.querySelectorAll(".accordion-card").forEach((card) => {
      card.querySelector(".accordion-content").classList.remove("hidden");
      card.querySelector(".accordion-icon").textContent = "−";
    });
  });

  byId("collapse-all-btn")?.addEventListener("click", () => {
    document.querySelectorAll(".accordion-card").forEach((card) => {
      card.querySelector(".accordion-content").classList.add("hidden");
      card.querySelector(".accordion-icon").textContent = "+";
    });
  });

  /* ------------------------------------------------------------------------
     8. QUIZ EVALUATION (12 QUESTIONS)
     ------------------------------------------------------------------------ */
  const quizForm = byId("quizForm");
  const quizResult = byId("quizResult");
  const answers = {
    q1: "b",
    q2: "c",
    q3: "a",
    q4: "b",
    q5: "c",
    q6: "b",
    q7: "a",
    q8: "c",
    q9: "b",
    q10: "b",
    q11: "a",
    q12: "c"
  };

  if (quizForm && quizResult) {
    quizForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let score = 0;
      let unanswered = 0;
      const total = Object.keys(answers).length;
      Object.entries(answers).forEach(([name, answer]) => {
        const selected = quizForm.querySelector(`input[name="${name}"]:checked`);
        if (!selected) unanswered++;
        else if (selected.value === answer) score++;
      });
      if (unanswered) {
        quizResult.className = "quiz-result error";
        quizResult.textContent = `Please answer all questions. ${unanswered} remaining.`;
        return;
      }
      const percent = Math.round((score / total) * 100);
      quizResult.className = `quiz-result ${score === total ? "success" : "error"}`;
      quizResult.textContent =
        score === total
          ? `Excellent! ${score}/${total} correct (${percent}%).`
          : `You scored ${score}/${total} (${percent}%). Review the chapter and try again.`;
    });
  }
});
