/* =========================================================
   PROJECTS
========================================================= */

const projects = document.querySelectorAll(".project");


/* =========================================================
   PARALLAX — INITIAL STATE
========================================================= */

projects.forEach(project => {
    project.parallaxY = 0;

    /*
    Per i progetti con data-mobile-local="true",
    il parallasse mobile parte quando il progetto
    entra nel viewport.
    */

    project.mobileParallaxStarted = false;
    project.mobileStartScroll = 0;
});


/* =========================================================
   PARALLAX
========================================================= */

function animateParallax() {
    const viewportCenter = window.innerHeight / 2;
    const mobile = window.innerWidth <= 700;

    projects.forEach(project => {
        const motion = project.querySelector(".project-motion");

        if (!motion) return;

        /*
        Se il progetto è aperto,
        nessun parallasse.
        */

        if (
            document.body.classList.contains("project-detail-open") &&
            project.classList.contains("is-open")
        ) {
            motion.style.transform = "translate3d(0, 0, 0)";
            return;
        }

        const speed =
            mobile && project.dataset.mobileSpeed
                ? parseFloat(project.dataset.mobileSpeed)
                : parseFloat(project.dataset.speed) || 0.30;

        const lag =
            mobile && project.dataset.mobileLag
                ? parseFloat(project.dataset.mobileLag)
                : parseFloat(project.dataset.lag) || 0.12;

        const max =
            mobile && project.dataset.mobileMax
                ? parseFloat(project.dataset.mobileMax)
                : parseFloat(project.dataset.max) || 0.12;

        const rect = project.getBoundingClientRect();
        const projectCenter = rect.top + rect.height / 2;
        const distance = viewportCenter - projectCenter;
        const maxMovement = window.innerWidth * max;

        let targetY = 0;

        /*
        PARALLASSE MOBILE LOCALE
        */

        const localMobileParallax =
            mobile &&
            project.dataset.mobileLocal === "true";

        if (localMobileParallax) {
            const projectIsEntering =
                rect.top < window.innerHeight * 0.70 &&
                rect.bottom > 0;

            if (
                !project.mobileParallaxStarted &&
                projectIsEntering
            ) {
                project.mobileParallaxStarted = true;
                project.mobileStartScroll = window.scrollY;
                project.parallaxY = 0;
            }

            if (!project.mobileParallaxStarted) {
                targetY = 0;
            } else {
                const localScroll =
                    window.scrollY - project.mobileStartScroll;

                targetY = localScroll * speed;
            }
        } else {
            /*
            PARALLASSE NORMALE
            */

            targetY = distance * speed;
        }

        /*
        LIMITE DEL MOVIMENTO
        */

        targetY = Math.max(
            -maxMovement,
            Math.min(maxMovement, targetY)
        );

        /*
        ELASTICITÀ / INERZIA
        */

        project.parallaxY +=
            (targetY - project.parallaxY) * lag;

        /*
        APPLICAZIONE DEL MOVIMENTO
        */

        motion.style.transform =
            `translate3d(0, ${project.parallaxY}px, 0)`;
    });

    requestAnimationFrame(animateParallax);
}

/*
Il ciclo parte soltanto nelle pagine
che contengono progetti.
*/

if (projects.length > 0) {
    animateParallax();
}


/* =========================================================
   PROJECTS — CAROSELLO FOTO + VIDEO
   CAMBIO SECCO
========================================================= */

const carousels = document.querySelectorAll(
    ".project-visual[data-media]"
);

