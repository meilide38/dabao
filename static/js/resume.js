(() => {
  "use strict";

  const pad = value => String(value).padStart(2, "0");

  function updateAge() {
    const node = document.querySelector("[data-age]");
    if (!node) return;
    const birth = node.dataset.birthdate;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birth || "");
    if (!match) return;

    const [, year, month, day] = match.map(Number);
    const now = new Date();
    let years = now.getFullYear() - year;
    let months = now.getMonth() + 1 - month;
    if (now.getDate() < day) months -= 1;
    if (months < 0) { years -= 1; months += 12; }
    node.textContent = years + " 岁 " + months + " 个月";
  }

  function updateCurrentMonth() {
    const now = new Date();
    const label = now.getFullYear() + "." + pad(now.getMonth() + 1);
    document.querySelectorAll("[data-current-month]").forEach(node => {
      node.textContent = label;
      node.setAttribute("datetime", now.getFullYear() + "-" + pad(now.getMonth() + 1));
    });
  }

  updateAge();
  updateCurrentMonth();
  document.querySelectorAll("[data-print]").forEach(button => {
    button.addEventListener("click", () => window.print());
  });
})();