(() => {
  "use strict";

  const chinaToday = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    return Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
  };

  const pad = value => String(value).padStart(2, "0");

  function updateAge(today) {
    const node = document.querySelector("[data-age]");
    if (!node) return;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(node.dataset.birthdate || "");
    if (!match) return;

    const [, birthYear, birthMonth, birthDay] = match.map(Number);
    let years = today.year - birthYear;
    let months = today.month - birthMonth;
    if (today.day < birthDay) months -= 1;
    if (months < 0) { years -= 1; months += 12; }
    node.textContent = years + " 岁 " + months + " 个月";
  }

  function updateCurrentMonth(today) {
    const label = today.year + "." + pad(today.month);
    document.querySelectorAll("[data-current-month]").forEach(node => {
      node.textContent = label;
      node.setAttribute("datetime", today.year + "-" + pad(today.month));
    });
  }

  const today = chinaToday();
  updateAge(today);
  updateCurrentMonth(today);

  document.querySelectorAll("[data-print]").forEach(button => {
    button.addEventListener("click", () => window.print());
  });
})();