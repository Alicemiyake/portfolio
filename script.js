/* =========================================================
   CONTENUTI DELLE PAGINE PROGETTO

   Modifica qui:
   - year
   - field
   - description
   - credits
   - media
========================================================= */

const PROJECTS = {

  omino: {
    title: "OMINO DEL SONNO",
    year: "*anno",

    field: "Editorial, Illustration",

    description: [
      "*descrizione del progetto"
    ],

    credits: "*team / credits",

    media: [
      "images/omino-01.jpg"
    ]
  },

  undeclared: {
    title: "UNDECLARED",
    year: "*anno",

    field: "Exhibition, Branding",

    description: [
      "*descrizione del progetto"
    ],

    credits: "*team / credits",

    media: [
      "images/undeclared-11.png",
      "images/undeclared-01.jpg",
      "videos/undeclared-02.mp4",
      "images/undeclared-06.jpg",
      "images/undeclared-07.jpg"
    ]
  },

  soema: {
    title: "SOEMA",
    year: "*anno",

    field:
      "Speculative, Branding, Editorial, Prototyping, Research, Experience, Interaction",

    description: [
      "SOEMA is a fictional B2B brand operating in a near-future scenario in which the victims of infrastructural processes are recycled into raw materials for new building products.",

      "The project begins with the question: “What if human bodies became construction materials?”. By adopting the language and visual codes of corporate communication, sustainability, and innovation, SOEMA makes an ethically unacceptable practice appear credible and legitimate.",

      "This speculative scenario amplifies a dynamic that is already present in contemporary society: the ability of economic and communication systems to transform exploitation, loss, and violence into profit."
    ],

    credits:
      "Team: Rafael Frick, Martina Ghezzi, Simone Menoni, Giacomo Piganzoli, Marie Samba",

    website: "https://soemagroup.com",

    media: [
      "images/soema-01.jpg",
      "images/soema-02.jpg",
      "videos/soema-01.mp4",
      "images/soema-08.webp",
      "videos/soema-03.mp4",
      "images/soema-06.jpg"
    ]
  },

  scit: {
    title: "SCIT",
    year: "*anno",

    field: "Branding, Graphic, Editorial, Motion",

    description: [
      "*descrizione del progetto"
    ],

    credits: "*team / credits",

    media: [
      "images/scit-03.jpg",
      "images/scit-01.jpg",
      "videos/scit-01.mp4",
      "images/scit-06.jpg"
    ]
  }

};


/* =========================================================
   LANDING — TESTO CHE SEGUE IL MOUSE

   Il collegamento a tutto schermo è già nell'HTML.
========================================================= */

function initLanding() {
  const label = document.querySelector(".cursor-label");

  if (!label) return;

  let x = 0;
  let y = 0;
  let frame = 0;

  function draw() {
    frame = 0;

    const w = label.offsetWidth;
    const h = label.offsetHeight;

    const left =
      x + w + 24 < innerWidth
        ? x + 16
        : x - w - 16;

    const top =
      y + h + 24 < innerHeight
        ? y + 16
        : y - h - 16;

    label.style.left = `${Math.max(8, left)}px`;
    label.style.top = `${Math.max(8, top)}px`;

    label.style.transform = "none";
    label.style.opacity = "1";
  }

  window.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;

    document.body.classList.add("has-pointer");

    x = event.clientX;
    y = event.clientY;

    if (!frame) {
      frame = requestAnimationFrame(draw);
    }
  });

  document.addEventListener("mouseleave", () => {
    label.style.opacity = "0";
  });
}


/* =========================================================
   INDEX

   Desktop: ingrandimento al passaggio del mouse.
   Mobile: ingrandimento del progetto al centro.
========================================================= */

