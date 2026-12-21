(() => {
  "use strict";

  // 出生日期只保存在脚本中用于计算，不进页面可见内容。
  const BIRTH_DATE = { year: 2004, month: 7, day: 25 };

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

  function calculateAge(today, birth) {
    let years = today.year - birth.year;
    let months = today.month - birth.month;
    if (today.day < birth.day) months -= 1;
    if (months < 0) { years -= 1; months += 12; }
    return { years, months };
  }

  function updateAge(today) {
    const node = document.querySelector("[data-age]");
    if (!node) return;
    const { years, months } = calculateAge(today, BIRTH_DATE);
    node.textContent = months > 0 ? years + "岁" + months + "个月" : years + "岁";
  }

  function updateCurrentMonth(today) {
    const label = today.year + "." + pad(today.month);
    document.querySelectorAll("[data-current-month]").forEach(node => {
      node.textContent = label;
      node.setAttribute("datetime", today.year + "-" + pad(today.month));
    });
    document.querySelectorAll("[data-current-year]").forEach(node => {
      node.textContent = String(today.year);
    });
  }

  const today = chinaToday();
  updateAge(today);
  updateCurrentMonth(today);

  document.querySelectorAll("[data-print]").forEach(button => {
    button.addEventListener("click", () => window.print());
  });
})();
