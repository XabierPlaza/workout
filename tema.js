/* Se ejecuta en el <head>, antes de pintar: pone el tema elegido (Ajustes) y el color de la franja de la hora. El iPhone fija
 * ese color en el primer instante de abrir la app, antes de que arranque el resto del código (ver src/ui/menu.ts).
 * Va en un archivo aparte porque la política de seguridad no admite scripts en línea. */
(function () {
  var t = null;
  try { t = localStorage.getItem("tema"); } catch (e) { /* sin acceso: el tema del móvil */ }
  if (t !== "light" && t !== "dark") return;
  document.documentElement.dataset.theme = t;
  document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) { m.content = t === "dark" ? "#1c1c1e" : "#ffffff"; });
})();
