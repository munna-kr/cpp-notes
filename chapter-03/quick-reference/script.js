"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const byId = (id) => document.getElementById(id);
  const escapeHtml = (value) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  /* ------------------------------------------------------------------------
     1. CODE BLOCK WRAPPER + COPY-TO-CLIPBOARD + notes++ SYNTAX HIGHLIGHTING
     ------------------------------------------------------------------------ */
  const cppTokens =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[ \t]*[A-Za-z_]\w*|\b(?:consteval|constinit|constexpr|decltype|static_assert|static_cast|reinterpret_cast|const_cast|dynamic_cast|namespace|using|auto|const|volatile|inline|return|if|else|for|while|switch|case|break|continue|struct|class|enum|typename|template|sizeof|alignof|noexcept|true|false|nullptr)\b|\b(?:int|void|bool|char|char8_t|char16_t|char32_t|wchar_t|short|long|signed|unsigned|float|double|size_t|int8_t|uint8_t|int16_t|uint16_t|int32_t|uint32_t|int64_t|uint64_t)\b|\b(?:0[xX][\da-fA-F']+|0[bB][01']+|0[0-7']*|\d[\d']*)(?:\.\d[\d']*)?(?:[eE][+-]?\d+)?[uUlLfF]*|\bstd::[A-Za-z_]\w*(?:::[A-Za-z_]\w*)*|\b[A-Za-z_]\w*(?=\s*\()|[^\s])/g;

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
          /^(?:consteval|constinit|constexpr|decltype|static_assert|static_cast|reinterpret_cast|const_cast|dynamic_cast|namespace|using|auto|const|volatile|inline|return|if|else|for|while|switch|case|break|continue|struct|class|enum|typename|template|sizeof|alignof|noexcept)$/.test(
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
      <input id="concept-search" type="text" placeholder="Filter concepts (e.g. 0x, auto, const)..." aria-label="Filter concepts and sections" />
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
     5. INTERACTIVE LAB 1: STACK MEMORY & INITIALIZATION INSPECTOR
     ------------------------------------------------------------------------ */
  const ramBoxesEl = byId("init-ram-boxes");
  const initVerdictEl = byId("init-verdict");
  if (ramBoxesEl && initVerdictEl) {
    const initPresets = {
      uninit: {
        bytes: ["0x7F", "0xA4", "0x19", "0xE2"],
        garbage: true,
        verdict:
          "WARNING / UB: Stack memory retains residual garbage bytes (0xE219A47F = -498,283,393). Reading x before assignment is Undefined Behavior.",
        colorClass: "accent-rose",
      },
      zero: {
        bytes: ["0x00", "0x00", "0x00", "0x00"],
        garbage: false,
        verdict:
          "VALID (Value Init): Empty braces {} guarantee deterministic zero-initialization (x == 0). Zero runtime overhead.",
        colorClass: "accent-cyan",
      },
      copy_narrow: {
        bytes: ["0x07", "0x00", "0x00", "0x00"],
        garbage: false,
        verdict:
          "SILENT TRUNCATION: Copy initialization (=) compiles on most setups and silently drops .9, storing 7 (0x00000007).",
        colorClass: "accent-amber",
      },
      brace_narrow: {
        bytes: ["ERR", "ERR", "ERR", "ERR"],
        garbage: true,
        verdict:
          "COMPILE-TIME ERROR: Narrowing conversion from double (7.9) to int inside {} is ill-formed in C++11+. Prevents silent data loss!",
        colorClass: "accent-emerald",
      },
    };

    const renderInitPreset = (key) => {
      const data = initPresets[key];
      if (!data) return;
      const addrs = ["0x100", "0x101", "0x102", "0x103"];
      ramBoxesEl.innerHTML = data.bytes
        .map(
          (b, idx) => `
          <div class="ram-box ${data.garbage ? "garbage" : "clean"}">
            <small>${addrs[idx]}</small>
            <strong>${b}</strong>
          </div>`
        )
        .join("");
      initVerdictEl.className = `lab-verdict ${data.colorClass}`;
      initVerdictEl.textContent = data.verdict;
    };

    document.querySelectorAll(".init-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".init-preset-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderInitPreset(btn.dataset.preset);
      });
    });
    renderInitPreset("uninit");
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE LAB 2: FUNDAMENTAL & FIXED-WIDTH TYPE MATRIX
     ------------------------------------------------------------------------ */
  const typeTbody = byId("type-table-body");
  if (typeTbody) {
    const cppTypes = [
      { name: "bool", cat: "char_special", sign: "unsigned", lp64: "1 B (8b)", llp64: "1 B (8b)", range: "true (1) or false (0)", use: "Boolean flags & logical conditions" },
      { name: "char", cat: "char_special", sign: "signed", lp64: "1 B (8b)", llp64: "1 B (8b)", range: "-128 to 127 (or 0 to 255)", use: "ASCII / UTF-8 code units (distinct type)" },
      { name: "signed char", cat: "integer", sign: "signed", lp64: "1 B (8b)", llp64: "1 B (8b)", range: "-128 to 127", use: "Small 1-byte signed integers" },
      { name: "unsigned char", cat: "integer", sign: "unsigned", lp64: "1 B (8b)", llp64: "1 B (8b)", range: "0 to 255", use: "Raw memory bytes & binary buffers" },
      { name: "wchar_t / char16_t / char32_t", cat: "char_special", sign: "unsigned", lp64: "4B / 2B / 4B", llp64: "2B / 2B / 4B", range: "UTF-16 / UTF-32 code points", use: "Wide & Unicode character encoding" },
      { name: "short (short int)", cat: "integer", sign: "signed", lp64: "2 B (16b)", llp64: "2 B (16b)", range: "-32,768 to 32,767", use: "Memory-constrained 16-bit signed ints" },
      { name: "unsigned short", cat: "integer", sign: "unsigned", lp64: "2 B (16b)", llp64: "2 B (16b)", range: "0 to 65,535", use: "Network ports & 16-bit audio samples" },
      { name: "int", cat: "integer", sign: "signed", lp64: "4 B (32b)", llp64: "4 B (32b)", range: "-2,147,483,648 to 2,147,483,647", use: "Default general-purpose whole numbers" },
      { name: "unsigned int", cat: "integer", sign: "unsigned", lp64: "4 B (32b)", llp64: "4 B (32b)", range: "0 to 4,294,967,295", use: "Bitmasks, flags & modulo arithmetic" },
      { name: "long", cat: "integer", sign: "signed", lp64: "8 B (64b)", llp64: "4 B (32b)", range: "LP64: ±9.22×10¹⁸ | LLP64: ±2.14×10⁹", use: "Platform-dependent (avoid for portable ABI)" },
      { name: "long long", cat: "integer", sign: "signed", lp64: "8 B (64b)", llp64: "8 B (64b)", range: "-9,223,372,036,854,775,808 to +9.22×10¹⁸", use: "Large 64-bit signed counters" },
      { name: "unsigned long long", cat: "integer", sign: "unsigned", lp64: "8 B (64b)", llp64: "8 B (64b)", range: "0 to 18,446,744,073,709,551,615", use: "Large 64-bit bitboards & hashes" },
      { name: "int8_t / uint8_t", cat: "fixed", sign: "all", lp64: "1 B (8b)", llp64: "1 B (8b)", range: "[-128, 127] / [0, 255]", use: "<cstdint> Exact 8-bit wire protocols" },
      { name: "int16_t / uint16_t", cat: "fixed", sign: "all", lp64: "2 B (16b)", llp64: "2 B (16b)", range: "[-32,768, 32,767] / [0, 65,535]", use: "<cstdint> Exact 16-bit binary formats" },
      { name: "int32_t / uint32_t", cat: "fixed", sign: "all", lp64: "4 B (32b)", llp64: "4 B (32b)", range: "[-2.14×10⁹, 2.14×10⁹] / [0, 4.29×10⁹]", use: "<cstdint> Portable 32-bit integers" },
      { name: "int64_t / uint64_t", cat: "fixed", sign: "all", lp64: "8 B (64b)", llp64: "8 B (64b)", range: "[-9.22×10¹⁸, 9.22×10¹⁸] / [0, 1.84×10¹⁹]", use: "<cstdint> Timestamps, IDs & file sizes" },
      { name: "float", cat: "float", sign: "signed", lp64: "4 B (32b)", llp64: "4 B (32b)", range: "±1.18×10⁻³⁸ to ±3.40×10³⁸ (~7 digits)", use: "3D graphics, shaders & ML tensors" },
      { name: "double", cat: "float", sign: "signed", lp64: "8 B (64b)", llp64: "8 B (64b)", range: "±2.22×10⁻³⁰⁸ to ±1.80×10³⁰⁸ (~16 digits)", use: "Default floating-point & scientific math" },
      { name: "long double", cat: "float", sign: "signed", lp64: "16 B (80/128b)", llp64: "8 B (64b)", range: "Extended precision (18–19 digits on x86)", use: "High-precision numerical analysis" },
      { name: "void / std::nullptr_t", cat: "char_special", sign: "all", lp64: "0 B / 8 B", llp64: "0 B / 8 B", range: "No values / nullptr literal only", use: "Empty return type & type-safe null pointers" },
    ];

    let activeModel = "LP64";
    let activeCat = "all";
    let activeSign = "all";

    const renderTypeTable = () => {
      const filtered = cppTypes.filter((t) => {
        const catMatch = activeCat === "all" || t.cat === activeCat;
        const signMatch =
          activeSign === "all" || t.sign === "all" || t.sign === activeSign;
        return catMatch && signMatch;
      });
      typeTbody.innerHTML = filtered
        .map(
          (t) => `
          <tr>
            <td><code class="accent-cyan">${escapeHtml(t.name)}</code></td>
            <td><span class="badge">${t.cat}</span></td>
            <td><code class="accent-amber">${activeModel === "LP64" ? t.lp64 : t.llp64}</code></td>
            <td>${escapeHtml(t.range)}</td>
            <td>${escapeHtml(t.use)}</td>
          </tr>`
        )
        .join("");
    };

    document.querySelectorAll(".model-toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".model-toggle-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeModel = btn.dataset.model;
        renderTypeTable();
      });
    });

    document.querySelectorAll(".cat-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".cat-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat;
        renderTypeTable();
      });
    });

    document.querySelectorAll(".sign-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sign-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeSign = btn.dataset.sign;
        renderTypeTable();
      });
    });

    renderTypeTable();
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE LAB 3: LIVE BASE CONVERTER & BIT VISUALIZER
     ------------------------------------------------------------------------ */
  const decIn = byId("conv-dec");
  const hexIn = byId("conv-hex");
  const octIn = byId("conv-oct");
  const binIn = byId("conv-bin");
  const bitGrid = byId("bit-grid-container");
  const interpUnsigned = byId("interp-unsigned");
  const interpSigned = byId("interp-signed");
  const interpLiteral = byId("interp-literal");

  if (decIn && hexIn && octIn && binIn && bitGrid) {
    let bitWidth = 8;
    let currentValue = 42 >>> 0;

    const maskForWidth = (val, width) =>
      width === 32 ? val >>> 0 : (val >>> 0) & ((1 << width) - 1);

    const toSignedValue = (val, width) => {
      const masked = maskForWidth(val, width);
      if (width === 32) return masked | 0;
      const signBit = 1 << (width - 1);
      return masked & signBit ? masked - (1 << width) : masked;
    };

    const syncConverterUI = (sourceField = null) => {
      currentValue = maskForWidth(currentValue, bitWidth);
      const binStr = currentValue.toString(2).padStart(bitWidth, "0");
      const hexDigits = bitWidth / 4;
      const hexStr =
        "0x" + currentValue.toString(16).toUpperCase().padStart(hexDigits, "0");
      const octStr = currentValue === 0 ? "0" : "0" + currentValue.toString(8);

      if (sourceField !== "dec") decIn.value = currentValue.toString(10);
      if (sourceField !== "hex") hexIn.value = hexStr;
      if (sourceField !== "oct") octIn.value = octStr;
      if (sourceField !== "bin") binIn.value = "0b" + binStr;

      const numBytes = bitWidth / 8;
      let html = "";
      for (let byteIdx = 0; byteIdx < numBytes; byteIdx++) {
        html += `<div class="bit-byte-group">`;
        for (let b = 0; b < 8; b++) {
          const bitPos = bitWidth - 1 - (byteIdx * 8 + b);
          const isSet = ((currentValue >>> bitPos) & 1) === 1;
          const isMsb = bitPos === bitWidth - 1;
          const activeClass = isSet ? (isMsb ? "bit-sign-on" : "bit-on") : "";
          html += `
            <button type="button" data-bitpos="${bitPos}" class="bit-cell ${activeClass}">
              <small>${bitPos}</small>
              <strong>${isSet ? "1" : "0"}</strong>
            </button>`;
        }
        html += `</div>`;
      }
      bitGrid.innerHTML = html;

      bitGrid.querySelectorAll(".bit-cell").forEach((cell) => {
        cell.addEventListener("click", () => {
          const pos = parseInt(cell.dataset.bitpos, 10);
          currentValue = maskForWidth(currentValue ^ (1 << pos), bitWidth);
          syncConverterUI();
        });
      });

      const signedVal = toSignedValue(currentValue, bitWidth);
      interpUnsigned.textContent = currentValue.toLocaleString("en-US");
      interpSigned.textContent =
        (signedVal >= 0 ? "+" : "") + signedVal.toLocaleString("en-US");
      interpLiteral.textContent = "0b" + binStr.match(/.{1,4}/g).join("'");
    };

    decIn.addEventListener("input", () => {
      const cleaned = decIn.value.replace(/['_\s]/g, "");
      if (/^\d+$/.test(cleaned)) {
        currentValue = maskForWidth(parseInt(cleaned, 10), bitWidth);
        syncConverterUI("dec");
      }
    });
    hexIn.addEventListener("input", () => {
      const cleaned = hexIn.value.replace(/^0x/i, "").replace(/['_\s]/g, "");
      if (/^[0-9a-fA-F]+$/.test(cleaned)) {
        currentValue = maskForWidth(parseInt(cleaned, 16), bitWidth);
        syncConverterUI("hex");
      }
    });
    octIn.addEventListener("input", () => {
      const cleaned = octIn.value.replace(/^0o?/i, "").replace(/['_\s]/g, "");
      if (/^[0-7]+$/.test(cleaned)) {
        currentValue = maskForWidth(parseInt(cleaned, 8), bitWidth);
        syncConverterUI("oct");
      }
    });
    binIn.addEventListener("input", () => {
      const cleaned = binIn.value.replace(/^0b/i, "").replace(/['_\s]/g, "");
      if (/^[01]+$/.test(cleaned)) {
        currentValue = maskForWidth(parseInt(cleaned, 2), bitWidth);
        syncConverterUI("bin");
      }
    });

    document.querySelectorAll(".bit-width-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".bit-width-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        bitWidth = parseInt(btn.dataset.bits, 10);
        syncConverterUI();
      });
    });

    byId("btn-bit-zero")?.addEventListener("click", () => {
      currentValue = 0;
      syncConverterUI();
    });
    byId("btn-bit-invert")?.addEventListener("click", () => {
      currentValue = maskForWidth(~currentValue, bitWidth);
      syncConverterUI();
    });
    byId("btn-bit-shl")?.addEventListener("click", () => {
      currentValue = maskForWidth(currentValue << 1, bitWidth);
      syncConverterUI();
    });
    byId("btn-bit-shr")?.addEventListener("click", () => {
      currentValue = maskForWidth(currentValue >>> 1, bitWidth);
      syncConverterUI();
    });

    syncConverterUI();
  }

  /* ------------------------------------------------------------------------
     8. INTERACTIVE LAB 4: TWO'S COMPLEMENT DIAGRAM
     ------------------------------------------------------------------------ */
  const twosSlider = byId("twos-slider");
  const twosBadge = byId("twos-val-badge");
  const twosBoxes = byId("twos-bit-boxes");
  const twosDeriv = byId("twos-derivation");

  if (twosSlider && twosBadge && twosBoxes && twosDeriv) {
    const updateTwosDiagram = (val) => {
      const n = parseInt(val, 10);
      const bin = (n & 0xff).toString(2).padStart(8, "0");
      const weights = [-128, 64, 32, 16, 8, 4, 2, 1];

      twosBadge.textContent = (n >= 0 ? "+" : "") + n;
      twosBadge.className = `badge ${n < 0 ? "badge-rose" : "badge-emerald"}`;

      twosBoxes.innerHTML = bin
        .split("")
        .map((bit, idx) => {
          const isSign = idx === 0;
          const active = bit === "1";
          const cls = active ? (isSign ? "sign-on" : "mag-on") : "";
          return `
            <div class="twos-bit-box ${cls}">
              <small class="${isSign ? "accent-rose" : ""}">${weights[idx]}</small>
              <strong>${bit}</strong>
            </div>`;
        })
        .join("");

      const activeTerms = [];
      bin.split("").forEach((bit, idx) => {
        if (bit === "1") activeTerms.push(weights[idx]);
      });
      const sumExpr = activeTerms.length
        ? activeTerms.join(" + ").replace(/\+ -/g, "- ")
        : "0";

      if (n < 0 && n !== -128) {
        const mag = Math.abs(n);
        const magBin = mag.toString(2).padStart(8, "0");
        const invBin = (~mag & 0xff).toString(2).padStart(8, "0");
        twosDeriv.innerHTML = `
          <div>1. Positive magnitude (+${mag}): <span class="accent-cyan">${magBin}</span></div>
          <div>2. Invert all bits (~${mag}): <span class="accent-amber">${invBin}</span></div>
          <div>3. Add 1 (+1): <strong class="accent-rose">${bin}</strong> (Weighted sum: ${sumExpr} = ${n})</div>`;
      } else if (n === -128) {
        twosDeriv.innerHTML = `<div><strong class="accent-rose">Minimum 8-bit Signed Boundary (-2⁷ = -128):</strong> Only the sign bit is 1 (<span class="accent-rose">10000000</span>). Has no positive counterpart +128 in <code>int8_t</code>!</div>`;
      } else {
        twosDeriv.innerHTML = `<div><strong class="accent-emerald">Non-negative integer (${n}):</strong> Sign bit is 0. Weighted sum: <span class="accent-cyan">${sumExpr} = ${n}</span></div>`;
      }
    };

    twosSlider.addEventListener("input", (e) => updateTwosDiagram(e.target.value));
    updateTwosDiagram(-42);
  }

  /* ------------------------------------------------------------------------
     9. INTERACTIVE LAB 5: IEEE 754 FLOAT32 BIT INSPECTOR
     ------------------------------------------------------------------------ */
  const ieeeSignEl = byId("ieee-sign");
  const ieeeExpEl = byId("ieee-exp");
  const ieeeMantEl = byId("ieee-mant");
  const ieeeNoteEl = byId("ieee-note");

  if (ieeeSignEl && ieeeExpEl && ieeeMantEl && ieeeNoteEl) {
    const inspectFloat32 = (valStr) => {
      const num = Number(valStr);
      const buf = new ArrayBuffer(4);
      const view = new DataView(buf);
      view.setFloat32(0, num, false);
      const bits = view.getUint32(0, false).toString(2).padStart(32, "0");

      const s = bits[0];
      const expBits = bits.slice(1, 9);
      const mantBits = bits.slice(9);
      const expInt = parseInt(expBits, 2);

      ieeeSignEl.textContent = `${s} (${s === "0" ? "+" : "-"})`;
      if (expInt === 255) {
        const isZeroMant = /^0+$/.test(mantBits);
        ieeeExpEl.textContent = `${expBits} (255 = Special)`;
        ieeeMantEl.textContent = mantBits;
        ieeeNoteEl.innerHTML = isZeroMant
          ? `Special IEEE 754 value: <strong class="accent-amber">${s === "0" ? "+Infinity" : "-Infinity"}</strong> (Exponent all 1s, Mantissa all 0s). Produced by <code>1.0f / 0.0f</code>.`
          : `Special IEEE 754 value: <strong class="accent-rose">NaN (Not a Number)</strong> (Exponent all 1s, non-zero Mantissa). Note: <code>NaN != NaN</code> is always true!`;
      } else {
        const unbiased = expInt - 127;
        const exactVal = view.getFloat32(0, false);
        ieeeExpEl.textContent = `${expBits} (${expInt} - 127 = ${unbiased})`;
        ieeeMantEl.textContent = mantBits;
        ieeeNoteEl.innerHTML = `Exact stored binary32 value: <span class="accent-amber">${exactVal.toPrecision(18)}</span> — Base-10 fractions like 0.1 repeat infinitely in base-2 (explaining why <code>0.1 + 0.2 != 0.3</code>)!`;
      }
    };

    document.querySelectorAll(".ieee-preset").forEach((btn) => {
      btn.addEventListener("click", () => inspectFloat32(btn.dataset.fval));
    });
    inspectFloat32("0.1");
  }

  /* ------------------------------------------------------------------------
     10. COLLAPSIBLE PITFALL ACCORDION CARDS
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
     11. QUIZ EVALUATION
     ------------------------------------------------------------------------ */
  const quizForm = byId("quizForm");
  const quizResult = byId("quizResult");
  const answers = { q1: "b", q2: "b", q3: "a", q4: "b", q5: "a", q6: "b", q7: "c", q8: "b", q9: "b", q10: "b" };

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
