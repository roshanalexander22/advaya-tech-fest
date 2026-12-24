/* ==========================================================================
   <advaya-logo-loader> Web Component
   Silky Web Animations API stroke-draw + flow-out logo loader.

   Usage:
     <advaya-logo-loader plays="2"></advaya-logo-loader>

   Attributes:
     plays="2"                 Number of times to play the animation (default: 2)
     once                      Optional boolean attribute: show once per session
     storage-key="ll_seen"     sessionStorage key when `once` is set
   ========================================================================== */

(function () {
  "use strict";

  const LOGO_TEMPLATE = `
    <div class="logo-loader" data-role="overlay" aria-hidden="false">
      <div class="logo-loader__halo" data-role="halo" aria-hidden="true"></div>
      <div class="logo-loader__stage" data-role="stage">
        <svg
          class="logo-loader__svg"
          viewBox="80 50 760 1030"
          role="img"
          aria-label="Advaya Logo"
        >
          <path
            class="ll-path"
            data-delay="0"
            data-dur="880"
            d="M 138 264 L 408 106 Q 458 77 508 106 L 784 256"
          />
          <path
            class="ll-path"
            data-delay="220"
            data-dur="680"
            d="M 138 264 L 285 345 Q 342 377 396 347 L 434 326 Q 460 311 486 326 L 568 374"
          />
          <path
            class="ll-path"
            data-delay="140"
            data-dur="1180"
            d="M 784 256 L 210 584 Q 138 626 138 708 L 138 784 Q 138 866 210 908 L 408 1020 Q 458 1049 508 1020 L 705 908 Q 777 866 777 784 L 777 492"
          />
          <path
            class="ll-path"
            data-delay="760"
            data-dur="560"
            d="M 784 256 L 784 426 Q 784 484 734 517 L 344 742"
          />
          <path
            class="ll-path"
            data-delay="640"
            data-dur="740"
            d="M 578 608 L 578 672 Q 578 738 518 773 L 482 794 Q 458 808 434 794 L 344 742"
          />
        </svg>
      </div>
    </div>
  `;

  const EASE_DRAW = "cubic-bezier(0.22, 1, 0.36, 1)";
  const EASE_FLOW_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function safeGetStorage(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
  }

  class AdvayaLogoLoader extends HTMLElement {
    connectedCallback() {
      if (this._initialized) return;
      this._initialized = true;

      this.innerHTML = LOGO_TEMPLATE;
      this.overlay = this.querySelector('[data-role="overlay"]');
      this.stage = this.querySelector('[data-role="stage"]');
      this.halo = this.querySelector('[data-role="halo"]');
      this.paths = Array.from(this.querySelectorAll(".ll-path")).map((el) => {
        const len = Math.ceil(el.getTotalLength());
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len}`;
        return {
          el,
          len,
          delay: Number(el.dataset.delay) || 0,
          dur: Number(el.dataset.dur) || 900,
        };
      });

      this.totalPlays = Math.max(1, Number(this.getAttribute("plays")) || 2);
      this.once = this.hasAttribute("once");
      this.storageKey = this.getAttribute("storage-key") || "ll_seen";

      this.isHidden = false;
      this._runId = 0;
      this._activeAnims = [];

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const alreadySeen = this.once && safeGetStorage(this.storageKey) === "1";

      if (reducedMotion || alreadySeen) {
        this.paths.forEach(({ el }) => {
          el.style.strokeDashoffset = "0";
        });
        this.hide({ immediate: true });
        return;
      }

      this.play();
    }

    disconnectedCallback() {
      this._cancelAnimations();
      document.body.classList.remove("logo-loader-lock");
    }

    _cancelAnimations() {
      this._activeAnims.forEach((anim) => anim.cancel());
      this._activeAnims = [];
    }

    async play() {
      const runId = ++this._runId;
      this._cancelAnimations();
      this.isHidden = false;

      this.overlay.style.transition = "";
      this.overlay.classList.remove("is-hidden");
      this.overlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("logo-loader-lock");

      // Subtle continuous breathing on the ambient halo
      if (this.halo) {
        const haloAnim = this.halo.animate(
          [
            { opacity: 0.45, transform: "translate3d(0,0,0) scale(0.9)" },
            { opacity: 0.9, transform: "translate3d(0,0,0) scale(1.06)" },
            { opacity: 0.55, transform: "translate3d(0,0,0) scale(0.94)" },
          ],
          { duration: 2200, iterations: Infinity, easing: "ease-in-out" }
        );
        this._activeAnims.push(haloAnim);
      }

      // Wait one paint frame so initial dash offsets are committed cleanly
      await new Promise((r) => requestAnimationFrame(r));

      for (let cycle = 1; cycle <= this.totalPlays; cycle++) {
        if (runId !== this._runId || this.isHidden) return;

        // 1. Draw in all 5 strokes smoothly
        const stageIn = this.stage.animate(
          [
            { transform: "translate3d(0, 6px, 0) scale(0.96)", opacity: 0.85 },
            { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
          ],
          { duration: 1350, easing: EASE_DRAW, fill: "forwards" }
        );
        this._activeAnims.push(stageIn);

        const drawPromises = this.paths.map(({ el, len, delay, dur }) => {
          const anim = el.animate(
            [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
            { duration: dur, delay, easing: EASE_DRAW, fill: "forwards" }
          );
          this._activeAnims.push(anim);
          return anim.finished.catch(() => {});
        });

        await Promise.all(drawPromises);
        if (runId !== this._runId || this.isHidden) return;

        const isLast = cycle === this.totalPlays;
        await wait(isLast ? 360 : 240);
        if (runId !== this._runId || this.isHidden) return;

        // 2. Between plays, smoothly flow the strokes out instead of snapping
        if (!isLast) {
          const outPromises = this.paths.map(({ el, len }, idx) => {
            const anim = el.animate(
              [{ strokeDashoffset: 0 }, { strokeDashoffset: -len }],
              {
                duration: 540,
                delay: idx * 35,
                easing: EASE_FLOW_OUT,
                fill: "forwards",
              }
            );
            this._activeAnims.push(anim);
            return anim.finished.catch(() => {});
          });

          await Promise.all(outPromises);
          if (runId !== this._runId || this.isHidden) return;
          await wait(90);
        }
      }

      if (runId === this._runId) {
        this.hide();
      }
    }

    hide({ immediate = false } = {}) {
      if (this.isHidden) return;
      this.isHidden = true;
      this._runId += 1;

      document.body.classList.remove("logo-loader-lock");
      if (this.once) safeSetStorage(this.storageKey, "1");

      if (immediate) {
        this.overlay.style.transition = "none";
      }

      this.overlay.classList.add("is-hidden");
      this.overlay.setAttribute("aria-hidden", "true");
      this.dispatchEvent(new CustomEvent("logo-loader:hidden", { bubbles: true }));

      setTimeout(() => {
        if (this.isHidden) this._cancelAnimations();
      }, immediate ? 0 : 750);
    }

    replay() {
      this.play();
    }
  }

  if (!customElements.get("advaya-logo-loader")) {
    customElements.define("advaya-logo-loader", AdvayaLogoLoader);
  }

  window.AdvayaLogoLoader = AdvayaLogoLoader;
})();
