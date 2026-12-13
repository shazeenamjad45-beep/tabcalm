const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

function setView(view) {
  const target = view === "extension" ? "extension" : "dashboard";
  $("#view-dashboard").hidden = target !== "dashboard";
  $("#view-extension").hidden = target !== "extension";
}

function handleRoute() {
  const hash = (location.hash || "#dashboard").replace("#", "");
  setView(hash);
}

window.addEventListener("hashchange", handleRoute);
$$("[data-nav]").forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    location.hash = "#" + el.dataset.nav;
  })
);

const dysBtn = $("#dyslexia-btn");
function setDyslexia(on) {
  document.body.classList.toggle("dyslexic", on);
  if (dysBtn) dysBtn.setAttribute("aria-pressed", String(on));
  localStorage.setItem("tabcalm_dys", on ? "1" : "");
}
if (dysBtn) dysBtn.addEventListener("click", () => setDyslexia(!document.body.classList.contains("dyslexic")));
setDyslexia(!!localStorage.getItem("tabcalm_dys"));

handleRoute();