carousels.forEach((carousel, carouselIndex) => {
    /*
    LETTURA DEI FILE
    */

    const mediaFiles = carousel.dataset.media
        .split("|")
        .map(file => file.trim())
        .filter(Boolean);

    if (mediaFiles.length === 0) {
        return;
    }

    /*
    DURATA DELLE IMMAGINI
    */

    const imageDuration =
        parseInt(carousel.dataset.duration, 10) || 3000;

    /*
    RICONOSCIMENTO DEI VIDEO
    */

    function isVideo(src) {
        return /\.(mp4|webm|ogg|mov)$/i.test(src);
    }

    /*
    CREAZIONE DEGLI ELEMENTI
    */

    const mediaElements = mediaFiles.map((src, index) => {
        let element;

        if (isVideo(src)) {
            element = document.createElement("video");

            element.src = src;
            element.muted = true;
            element.playsInline = true;
            element.preload = "auto";
            element.loop = false;
        } else {
            element = document.createElement("img");

            element.src = src;
            element.alt = "";
        }

        if (index === 0) {
            element.classList.add("is-active");
        }

        carousel.appendChild(element);

        return element;
    });

    /*
    STATO DEL CAROSELLO
    */

    let currentIndex = 0;
    let imageTimer = null;
    let startTimer = null;
    let paused = false;

    /*
    CANCELLA I TIMER
    */

    function clearCarouselTimers() {
        if (imageTimer) {
            clearTimeout(imageTimer);
            imageTimer = null;
        }

        if (startTimer) {
            clearTimeout(startTimer);
            startTimer = null;
        }
    }

    /*
    DISATTIVA TUTTI GLI ELEMENTI
    */

    function deactivateAll() {
        mediaElements.forEach(element => {
            element.classList.remove("is-active");

            if (element.tagName === "VIDEO") {
                element.pause();
                element.onended = null;

                try {
                    element.currentTime = 0;
                } catch (error) {
                    /*
                    Safari può rifiutare currentTime
                    se il video non è ancora pronto.
                    */
                }
            }
        });
    }

    /*
    MOSTRA UN ELEMENTO
    */

    function showMedia(index) {
        if (paused) return;

        clearTimeout(imageTimer);
        deactivateAll();

        const element = mediaElements[index];

        if (!element) return;

        element.classList.add("is-active");

        if (element.tagName === "VIDEO") {
            try {
                element.currentTime = 0;
            } catch (error) {
                // Il video potrebbe non essere ancora pronto.
            }

            const playPromise = element.play();

            if (playPromise !== undefined) {
                playPromise.catch(() => {});
            }

            element.onended = nextMedia;
        } else {
            imageTimer = setTimeout(
                nextMedia,
                imageDuration
            );
        }
    }

    /*
    PASSA ALL'ELEMENTO SUCCESSIVO
    */

    function nextMedia() {
        if (paused) return;

        currentIndex =
            (currentIndex + 1) % mediaElements.length;

        showMedia(currentIndex);
    }

    /*
    METTE IN PAUSA IL CAROSELLO
    */

    function pauseHomepageCarousel() {
        paused = true;
        clearCarouselTimers();

        mediaElements.forEach(element => {
            if (element.tagName === "VIDEO") {
                element.pause();
                element.onended = null;
            }
        });
    }

    /*
    RIPRENDE IL CAROSELLO
    */

    function resumeHomepageCarousel() {
        paused = false;
        showMedia(currentIndex);
    }

    /*
    Comandi utilizzati dalla modalità
    dettaglio del progetto.
    */

    carousel.homeCarousel = {
        pause: pauseHomepageCarousel,
        resume: resumeHomepageCarousel
    };

    /*
    AVVIO SFALSATO DEI CAROSELLI
    */

    const startDelay = carouselIndex * 450;

    startTimer = setTimeout(() => {
        showMedia(0);
    }, startDelay);
});


/* =========================================================
   HEADER — SOVRAPPOSIZIONE PARZIALE
========================================================= */

const headerLinks = document.querySelectorAll(".header a");

const projectVisuals = document.querySelectorAll(
    ".project-visual"
);

const projectTexts = document.querySelectorAll(
    ".project-info, .project-detail"
);


/* =========================================================
   PREPARAZIONE DELLE COPIE DELL'HEADER
========================================================= */

headerLinks.forEach(link => {
    link.dataset.originalText = link.textContent.trim();
    link.overlapSlices = [];
});


/* =========================================================
   RETTANGOLI EFFETTIVI DEL TESTO
========================================================= */

function getTextRects(element) {
    const rects = [];

    /*
    Gli elementi con display:none
    non hanno rettangoli visibili.
    */

    if (!element.getClientRects().length) {
        return rects;
    }

    const range = document.createRange();

    range.selectNodeContents(element);

    const clientRects = range.getClientRects();

    for (const rect of clientRects) {
        if (rect.width > 0 && rect.height > 0) {
            rects.push(rect);
        }
    }

    return rects;
}


/* =========================================================
   INTERSEZIONE TRA RETTANGOLI
========================================================= */

function getIntersection(a, b) {
    const left = Math.max(a.left, b.left);
    const right = Math.min(a.right, b.right);
    const top = Math.max(a.top, b.top);
    const bottom = Math.min(a.bottom, b.bottom);

    if (right <= left || bottom <= top) {
        return null;
    }

    return {
        left,
        right,
        top,
        bottom
    };
}


/* =========================================================
   CREA / RECUPERA UNA COPIA DEL TESTO HEADER
========================================================= */

function getSlice(link, index) {
    if (link.overlapSlices[index]) {
        return link.overlapSlices[index];
    }

    const slice = document.createElement("span");

    slice.className = "header-overlap-slice";
    slice.textContent = link.dataset.originalText;

    link.appendChild(slice);
    link.overlapSlices.push(slice);

    return slice;
}