function initIndex() {
  const row = document.querySelector(".projects-row");

  if (!row) return;

  const cards = [
    ...row.querySelectorAll(".project-card")
  ];

  const mobile = matchMedia("(max-width: 900px)");

  let scrollFrame = 0;

  function activate(card) {
    cards.forEach(item => {
      item.classList.toggle(
        "is-active",
        item === card
      );
    });
  }

  /*
  Trova il progetto più vicino al centro
  della fila visibile.
  */

  function nearest() {
    scrollFrame = 0;

    if (!mobile.matches) return;

    const bounds = row.getBoundingClientRect();

    const center =
      bounds.left + row.clientWidth / 2;

    let best = null;
    let distance = Infinity;

    cards.forEach(card => {
      const r = card.getBoundingClientRect();

      const d = Math.abs(
        r.left + r.width / 2 - center
      );

      if (d < distance) {
        distance = d;
        best = card;
      }
    });

    activate(best);
  }

  function centerCard(card) {
    const a = card.getBoundingClientRect();
    const b = row.getBoundingClientRect();

    row.scrollLeft +=
      a.left +
      a.width / 2 -
      (b.left + row.clientWidth / 2);

    activate(card);
  }

  /*
  Tornando da un progetto, su mobile
  viene recuperata l'ultima copertina aperta.
  */

  function restore() {
    if (!mobile.matches) {
      activate(null);
      return;
    }

    let saved;

    try {
      saved = sessionStorage.getItem(
        "portfolio-project"
      );
    } catch (_) {}

    const card =
      cards.find(item => {
        return item.dataset.project === saved;
      }) || cards[0];

    centerCard(card);
  }

  cards.forEach(card => {

    card.addEventListener("pointerenter", event => {
      if (
        !mobile.matches &&
        event.pointerType === "mouse"
      ) {
        activate(card);
      }
    });

    card.addEventListener("pointerleave", () => {
      if (
        !mobile.matches &&
        document.activeElement !== card
      ) {
        activate(null);
      }
    });

    card.addEventListener("focus", () => {
      if (mobile.matches) {
        centerCard(card);
      } else {
        activate(card);
      }
    });

    card.addEventListener("blur", () => {
      if (!mobile.matches) {
        activate(null);
      }
    });

    card.addEventListener("click", () => {
      try {
        sessionStorage.setItem(
          "portfolio-project",
          card.dataset.project
        );
      } catch (_) {}
    });

  });

  row.addEventListener(
    "scroll",
    () => {
      if (!scrollFrame) {
        scrollFrame = requestAnimationFrame(nearest);
      }
    },
    { passive: true }
  );

  mobile.addEventListener("change", () => {
    requestAnimationFrame(restore);
  });

  window.addEventListener("resize", () => {
    if (mobile.matches && !scrollFrame) {
      scrollFrame = requestAnimationFrame(nearest);
    }
  });

  window.addEventListener("pageshow", () => {
    requestAnimationFrame(restore);
  });

  requestAnimationFrame(restore);
}


/* =========================================================
   PAGINA PROGETTO

   Crea solo immagini e video del progetto selezionato.
========================================================= */

