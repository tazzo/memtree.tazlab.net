/* memtree.tazlab.net — progressive enhancement only.
 * Handles theme toggle, mobile menu, copy buttons, and the interactive demo vault.
 */
(function () {
  "use strict";

  var THEME_KEY = "memtree-site-theme";

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.textContent = theme === "dark" ? "☀ Light" : "☾ Dark";
    }
  }

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (_) {}
    applyTheme(saved === "dark" ? "dark" : "light");

    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (_) {}
        applyTheme(next);
      });
    }
  }

  function initMobileNav() {
    var toggle = document.getElementById("nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll("[data-copy]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy") || "";
        var orig = btn.textContent;
        function done() {
          btn.textContent = "Copied";
          btn.classList.add("copied");
          setTimeout(function () {
            btn.textContent = orig;
            btn.classList.remove("copied");
          }, 1500);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () {});
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
            done();
          } catch (_) {}
          document.body.removeChild(ta);
        }
      });
    });
  }

  /* ---------- Interactive Demo Vault (Home page only) ---------- */
  var DEMO_DOCS = {
    "life/home/maintenance": {
      title: "maintenance",
      domain: "life",
      status: "active",
      level: 3,
      summary: "Seasonal upkeep, appliance manuals, warranty PDFs, and contractor contacts.",
      files: ["META.md", "README.md", "boiler-service.md", "warranty-fridge.pdf"],
      readmeTitle: "Home Maintenance",
      readmeHtml:
        "<p>Everything that keeps the apartment running lives here. Appliance warranties sit right next to the plain-text notes describing them.</p>" +
        "<ul><li><strong>Next check:</strong> boiler inspection in November</li><li><strong>Contacts:</strong> plumber and electrician notes in <code>boiler-service.md</code></li></ul>",
      linksTo: ["tech/ops/memory"],
      backlinks: ["tech/ops/memory"]
    },
    "work/clients/acme-corp": {
      title: "acme-corp",
      domain: "work",
      status: "active",
      level: 3,
      summary: "Architecture decisions, meeting notes, and onboarding checklist for Acme Corp.",
      files: ["META.md", "README.md", "INDEX.md", "meetings/2026-12-kickoff.md"],
      readmeTitle: "Acme Corp Engagement",
      readmeHtml:
        "<p>Because this item grew past ten files, it carries a local <code>INDEX.md</code> map so agents can jump straight to the right subfolder.</p>" +
        "<ul><li><strong>Status:</strong> Discovery phase</li><li><strong>Architecture notes:</strong> linked back to our shared project template</li></ul>",
      linksTo: ["tech/projects/my-app"],
      backlinks: ["learning/reading/distributed-systems"]
    },
    "learning/reading/distributed-systems": {
      title: "distributed-systems",
      domain: "learning",
      status: "reference",
      level: 3,
      summary: "Paper summaries, consensus diagrams, and reading queue on replication and logs.",
      files: ["META.md", "README.md", "raft-notes.md", "replication-lag.png"],
      readmeTitle: "Distributed Systems Reading",
      readmeHtml:
        "<p>Durable notes distilled from books and papers. Images placed in this folder render inline right inside <code>index.html</code>.</p>" +
        "<ul><li>Raft leader election &amp; log safety</li><li>Notes applied during the Acme Corp design review</li></ul>",
      linksTo: ["work/clients/acme-corp", "tech/projects/my-app"],
      backlinks: []
    },
    "tech/ops/memory": {
      title: "memory",
      domain: "tech",
      status: "active",
      level: 3,
      summary: "Shared STATE.md snapshot, rolling SUMMARY.md, per-agent daily logs, and archive.",
      files: ["META.md", "STATE.md", "SUMMARY.md", "logs/2026-12-22-laptop-claude.md", "logs/2026-12-22-hermes.md"],
      readmeTitle: "Multi-Agent Memory Hub",
      readmeHtml:
        "<p>Two agents wrote on the same day without a single merge conflict—each used its own <code>YYYY-MM-DD-&lt;agent&gt;.md</code> log file.</p>" +
        "<ul><li><strong>Boot order:</strong> <code>golden-rules.md</code> → <code>STATE.md</code> → last 2–3 days of <code>logs/</code> → <code>index.md</code></li>" +
        "<li><strong>Compaction:</strong> logs older than 14 days compress into <code>SUMMARY.md</code> (and stay in Git history, or move to <code>archive/</code> without Git).</li></ul>",
      linksTo: ["tech/projects/my-app", "life/home/maintenance"],
      backlinks: ["life/home/maintenance", "tech/projects/my-app"]
    },
    "tech/projects/my-app": {
      title: "my-app",
      domain: "tech",
      status: "active",
      level: 3,
      summary: "Project hub for my-app: design notes, release checklists, and deployment runbook.",
      files: ["META.md", "README.md", "runbook.md", "decisions/001-sqlite.md"],
      readmeTitle: "Project: my-app",
      readmeHtml:
        "<p>Every project gets one predictable home under <code>tech/projects/&lt;slug&gt;/</code>. No matter how many repos or tools come and go, decisions stay readable in plain Markdown.</p>" +
        "<ul><li><strong>Repository:</strong> linked from this hub</li><li><strong>Last update:</strong> logged via <code>tech/ops/memory/</code></li></ul>",
      linksTo: ["tech/ops/memory"],
      backlinks: ["work/clients/acme-corp", "learning/reading/distributed-systems", "tech/ops/memory"]
    }
  };

  var DEMO_TREE = [
    {
      name: "life",
      color: "var(--d-life)",
      topics: [
        { name: "home", items: ["life/home/maintenance"] }
      ]
    },
    {
      name: "work",
      color: "var(--d-work)",
      topics: [
        { name: "clients", items: ["work/clients/acme-corp"] }
      ]
    },
    {
      name: "learning",
      color: "var(--d-learning)",
      topics: [
        { name: "reading", items: ["learning/reading/distributed-systems"] }
      ]
    },
    {
      name: "tech",
      color: "var(--d-tech)",
      topics: [
        { name: "ops", items: ["tech/ops/memory"] },
        { name: "projects", items: ["tech/projects/my-app"] }
      ]
    }
  ];

  function initDemoExplorer() {
    var treeRoot = document.getElementById("demo-tree");
    var pane = document.getElementById("demo-pane");
    var search = document.getElementById("demo-search");
    if (!treeRoot || !pane) return;

    var selectedPath = "tech/ops/memory";
    var openDomains = { life: true, work: true, learning: true, tech: true };
    var openTopics = { "life/home": true, "work/clients": true, "learning/reading": true, "tech/ops": true, "tech/projects": true };

    function renderPane(path) {
      var doc = DEMO_DOCS[path];
      if (!doc) return;
      var parts = path.split("/");
      pane.innerHTML = "";

      var crumb = document.createElement("div");
      crumb.className = "demo-crumb";
      crumb.textContent = "my-vault / " + parts.join(" / ");
      pane.appendChild(crumb);

      var header = document.createElement("div");
      header.className = "demo-header";
      var h3 = document.createElement("h3");
      h3.textContent = doc.title;
      var chip = document.createElement("span");
      chip.className = "status-chip " + doc.status;
      chip.textContent = doc.status;
      var lvl = document.createElement("span");
      lvl.className = "status-chip";
      lvl.textContent = "Level " + doc.level;
      header.appendChild(h3);
      header.appendChild(chip);
      header.appendChild(lvl);
      pane.appendChild(header);

      var sum = document.createElement("div");
      sum.className = "demo-summary";
      sum.textContent = doc.summary;
      pane.appendChild(sum);

      var flLabel = document.createElement("div");
      flLabel.className = "demo-section-label";
      flLabel.textContent = "Files (" + doc.files.length + ")";
      pane.appendChild(flLabel);

      var fl = document.createElement("div");
      fl.className = "demo-files";
      doc.files.forEach(function (name) {
        var pill = document.createElement("span");
        pill.className = "demo-file-pill";
        pill.textContent = name;
        fl.appendChild(pill);
      });
      pane.appendChild(fl);

      var rdLabel = document.createElement("div");
      rdLabel.className = "demo-section-label";
      rdLabel.textContent = "Inline preview — " + (path === "tech/ops/memory" ? "STATE.md" : "README.md");
      pane.appendChild(rdLabel);

      var rd = document.createElement("div");
      rd.className = "demo-readme";
      var rh4 = document.createElement("h4");
      rh4.textContent = doc.readmeTitle;
      rd.appendChild(rh4);
      var rbody = document.createElement("div");
      rbody.innerHTML = doc.readmeHtml;
      rd.appendChild(rbody);
      pane.appendChild(rd);

      if (doc.linksTo.length || doc.backlinks.length) {
        var blLabel = document.createElement("div");
        blLabel.className = "demo-section-label";
        blLabel.textContent = "Links to & Backlinks (offline)";
        pane.appendChild(blLabel);

        var row = document.createElement("div");
        row.className = "demo-links-row";
        doc.linksTo.forEach(function (target) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "demo-link-chip";
          b.textContent = "→ " + target;
          b.addEventListener("click", function () {
            selectItem(target);
          });
          row.appendChild(b);
        });
        doc.backlinks.forEach(function (src) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "demo-link-chip";
          b.textContent = "← " + src;
          b.addEventListener("click", function () {
            selectItem(src);
          });
          row.appendChild(b);
        });
        pane.appendChild(row);
      }
    }

    function selectItem(path) {
      selectedPath = path;
      var parts = path.split("/");
      openDomains[parts[0]] = true;
      openTopics[parts[0] + "/" + parts[1]] = true;
      renderTree(search ? search.value : "");
      renderPane(path);
    }

    function renderTree(query) {
      var q = (query || "").trim().toLowerCase();
      treeRoot.innerHTML = "";

      DEMO_TREE.forEach(function (dom) {
        var matchedTopics = [];
        dom.topics.forEach(function (top) {
          var matchedItems = top.items.filter(function (path) {
            if (!q) return true;
            var d = DEMO_DOCS[path];
            return (
              path.toLowerCase().indexOf(q) !== -1 ||
              d.summary.toLowerCase().indexOf(q) !== -1 ||
              d.files.some(function (f) { return f.toLowerCase().indexOf(q) !== -1; })
            );
          });
          if (matchedItems.length) {
            matchedTopics.push({ name: top.name, items: matchedItems });
          }
        });
        if (!matchedTopics.length) return;

        var liDom = document.createElement("li");
        var domBtn = document.createElement("button");
        domBtn.type = "button";
        domBtn.className = "demo-node-btn";
        var domOpen = q ? true : !!openDomains[dom.name];
        domBtn.innerHTML =
          '<span class="caret">' + (domOpen ? "▼" : "▶") + "</span>" +
          '<span class="dot" style="background:' + dom.color + '"></span>' +
          "<span>" + dom.name + "</span>" +
          '<span class="count">' + matchedTopics.length + "</span>";
        domBtn.addEventListener("click", function () {
          openDomains[dom.name] = !openDomains[dom.name];
          renderTree(search ? search.value : "");
        });
        liDom.appendChild(domBtn);

        var ulTopics = document.createElement("ul");
        ulTopics.className = "demo-children" + (domOpen ? "" : " collapsed");

        matchedTopics.forEach(function (top) {
          var tKey = dom.name + "/" + top.name;
          var liTop = document.createElement("li");
          var topBtn = document.createElement("button");
          topBtn.type = "button";
          topBtn.className = "demo-node-btn";
          var topOpen = q ? true : !!openTopics[tKey];
          topBtn.innerHTML =
            '<span class="caret">' + (topOpen ? "▼" : "▶") + "</span>" +
            '<span class="dot" style="background:' + dom.color + ';opacity:.65"></span>' +
            "<span>" + top.name + "</span>" +
            '<span class="count">' + top.items.length + "</span>";
          topBtn.addEventListener("click", function () {
            openTopics[tKey] = !openTopics[tKey];
            renderTree(search ? search.value : "");
          });
          liTop.appendChild(topBtn);

          var ulItems = document.createElement("ul");
          ulItems.className = "demo-children" + (topOpen ? "" : " collapsed");

          top.items.forEach(function (path) {
            var d = DEMO_DOCS[path];
            var liItem = document.createElement("li");
            var itemBtn = document.createElement("button");
            itemBtn.type = "button";
            itemBtn.className = "demo-node-btn" + (path === selectedPath ? " active" : "");
            itemBtn.innerHTML =
              '<span class="caret"></span>' +
              "<span>" + d.title + "</span>" +
              '<span class="count">' + d.files.length + "</span>";
            itemBtn.addEventListener("click", function () {
              selectItem(path);
            });
            liItem.appendChild(itemBtn);
            ulItems.appendChild(liItem);
          });

          liTop.appendChild(ulItems);
          ulTopics.appendChild(liTop);
        });

        liDom.appendChild(ulTopics);
        treeRoot.appendChild(liDom);
      });

      if (!treeRoot.children.length) {
        var empty = document.createElement("li");
        empty.style.padding = "10px 8px";
        empty.style.fontSize = "0.82rem";
        empty.style.color = "var(--muted)";
        empty.textContent = "No matching demo folders.";
        treeRoot.appendChild(empty);
      }
    }

    if (search) {
      search.addEventListener("input", function () {
        renderTree(search.value);
      });
    }

    renderTree("");
    renderPane(selectedPath);
  }

  initTheme();
  initMobileNav();
  initCopyButtons();
  initDemoExplorer();
})();