/* =========================================================
   AGGIORNA LE SOVRAPPOSIZIONI DELL'HEADER
========================================================= */

function updateHeaderOverlap() {
    const obstacleRects = [];

    /*
    IMMAGINI E VIDEO
    */

    projectVisuals.forEach(element => {
        const rect = element.getBoundingClientRect();

        if (rect.width > 0 && rect.height > 0) {
            obstacleRects.push(rect);
        }
    });

    /*
    TESTI
    */

    projectTexts.forEach(element => {
        const textRects = getTextRects(element);

        textRects.forEach(rect => {
            obstacleRects.push(rect);
        });
    });

    /*
    LINK DELL'HEADER
    */

    headerLinks.forEach(link => {
        const linkRect = link.getBoundingClientRect();

        let sliceIndex = 0;

        obstacleRects.forEach(obstacle => {
            const intersection = getIntersection(
                linkRect,
                obstacle
            );

            if (!intersection) {
                return;
            }

            const slice = getSlice(link, sliceIndex);

            slice.style.display = "block";

            const top = intersection.top - linkRect.top;
            const left = intersection.left - linkRect.left;
            const right = linkRect.right - intersection.right;
            const bottom = linkRect.bottom - intersection.bottom;

            slice.style.clipPath =
                `inset(${top}px ${right}px ${bottom}px ${left}px)`;

            sliceIndex++;
        });

        /*
        Nasconde le copie non utilizzate.
        */

        for (
            let i = sliceIndex;
            i < link.overlapSlices.length;
            i++
        ) {
            link.overlapSlices[i].style.display = "none";
        }
    });

    requestAnimationFrame(updateHeaderOverlap);
}

if (headerLinks.length > 0) {
    updateHeaderOverlap();
}


/* =========================================================
   MODALITÀ DETTAGLIO PROGETTO
========================================================= */

const projectInfos = document.querySelectorAll(".project-info");

const portfolioLogo = document.querySelector(".header .logo");

let openedProject = null;
let previousScrollPosition = 0;


/* =========================================================
   IMPOSTAZIONI CAROSELLO DEL PROGETTO APERTO
========================================================= */

/*
Velocità in pixel al secondo:

80  = lento
120 = medio
180 = veloce
240 = molto veloce
300 = molto veloce / energico
*/

const detailCarouselSpeed = 180;

let detailCarouselAnimation = null;
let detailCarouselTrack = null;


/* =========================================================
   AVVIA IL CAROSELLO AUTOMATICO DEL PROGETTO APERTO
========================================================= */