function initProject() {
  const id = new URLSearchParams(
    location.search
  ).get("id");

  if (
    !Object.prototype.hasOwnProperty.call(
      PROJECTS,
      id
    )
  ) {
    document.querySelector(".project-main").textContent =
      "Project not found.";

    return;
  }

  const project = PROJECTS[id];

  document.title =
    `${project.title} — Alice Miyake`;

  document.querySelector("#project-title").textContent =
    `[ ${project.title} ]`;

  document.querySelector(".detail-year").textContent =
    project.year;

  document.querySelector(".detail-field").textContent =
    `Field: ${project.field}`;

  /*
  DESCRIZIONE
  */

  const description = document.querySelector(
    ".detail-description"
  );

  project.description.forEach(text => {
    const p = document.createElement("p");

    p.textContent = text;
    description.append(p);
  });

  /*
  CREDITI E LINK
  */

  const extra = document.querySelector(
    ".detail-extra"
  );

  const credits = document.createElement("p");

  credits.textContent = project.credits;
  extra.append(credits);

  if (project.website) {
    const link = document.createElement("a");

    link.href = project.website;

    link.textContent =
      new URL(project.website).hostname;

    link.target = "_blank";
    link.rel = "noopener noreferrer";

    extra.append(link);
  }

  /*
  CAROSELLO
  */

  const gallery = document.querySelector(
    ".project-gallery"
  );

  const track = gallery.querySelector(
    ".carousel-track"
  );

  const sequence = track.querySelector(
    ".carousel-sequence"
  );

  const toggle = document.querySelector(
    ".carousel-toggle"
  );

  const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  let playing = !reduced.matches;
  let pending = 0;

  function applyPlayback() {
    const run = playing && !document.hidden;

    track.style.animationPlayState =
      run ? "running" : "paused";

    toggle.textContent =
      playing ? "PAUSE" : "PLAY";

    toggle.setAttribute(
      "aria-label",
      playing
        ? "Pause project carousel"
        : "Play project carousel"
    );

    gallery.querySelectorAll("video").forEach(video => {
      if (run) {
        const result = video.play();

        if (result) {
          result.catch(() => {});
        }
      } else {
        video.pause();
      }
    });
  }

  function rebuild() {
    pending = 0;

    /*
    Elimina le copie precedenti.
    */

    track.querySelectorAll("[data-clone]").forEach(clone => {
      clone.querySelectorAll("video").forEach(video => {
        video.pause();
      });

      clone.remove();
    });

    /*
    Una sola immagine rimane statica.
    */

    if (project.media.length < 2) {
      gallery.classList.add("is-single");
      return;
    }

    const width =
      sequence.getBoundingClientRect().width;

    if (width <= 0) return;

    /*
    16 corrisponde al gap impostato nel CSS.
    */

    const distance = width + 16;

    const count = Math.min(
      20,
      Math.ceil(gallery.clientWidth / distance) + 1
    );

    /*
    Copie necessarie per il movimento continuo.
    */

    for (let i = 0; i < count; i++) {
      const clone = sequence.cloneNode(true);

      clone.dataset.clone = "true";
      clone.setAttribute("aria-hidden", "true");

      clone.querySelectorAll("video").forEach(video => {
        video.muted = true;
        video.playsInline = true;
        video.loop = true;
      });

      track.append(clone);
    }

    track.classList.remove("is-animated");

    track.style.setProperty(
      "--loop-width",
      `${distance}px`
    );

    /*
    Velocità: 180 pixel al secondo.
    Aumenta 180 per accelerare il carosello.
    */

    track.style.setProperty(
      "--loop-duration",
      `${distance / 180}s`
    );

    void track.offsetWidth;

    track.classList.add("is-animated");
    gallery.classList.add("is-looping");

    toggle.hidden = false;

    applyPlayback();
  }

  function scheduleRebuild() {
    if (!pending) {
      pending = requestAnimationFrame(rebuild);
    }
  }

  /*
  CREAZIONE DEI MEDIA ORIGINALI
  */

  project.media.forEach((src, index) => {
    const video =
      /\.(mp4|webm|ogg|mov)(?:[?#]|$)/i.test(src);

    const element = document.createElement(
      video ? "video" : "img"
    );

    element.className = "carousel-media";

    if (video) {
      element.muted = true;
      element.playsInline = true;
      element.loop = true;
      element.preload = "metadata";

      element.addEventListener(
        "loadedmetadata",
        scheduleRebuild
      );
    } else {
      element.alt =
        `${project.title} — ${index + 1}`;

      element.decoding = "async";

      element.addEventListener(
        "load",
        scheduleRebuild
      );
    }

    element.addEventListener(
      "error",
      scheduleRebuild
    );

    element.src = src;

    sequence.append(element);
  });

  /*
  PAUSA / RIPRODUZIONE
  */

  toggle.addEventListener("click", () => {
    playing = !playing;
    applyPlayback();
  });

  reduced.addEventListener("change", () => {
    playing = !reduced.matches;
    applyPlayback();
  });

  document.addEventListener(
    "visibilitychange",
    applyPlayback
  );

  window.addEventListener(
    "pageshow",
    applyPlayback
  );

  window.addEventListener(
    "resize",
    scheduleRebuild
  );

  /*
  ESC RIPORTA ALL'INDEX
  */

  window.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      location.href = "index.html";
    }
  });

  scheduleRebuild();
}


/* =========================================================
   AVVIO DELLA SOLA PAGINA CORRENTE
========================================================= */

const page = document.body.dataset.page;

if (page === "home") {
  initLanding();
}

if (page === "index") {
  initIndex();
}

if (page === "project") {
  initProject();
}