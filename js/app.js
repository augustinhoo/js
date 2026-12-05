/* =========================================================
   Curso de JavaScript — interações da página
   - Destaque de sintaxe
   - Exemplos editáveis e executáveis (console + prévia HTML)
   - Sumário automático, progresso e tema claro/escuro
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const escapeHtml = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const storage = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* navegação privada ou armazenamento bloqueado */
      }
    },
  };

  /* =======================================================
     Destaque de sintaxe
     ======================================================= */

  const JS_TOKEN =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(const|let|var|function|return|if|else|switch|case|break|default|for|while|do|of|in|new|class|extends|try|catch|finally|throw|async|await|typeof|instanceof|continue|import|export|from|this|delete)\b|\b(true|false|null|undefined|NaN|Infinity)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g;

  function highlightJs(code) {
    let html = "";
    let last = 0;
    code.replace(JS_TOKEN, (match, comment, string, keyword, literal, number, fn, offset) => {
      html += escapeHtml(code.slice(last, offset));
      const cls = comment ? "c" : string ? "s" : keyword ? "k" : literal ? "l" : number ? "n" : "f";
      html += `<span class="tok-${cls}">${escapeHtml(match)}</span>`;
      last = offset + match.length;
      return match;
    });
    return html + escapeHtml(code.slice(last));
  }

  const TAG = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z!][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)(\s*\/?>)/g;
  const ATTR = /(\s+)([^\s=>\/]+)(?:(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+))?/g;

  function highlightTags(code) {
    let html = "";
    let last = 0;
    code.replace(TAG, (match, comment, open, attrs, close, offset) => {
      html += escapeHtml(code.slice(last, offset));
      if (comment) {
        html += `<span class="tok-c">${escapeHtml(comment)}</span>`;
      } else {
        const attrsHtml = attrs.replace(
          ATTR,
          (m, space, name, eq, value) =>
            space +
            `<span class="tok-a">${escapeHtml(name)}</span>` +
            (eq ? escapeHtml(eq) + `<span class="tok-s">${escapeHtml(value)}</span>` : "")
        );
        html += `<span class="tok-t">${escapeHtml(open)}</span>${attrsHtml}<span class="tok-t">${escapeHtml(close)}</span>`;
      }
      last = offset + match.length;
      return match;
    });
    return html + escapeHtml(code.slice(last));
  }

  function highlightHtml(code) {
    return code
      .split(/(<script[^>]*>[\s\S]*?<\/script>|<style[^>]*>[\s\S]*?<\/style>)/i)
      .map((part) => {
        const script = part.match(/^(<script[^>]*>)([\s\S]*?)(<\/script>)$/i);
        if (script) return highlightTags(script[1]) + highlightJs(script[2]) + highlightTags(script[3]);
        const style = part.match(/^(<style[^>]*>)([\s\S]*?)(<\/style>)$/i);
        if (style) return highlightTags(style[1]) + escapeHtml(style[2]) + highlightTags(style[3]);
        return highlightTags(part);
      })
      .join("");
  }

  function highlight(code, mode) {
    if (mode === "js") return highlightJs(code);
    if (mode === "html") return highlightHtml(code);
    return escapeHtml(code);
  }

  /* =======================================================
     Formatação de valores para o console
     Precisa ser autossuficiente: também é injetada nas prévias HTML.
     ======================================================= */

  function formatValue(value, depth) {
    depth = depth || 0;
    if (typeof value === "string") return depth > 0 ? JSON.stringify(value) : value;
    if (typeof value === "function") return "ƒ " + (value.name || "anônima") + "()";
    if (typeof value === "bigint") return value.toString() + "n";
    if (typeof value === "symbol") return value.toString();
    if (value === null || typeof value !== "object") return String(value);
    if (value instanceof Error) return value.name + ": " + value.message;
    if (value instanceof Date) return value.toString();
    if (typeof value.then === "function") return "Promise {…}";
    if (value.nodeType === 1) {
      let tag = "<" + value.tagName.toLowerCase();
      if (value.id) tag += ' id="' + value.id + '"';
      if (typeof value.className === "string" && value.className) tag += ' class="' + value.className + '"';
      return tag + ">";
    }
    if (depth > 2) return Array.isArray(value) ? "[…]" : "{…}";
    if (Array.isArray(value)) {
      return "[" + value.map((item) => formatValue(item, depth + 1)).join(", ") + "]";
    }
    if (typeof value.length === "number" && typeof value.item === "function") {
      const items = Array.prototype.map.call(value, (item) => formatValue(item, depth + 1));
      return "NodeList(" + value.length + ") [" + items.join(", ") + "]";
    }
    const keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    const body = keys.map((key) => {
      const label = /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
      return label + ": " + formatValue(value[key], depth + 1);
    });
    return "{ " + body.join(", ") + " }";
  }

  /* =======================================================
     Saída (console) de cada exemplo
     ======================================================= */

  function getOutput(example) {
    let out = $(".output", example);
    if (!out) {
      out = document.createElement("div");
      out.className = "output";
      out.innerHTML =
        '<div class="output-head"><span>Console</span><button type="button" class="btn-mini">Limpar</button></div>' +
        '<div class="output-body" role="log" aria-live="polite"></div>';
      $(".btn-mini", out).addEventListener("click", () => {
        $(".output-body", out).innerHTML = "";
      });
      example.append(out);
    }
    return out;
  }

  function appendLine(example, level, text) {
    const out = getOutput(example);
    out.hidden = false;
    const line = document.createElement("div");
    line.className = `line line-${level}`;
    line.textContent = text;
    const body = $(".output-body", out);
    body.append(line);
    body.scrollTop = body.scrollHeight;
  }

  function appendTable(example, data) {
    if (data === null || typeof data !== "object") {
      appendLine(example, "log", formatValue(data));
      return;
    }
    const indexes = Object.keys(data);
    const rows = indexes.map((key) => data[key]);
    const columns = [];
    rows.forEach((row) => {
      const keys = row !== null && typeof row === "object" ? Object.keys(row) : ["Valor"];
      keys.forEach((k) => columns.includes(k) || columns.push(k));
    });

    const cell = (row, col) => {
      if (row !== null && typeof row === "object") return col in row ? formatValue(row[col], 1) : "";
      return col === "Valor" ? formatValue(row, 1) : "";
    };

    const table = document.createElement("table");
    table.className = "console-table";
    table.innerHTML =
      `<thead><tr><th>(índice)</th>${columns.map((c) => `<th>${escapeHtml(c)}</th>`).join("")}</tr></thead>` +
      `<tbody>${rows
        .map(
          (row, i) =>
            `<tr><td>${escapeHtml(indexes[i])}</td>${columns
              .map((c) => `<td>${escapeHtml(cell(row, c))}</td>`)
              .join("")}</tr>`
        )
        .join("")}</tbody>`;

    const out = getOutput(example);
    out.hidden = false;
    $(".output-body", out).append(table);
  }

  function reportError(example, err) {
    const message = err && err.name ? `${err.name}: ${err.message}` : String(err);
    appendLine(example, "error", `Uncaught ${message}`);
  }

  /* =======================================================
     Execução dos exemplos
     ======================================================= */

  const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
  let runCounter = 0;
  let activeExample = null;

  function run(example, code, mode) {
    const runId = String(++runCounter);
    example.dataset.runId = runId;
    const out = $(".output", example);
    if (out) $(".output-body", out).innerHTML = "";

    if (mode === "html") {
      if (out) out.hidden = true;
      runHtml(example, code, runId);
    } else {
      getOutput(example).hidden = false;
      runJs(example, code, runId);
    }
  }

  function runJs(example, code, runId) {
    const isCurrent = () => example.dataset.runId === runId;
    const write = (level, args) => {
      if (isCurrent()) appendLine(example, level, args.map((a) => formatValue(a, 0)).join(" "));
    };

    const studentConsole = {
      log: (...args) => (console.log(...args), write("log", args)),
      info: (...args) => (console.info(...args), write("info", args)),
      warn: (...args) => (console.warn(...args), write("warn", args)),
      error: (...args) => (console.error(...args), write("error", args)),
      table: (data) => (console.table(data), isCurrent() && appendTable(example, data)),
      clear: () => isCurrent() && ($(".output-body", getOutput(example)).innerHTML = ""),
    };

    activeExample = example;
    try {
      new AsyncFunction("console", code)(studentConsole).catch((err) => {
        if (isCurrent()) reportError(example, err);
      });
    } catch (err) {
      reportError(example, err);
    }
  }

  // Erros que acontecem depois (setTimeout, eventos) caem aqui.
  window.addEventListener("error", (event) => {
    if (activeExample) reportError(activeExample, event.error || event.message);
  });
  window.addEventListener("unhandledrejection", (event) => {
    if (!activeExample) return;
    reportError(activeExample, event.reason);
    event.preventDefault();
  });

  function buildDocument(code, runId) {
    const bridge = `
(function () {
  var RUN_ID = ${JSON.stringify(runId)};
  ${formatValue.toString()}
  function send(type, payload) {
    parent.postMessage({ __aulaJs: true, runId: RUN_ID, type: type, payload: payload }, "*");
  }
  ["log", "info", "warn", "error", "table"].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      send("console", {
        level: level === "table" ? "log" : level,
        text: args.map(function (a) { return formatValue(a, 0); }).join(" ")
      });
      original.apply(console, args);
    };
  });
  window.addEventListener("error", function (e) {
    var err = e.error;
    send("console", { level: "error", text: "Uncaught " + (err ? err.name + ": " + err.message : e.message) });
  });
  function reportHeight() { send("height", document.documentElement.scrollHeight); }
  window.addEventListener("load", reportHeight);
  document.addEventListener("DOMContentLoaded", function () {
    if (window.ResizeObserver) new ResizeObserver(reportHeight).observe(document.body);
  });
})();`;

    return (
      '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">' +
      "<style>body{font-family:'Segoe UI',system-ui,-apple-system,Roboto,sans-serif;margin:16px;color:#1e293b;line-height:1.5}</style>" +
      `<script>${bridge}<\/script></head><body>${code}</body></html>`
    );
  }

  function runHtml(example, code, runId) {
    let wrap = $(".preview", example);
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "preview";
      wrap.innerHTML = '<div class="preview-head"><span>Resultado na página</span></div>';
      const frame = document.createElement("iframe");
      frame.setAttribute("sandbox", "allow-scripts allow-modals allow-forms");
      frame.title = "Resultado do exemplo";
      wrap.append(frame);
      example.insertBefore(wrap, $(".output", example));
    }
    const frame = $("iframe", wrap);
    frame.dataset.runId = runId;
    frame.srcdoc = buildDocument(code, runId);
  }

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || !data.__aulaJs) return;
    const frame = $(`.preview iframe[data-run-id="${data.runId}"]`);
    if (!frame || frame.contentWindow !== event.source) return;
    const example = frame.closest(".example");

    if (data.type === "height") {
      frame.style.height = Math.min(Math.max(Number(data.payload) + 2, 70), 900) + "px";
    } else if (data.type === "console") {
      appendLine(example, data.payload.level, data.payload.text);
    }
  });

  /* =======================================================
     Montagem dos blocos de exemplo
     ======================================================= */

  const LEVELS = {
    iniciante: ["Iniciante", "badge-basic"],
    intermediario: ["Intermediário", "badge-inter"],
  };
  const LANGS = { js: "JavaScript", html: "HTML + JS", text: "Texto" };

  function makeButton(label, className, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `btn ${className}`;
    btn.textContent = label;
    btn.addEventListener("click", () => onClick(btn));
    return btn;
  }

  function flash(btn, text) {
    const original = btn.textContent;
    btn.textContent = text;
    setTimeout(() => (btn.textContent = original), 1200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    }
  }

  function makeEditable(codeEl, mode, onRun) {
    codeEl.setAttribute("contenteditable", "plaintext-only");
    if (codeEl.contentEditable !== "plaintext-only") codeEl.setAttribute("contenteditable", "true");
    codeEl.spellcheck = false;
    codeEl.setAttribute("aria-label", "Editor de código: edite e pressione Ctrl+Enter para executar");

    codeEl.addEventListener("keydown", (event) => {
      if (event.key === "Tab" && !event.shiftKey) {
        event.preventDefault();
        document.execCommand("insertText", false, "  ");
      } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        onRun();
      } else if (event.key === "Escape") {
        codeEl.blur();
      }
    });

    codeEl.addEventListener("blur", () => {
      codeEl.innerHTML = highlight(codeEl.innerText.replace(/\n$/, ""), mode);
    });
  }

  function setupExample(example) {
    const mode = example.dataset.mode || "js";
    const runnable = example.dataset.run !== "false" && mode !== "text";
    const codeEl = $("code", example);
    const original = codeEl.textContent.replace(/^\n+/, "").replace(/\s+$/, "");
    codeEl.innerHTML = highlight(original, mode);

    const level = LEVELS[example.dataset.level];
    const head = document.createElement("div");
    head.className = "example-head";
    head.innerHTML =
      (level ? `<span class="badge ${level[1]}">${level[0]}</span>` : "") +
      `<span class="example-title">${escapeHtml(example.dataset.title || "")}</span>` +
      `<span class="example-lang">${LANGS[mode] || mode}</span>` +
      '<div class="example-actions"></div>';
    example.prepend(head);

    const actions = $(".example-actions", head);
    actions.append(
      makeButton("Copiar", "btn-ghost", async (btn) => {
        flash(btn, (await copyText(codeEl.innerText)) ? "Copiado!" : "Falhou");
      })
    );

    if (!runnable) return;

    const execute = () => run(example, codeEl.innerText, mode);
    makeEditable(codeEl, mode, execute);

    actions.append(
      makeButton("Restaurar", "btn-ghost", () => {
        codeEl.innerHTML = highlight(original, mode);
      }),
      makeButton("Executar", "btn-run", execute)
    );
  }

  /* =======================================================
     Sumário, progresso, navegação e tema
     ======================================================= */

  function buildToc() {
    const toc = $("#toc");
    if (!toc) return;

    $$(".module").forEach((module) => {
      const group = document.createElement("div");
      group.className = "toc-group";
      group.innerHTML = `<p class="toc-module">${escapeHtml(module.dataset.nav || "")}</p><ol></ol>`;
      const list = $("ol", group);

      $$(".lesson", module).forEach((lesson) => {
        const number = ($(".lesson-number", lesson)?.textContent || "").replace(/^Aula\s*/i, "");
        const title = lesson.dataset.nav || $("h3", lesson).textContent;
        const li = document.createElement("li");
        li.innerHTML = `<a href="#${lesson.id}"><span class="toc-num">${escapeHtml(number)}</span><span>${escapeHtml(title)}</span></a>`;
        list.append(li);
      });

      toc.append(group);
    });
  }

  const PROGRESS_KEY = "aulajs-concluidas";

  function setupProgress() {
    const lessons = $$(".lesson");
    const done = new Set(storage.get(PROGRESS_KEY, []));
    const fill = $("#progress-fill");
    const label = $("#progress-text");

    const refreshBar = () => {
      const total = lessons.length;
      const count = lessons.filter((l) => done.has(l.id)).length;
      if (label) label.textContent = `${count}/${total} aulas`;
      if (fill) fill.style.width = `${(count / total) * 100}%`;
    };

    lessons.forEach((lesson) => {
      const footer = document.createElement("div");
      footer.className = "lesson-footer";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-done";
      footer.append(btn);
      lesson.append(footer);

      const update = () => {
        const isDone = done.has(lesson.id);
        btn.textContent = isDone ? "Aula concluída ✓" : "Marcar aula como concluída";
        btn.classList.toggle("is-done", isDone);
        lesson.classList.toggle("is-done", isDone);
        $(`#toc a[href="#${lesson.id}"]`)?.classList.toggle("is-done", isDone);
      };

      btn.addEventListener("click", () => {
        if (done.has(lesson.id)) done.delete(lesson.id);
        else done.add(lesson.id);
        storage.set(PROGRESS_KEY, [...done]);
        update();
        refreshBar();
      });

      update();
    });

    refreshBar();
  }

  function setupActiveLink() {
    if (!("IntersectionObserver" in window)) return;
    const links = new Map($$("#toc a").map((a) => [a.getAttribute("href").slice(1), a]));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.classList.remove("is-active"));
          const link = links.get(entry.target.id);
          if (link) {
            link.classList.add("is-active");
            link.scrollIntoView({ block: "nearest" });
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    $$(".lesson").forEach((lesson) => observer.observe(lesson));
  }

  function setupTheme() {
    const root = document.documentElement;
    $("#theme-toggle")?.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      storage.set("aulajs-tema", next);
    });
  }

  function setupMenu() {
    $("#menu-toggle")?.addEventListener("click", () => document.body.classList.toggle("nav-open"));
    $(".backdrop")?.addEventListener("click", () => document.body.classList.remove("nav-open"));
    $("#sidebar")?.addEventListener("click", (event) => {
      if (event.target.closest("a")) document.body.classList.remove("nav-open");
    });
  }

  /* =======================================================
     Rolagem suave (âncoras + inércia no scroll)
     ======================================================= */

  function setupSmoothScroll() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const topOffset = () => {
      const raw = getComputedStyle(document.documentElement).scrollPaddingTop;
      const parsed = Number.parseFloat(raw);
      return Number.isFinite(parsed) ? parsed : 76;
    };

    let anchorAnim = null;

    function scrollToY(targetY, duration = 900) {
      if (anchorAnim) cancelAnimationFrame(anchorAnim);
      const startY = window.scrollY;
      const distance = targetY - startY;
      if (Math.abs(distance) < 1) return;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        window.scrollTo(0, startY + distance * easeOutCubic(t));
        if (t < 1) anchorAnim = requestAnimationFrame(step);
        else anchorAnim = null;
      };
      anchorAnim = requestAnimationFrame(step);
    }

    function targetFromHash(hash) {
      if (!hash || hash === "#") return null;
      try {
        return document.querySelector(hash);
      } catch {
        return null;
      }
    }

    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      const el = targetFromHash(hash);
      if (!el) return;
      event.preventDefault();
      const y = el.getBoundingClientRect().top + window.scrollY - topOffset();
      scrollToY(Math.max(0, y), 950);
      history.pushState(null, "", hash);
    });

    // Inércia no wheel: sensação “silk” sem travar áreas com scroll próprio
    let current = window.scrollY;
    let target = window.scrollY;
    let ticking = false;
    const ease = 0.085;
    const isTouch = matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const canBubbleScroll = (node) => {
      let el = node;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = getComputedStyle(el);
        const overflowY = style.overflowY;
        const scrollable =
          (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
          el.scrollHeight > el.clientHeight + 1;
        if (scrollable) {
          const atTop = el.scrollTop <= 0;
          const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
          return { el, atTop, atBottom };
        }
        el = el.parentElement;
      }
      return null;
    };

    const syncFromNative = () => {
      if (ticking || anchorAnim) return;
      current = window.scrollY;
      target = window.scrollY;
    };
    window.addEventListener("scroll", syncFromNative, { passive: true });

    window.addEventListener(
      "wheel",
      (event) => {
        if (event.ctrlKey) return; // zoom do navegador
        const nested = canBubbleScroll(event.target);
        if (nested) {
          if ((event.deltaY < 0 && !nested.atTop) || (event.deltaY > 0 && !nested.atBottom)) {
            return; // deixa o container interno rolar normalmente
          }
        }

        event.preventDefault();
        if (anchorAnim) {
          cancelAnimationFrame(anchorAnim);
          anchorAnim = null;
        }

        const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (!ticking) {
          current = window.scrollY;
          target = window.scrollY;
        }

        target += event.deltaY * 1.05;
        target = Math.max(0, Math.min(target, max));

        if (!ticking) {
          ticking = true;
          const frame = () => {
            current += (target - current) * ease;
            if (Math.abs(target - current) < 0.4) {
              current = target;
              window.scrollTo(0, current);
              ticking = false;
              return;
            }
            window.scrollTo(0, current);
            requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        }
      },
      { passive: false }
    );
  }

  $$(".example").forEach(setupExample);
  buildToc();
  setupProgress();
  setupActiveLink();
  setupTheme();
  setupMenu();
  setupSmoothScroll();
})();