function startDetailCarousel(track) {
    if (!track) return;

    /*
    Ferma un eventuale carosello precedente.
    */

    if (
        detailCarouselAnimation &&
        detailCarouselTrack
    ) {
        stopDetailCarousel(detailCarouselTrack);
    }

    detailCarouselTrack = track;

    /*
    METTE IN PAUSA IL CAROSELLO DELL'ELENCO PROGETTI
    */

    if (track.homeCarousel) {
        track.homeCarousel.pause();
    }

    /*
    RIMUOVE UN'EVENTUALE VECCHIA STRISCIA
    */

    const previousStrip = track.querySelector(
        ".detail-carousel-strip"
    );

    if (previousStrip) {
        previousStrip.remove();
    }

    /*
    RECUPERA I MEDIA ORIGINALI
    */

    const originalMedia = Array.from(
        track.querySelectorAll(":scope > img, :scope > video")
    );

    if (originalMedia.length === 0) {
        return;
    }

    /*
    CREA LA STRISCIA
    */

    const strip = document.createElement("div");

    strip.className = "detail-carousel-strip";

    originalMedia.forEach(element => {
        element.classList.remove("is-active");
        strip.appendChild(element);
    });

    track.appendChild(strip);

    /*
    PREPARA I VIDEO ORIGINALI
    */

    originalMedia.forEach(element => {
        if (element.tagName === "VIDEO") {
            element.muted = true;
            element.playsInline = true;
            element.loop = true;

            const playPromise = element.play();

            if (playPromise !== undefined) {
                playPromise.catch(() => {});
            }
        }
    });

    /*
    Aspetta due frame per applicare il CSS
    e calcolare le larghezze reali.
    */

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            /*
            LARGHEZZA DELLA SEQUENZA ORIGINALE
            */

            const originalWidth = originalMedia.reduce(
                (total, element) => {
                    return (
                        total +
                        element.getBoundingClientRect().width
                    );
                },
                0
            );

            if (originalWidth <= 0) {
                console.warn("Carousel: media width is 0.");
                return;
            }

            /*
            DUPLICA I MEDIA PER IL LOOP CONTINUO
            */

            let clonePasses = 0;

            do {
                originalMedia.forEach(element => {
                    const clone = element.cloneNode(true);

                    clone.classList.add("carousel-clone");
                    clone.classList.remove("is-active");

                    if (clone.tagName === "VIDEO") {
                        clone.muted = true;
                        clone.playsInline = true;
                        clone.loop = true;
                        clone.autoplay = true;
                    }

                    strip.appendChild(clone);
                });

                clonePasses++;
            } while (
                strip.scrollWidth <
                    track.clientWidth + originalWidth &&
                clonePasses < 6
            );

            /*
            AVVIA I VIDEO DUPLICATI
            */

            strip
                .querySelectorAll("video.carousel-clone")
                .forEach(video => {
                    const playPromise = video.play();

                    if (playPromise !== undefined) {
                        playPromise.catch(() => {});
                    }
                });

            /*
            VALORI DELL'ANIMAZIONE
            */

            let offset = 0;
            let previousTime = null;

            /*
            CICLO DI ANIMAZIONE
            */

            function animateDetailCarousel(time) {
                const project = track.closest(".project");

                /*
                Interrompe l'animazione quando
                il progetto è stato chiuso.
                */

                if (
                    !project ||
                    !project.classList.contains("is-open")
                ) {
                    detailCarouselAnimation = null;
                    return;
                }

                if (previousTime === null) {
                    previousTime = time;
                }

                const deltaTime = Math.min(
                    (time - previousTime) / 1000,
                    0.033
                );

                previousTime = time;

                /*
                Movimento basato sul tempo.
                */

                offset += detailCarouselSpeed * deltaTime;

                /*
                Loop continuo senza reset visibile.
                */

                offset = offset % originalWidth;

                strip.style.transform =
                    `translate3d(${-offset}px, 0, 0)`;

                detailCarouselAnimation = requestAnimationFrame(
                    animateDetailCarousel
                );
            }

            detailCarouselAnimation = requestAnimationFrame(
                animateDetailCarousel
            );
        });
    });
}


/* =========================================================
   FERMA IL CAROSELLO DEL PROGETTO APERTO
========================================================= */

function stopDetailCarousel(track) {
    if (detailCarouselAnimation) {
        cancelAnimationFrame(detailCarouselAnimation);
        detailCarouselAnimation = null;
    }

    if (!track) {
        detailCarouselTrack = null;
        return;
    }

    const strip = track.querySelector(".detail-carousel-strip");

    if (strip) {
        /*
        METTE IN PAUSA TUTTI I VIDEO
        */

        strip.querySelectorAll("video").forEach(video => {
            video.pause();
        });

        /*
        RECUPERA SOLTANTO GLI ORIGINALI
        */

        const originals = Array.from(
            strip.querySelectorAll(
                "img:not(.carousel-clone), video:not(.carousel-clone)"
            )
        );

        /*
        Riporta gli originali nel contenitore iniziale.
        */

        originals.forEach(element => {
            if (element.tagName === "VIDEO") {
                element.loop = false;

                try {
                    element.currentTime = 0;
                } catch (error) {
                    // Il video potrebbe non essere ancora pronto.
                }
            }

            track.appendChild(element);
        });

        /*
        Rimuove la striscia e tutti i cloni.
        */

        strip.remove();
    }

    track.scrollLeft = 0;
    detailCarouselTrack = null;
}


/* =========================================================
   APRI PROGETTO
========================================================= */

function openProject(project) {
    if (!project) return;

    if (openedProject === project) {
        return;
    }

    previousScrollPosition = window.scrollY;

    const visual = project.querySelector(".project-visual");

    if (!visual) return;

    /*
    SALVA L'ALTEZZA ORIGINALE
    */

    const visualHeight = visual.getBoundingClientRect().height;

    project.style.setProperty(
        "--detail-visual-height",
        `${visualHeight}px`
    );

    /*
    ATTIVA LA MODALITÀ DETTAGLIO
    */

    document.body.classList.add("project-detail-open");
    project.classList.add("is-open");

    openedProject = project;

    /*
    ACCESSIBILITÀ
    */

    const detail = project.querySelector(".project-detail");

    if (detail) {
        detail.setAttribute("aria-hidden", "false");
    }

    /*
    AZZERA IL PARALLASSE
    */

    project.parallaxY = 0;

    const motion = project.querySelector(".project-motion");

    if (motion) {
        motion.style.transform = "translate3d(0, 0, 0)";
    }

    /*
    TORNA IN CIMA ALLA PAGINA
    */

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    /*
    AVVIA IL CAROSELLO ORIZZONTALE
    */

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            startDetailCarousel(visual);
        });
    });
}


