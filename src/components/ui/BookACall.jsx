"use client";

// The cal.com embed (app.cal.com/embed/embed.js plus its iframe) is loaded
// only when someone shows intent: hovering, focusing or touching a
// "Book a call" button. Before that, no cal.com code runs on the page.
// If the very first click comes before the embed has finished loading, the
// booking modal is opened through the API instead of the data attributes.

const NAMESPACE = "30min";
const CAL_LINK = "wefik/30min";
const CAL_CONFIG = { layout: "month_view", theme: "dark" };

let calPromise = null;

function loadCal() {
  if (!calPromise) {
    calPromise = import("@calcom/embed-react")
      .then(({ getCalApi }) => getCalApi({ namespace: NAMESPACE }))
      .then((cal) => {
        cal("ui", {
          theme: "dark",
          cssVarsPerTheme: {
            light: { "cal-brand": "#23a818" },
            dark: { "cal-brand": "#28ab36" },
          },
          hideEventTypeDetails: false,
          layout: "month_view",
        });
        watchEmbedScript();
        return cal;
      })
      .catch((err) => {
        calPromise = null;
        throw err;
      });
  }
  return calPromise;
}

// True once embed.js has executed: from then on it handles clicks on
// [data-cal-link] elements itself (document-level listener). The snippet
// sets Cal.loaded as soon as it appends the <script>, so it is not used here.
let embedExecuted = false;

function watchEmbedScript() {
  const script = Array.from(document.scripts).find((el) =>
    el.src.includes("/embed/embed.js")
  );
  if (!script) return;
  script.addEventListener(
    "load",
    () => {
      embedExecuted = true;
    },
    { once: true }
  );
}

export default function BookACall({ children }) {
  const warmUp = () => {
    loadCal().catch(() => {});
  };

  const handleClick = () => {
    if (embedExecuted) return;
    loadCal()
      .then((cal) => cal("modal", { calLink: CAL_LINK, config: CAL_CONFIG }))
      .catch(() => {
        // Embed blocked or offline: fall back to the booking page.
        window.open(`https://cal.com/${CAL_LINK}`, "_blank", "noopener");
      });
  };

  return (
    <button
      data-cal-namespace={NAMESPACE}
      data-cal-link={CAL_LINK}
      data-cal-config={JSON.stringify(CAL_CONFIG)}
      className="cursor-pointer"
      onPointerEnter={warmUp}
      onFocus={warmUp}
      onTouchStart={warmUp}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