/* =========================================================
   CHIUDI PROGETTO
========================================================= */

function closeProject() {
    if (!openedProject) return;

    const oldProject = openedProject;

    const visual = oldProject.querySelector(".project-visual");

    /*
    FERMA IL CAROSELLO
    */

    stopDetailCarousel(visual);

    /*
    NASCONDE I DETTAGLI
    */

    const detail = oldProject.querySelector(".project-detail");

    if (detail) {
        detail.setAttribute("aria-hidden", "true");
    }

    /*
    RIPRISTINA L'ELENCO DEI PROGETTI
    */

    oldProject.classList.remove("is-open");
    document.body.classList.remove("project-detail-open");

    oldProject.style.removeProperty("--detail-visual-height");

    openedProject = null;

    /*
    RIPRISTINA LA POSIZIONE DI SCORRIMENTO
    */

    requestAnimationFrame(() => {
        window.scrollTo({
            top: previousScrollPosition,
            behavior: "auto"
        });

        if (visual && visual.homeCarousel) {
            visual.homeCarousel.resume();
        }
    });
}


/* =========================================================
   CLICK SULLE INFORMAZIONI DEL PROGETTO
========================================================= */

projectInfos.forEach(info => {
    info.setAttribute("role", "button");
    info.setAttribute("tabindex", "0");

    /*
    MOUSE / TOUCH
    */

    info.addEventListener("click", () => {
        const project = info.closest(".project");
        openProject(project);
    });

    /*
    TASTIERA
    */

    info.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();

            const project = info.closest(".project");
            openProject(project);
        }
    });
});


/* =========================================================
   LOGO = CHIUDI PROGETTO
========================================================= */

if (portfolioLogo) {
    portfolioLogo.addEventListener("click", event => {
        if (
            document.body.classList.contains("project-detail-open")
        ) {
            event.preventDefault();
            closeProject();
        }
    });
}


/* =========================================================
   ESC = CHIUDI PROGETTO
========================================================= */

window.addEventListener("keydown", event => {
    if (event.key === "Escape" && openedProject) {
        closeProject();
    }
});


/* =========================================================
   LANDING PAGE — HOME.HTML

   Scorrendo normalmente:
   - la maschera bianca sale;
   - la fotografia rimane ferma;
   - i link rimangono fermi e cliccabili.

   Scorrendo indietro, la maschera ritorna.
========================================================= */

(() => {
    const section = document.querySelector(".landing-scroll");
    const scene = document.querySelector(".landing-scene");
    const mask = document.querySelector(".landing-mask");

    /*
    Questo blocco si attiva soltanto
    nella pagina che contiene la landing.
    */

    if (!section || !scene || !mask) {
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let framePending = false;

    /*
    Ogni apertura della landing parte
    con la maschera completa.
    */

    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }

    /*
    AGGIORNA LA POSIZIONE DELLA MASCHERA
    */

    function update() {
        framePending = false;

        const distance =
            section.offsetHeight - scene.offsetHeight;

        const progress =
            distance > 0
                ? Math.min(
                    1,
                    Math.max(
                        0,
                        -section.getBoundingClientRect().top / distance
                    )
                )
                : 0;

        /*
        Con la preferenza "movimento ridotto",
        la maschera sfuma invece di spostarsi.
        */

        mask.style.transform = reducedMotion.matches
            ? "none"
            : `translate3d(0, ${-progress * 100}%, 0)`;

        mask.style.opacity = reducedMotion.matches
            ? String(1 - progress)
            : "1";
    }

    /*
    LIMITA GLI AGGIORNAMENTI A UNO PER FRAME
    */

    function requestUpdate() {
        if (framePending) return;

        framePending = true;
        requestAnimationFrame(update);
    }

    /*
    SCORRIMENTO
    */

    window.addEventListener(
        "scroll",
        requestUpdate,
        { passive: true }
    );

    /*
    RIDIMENSIONAMENTO DELLA FINESTRA
    */

    window.addEventListener(
        "resize",
        requestUpdate,
        { passive: true }
    );

    /*
    CAMBIO DELLA PREFERENZA DI MOVIMENTO
    */

    reducedMotion.addEventListener(
        "change",
        requestUpdate
    );

    /*
    APERTURA / RITORNO ALLA LANDING
    */

    window.addEventListener("pageshow", () => {
        window.scrollTo(0, 0);
        requestUpdate();
    });

    /*
    STATO INIZIALE
    */

    update();
})();