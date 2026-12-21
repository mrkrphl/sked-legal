// sked landing: screen tabs, the who's-free demo, the visibility picker,
// scroll reveals and the sticky "get sked" bar. No libraries, no tracking.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Phone screen tabs (auto-rotate until touched) ----
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".phone-tabs button"));
  var shot = document.getElementById("phone-shot");
  var tabIndex = 0;
  var rotating = !reduce;
  function showTab(i) {
    tabIndex = i;
    tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); });
    shot.classList.add("swap");
    setTimeout(function () {
      shot.src = "assets/" + tabs[i].dataset.shot;
      shot.alt = tabs[i].dataset.alt;
      shot.classList.remove("swap");
    }, reduce ? 0 : 160);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { rotating = false; showTab(i); });
  });
  if (rotating) {
    setInterval(function () { if (rotating) showTab((tabIndex + 1) % tabs.length); }, 3800);
  }

  // ---- Who's free demo ----
  // Minutes from midnight; sample week for four blockmates (Mon..Fri).
  var START = 7 * 60, END = 18 * 60;
  var week = {
    you:   [[[540, 630, "Data Structures"], [780, 900, "Physics Lab"]], [[600, 720, "Calculus 2"]], [[540, 630, "Data Structures"], [840, 960, "PE"]], [[600, 720, "Calculus 2"], [900, 990, "Org meeting"]], [[480, 570, "Filipino"]]],
    paeng: [[[540, 630, "Data Structures"], [690, 780, "Lit"]], [[480, 600, "Chem"], [780, 870, "Chem Lab"]], [[540, 630, "Data Structures"]], [[660, 780, "Stats"]], [[600, 690, "Lit"], [840, 960, "Duty"]]],
    mavy:  [[[480, 570, "Bio"], [720, 840, "Bio Lab"]], [[600, 720, "Calculus 2"]], [[480, 570, "Bio"], [900, 1020, "Swim"]], [[600, 720, "Calculus 2"]], [[540, 660, "Psych"]]],
    joy:   [[[660, 750, "Econ"]], [[540, 660, "Accounting"], [840, 930, "Econ"]], [[660, 750, "Econ"]], [[540, 660, "Accounting"]], [[780, 900, "Choir"]]]
  };
  var on = { you: true, paeng: true, mavy: false, joy: false };
  var day = 0;
  var grid = document.getElementById("day-grid");
  var hours = document.querySelector(".hours");
  var freeLine = document.getElementById("free-line");

  for (var h = START; h <= END; h += 60) {
    var lab = document.createElement("span");
    var hr = h / 60;
    lab.textContent = (hr % 12 === 0 ? 12 : hr % 12) + (hr < 12 ? "a" : "p");
    lab.style.top = ((h - START) / (END - START)) * 100 + "%";
    hours.appendChild(lab);
  }

  function clock(m) {
    var hr = Math.floor(m / 60), mm = m % 60;
    return (hr % 12 === 0 ? 12 : hr % 12) + ":" + (mm < 10 ? "0" : "") + mm + (hr < 12 ? "a" : "p");
  }

  function freeWindows(people) {
    var busy = [];
    people.forEach(function (p) { week[p][day].forEach(function (b) { busy.push([b[0], b[1]]); }); });
    busy.sort(function (a, b) { return a[0] - b[0]; });
    var out = [], cursor = START;
    busy.forEach(function (b) {
      if (b[0] > cursor) out.push([cursor, b[0]]);
      cursor = Math.max(cursor, b[1]);
    });
    if (cursor < END) out.push([cursor, END]);
    return out.filter(function (w) { return w[1] - w[0] >= 30; });
  }

  function render() {
    grid.innerHTML = "";
    var people = Object.keys(on).filter(function (p) { return on[p]; });
    var cols = people.length;
    freeWindows(people).forEach(function (w) {
      var f = document.createElement("div");
      f.className = "free-slot";
      f.style.top = ((w[0] - START) / (END - START)) * 100 + "%";
      f.style.height = ((w[1] - w[0]) / (END - START)) * 100 + "%";
      if (w[1] - w[0] >= 45) f.textContent = "everyone free · " + clock(w[0]) + "–" + clock(w[1]);
      grid.appendChild(f);
    });
    people.forEach(function (p, i) {
      week[p][day].forEach(function (b) {
        var el = document.createElement("div");
        el.className = "block " + p;
        el.style.top = ((b[0] - START) / (END - START)) * 100 + "%";
        el.style.height = ((b[1] - b[0]) / (END - START)) * 100 + "%";
        el.style.left = "calc(" + (i / cols) * 100 + "% + 3px)";
        el.style.width = "calc(" + 100 / cols + "% - 6px)";
        el.innerHTML = "<b>" + b[2] + "</b><span>" + p + " · " + clock(b[0]) + "</span>";
        grid.appendChild(el);
      });
    });
    var wins = freeWindows(people);
    var dayName = ["monday", "tuesday", "wednesday", "thursday", "friday"][day];
    if (people.length === 1) {
      freeLine.textContent = "add someone to see when you're both free.";
    } else if (wins.length === 0) {
      freeLine.textContent = "no shared free time on " + dayName + ". try another day.";
    } else {
      var best = wins.reduce(function (a, b) { return b[1] - b[0] > a[1] - a[0] ? b : a; });
      freeLine.innerHTML = "<b>" + people.join(", ") + "</b> are all free " + dayName + " " + clock(best[0]) + "–" + clock(best[1]) + ". lunch? 🍜";
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll(".person"), function (b) {
    b.addEventListener("click", function () {
      var p = b.dataset.p;
      on[p] = !on[p];
      b.classList.toggle("on", on[p]);
      b.setAttribute("aria-pressed", on[p] ? "true" : "false");
      render();
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll(".day-tabs button"), function (b) {
    b.addEventListener("click", function () {
      day = +b.dataset.day;
      Array.prototype.forEach.call(document.querySelectorAll(".day-tabs button"), function (x) {
        x.setAttribute("aria-selected", x === b ? "true" : "false");
      });
      render();
    });
  });
  render();

  // ---- Visibility picker ----
  var card = document.getElementById("vis-card");
  var levels = {
    room: ["Data Structures", "9:00a – 10:30a · CS 301", ""],
    subject: ["Data Structures", "9:00a – 10:30a", ""],
    busy: ["busy", "9:00a – 10:30a", "busy"],
    hidden: ["nothing", "mavy doesn't see this class — or any of your week", "hidden"]
  };
  Array.prototype.forEach.call(document.querySelectorAll(".vis-options button"), function (b) {
    b.addEventListener("click", function () {
      Array.prototype.forEach.call(document.querySelectorAll(".vis-options button"), function (x) {
        x.setAttribute("aria-checked", x === b ? "true" : "false");
      });
      var l = levels[b.dataset.level];
      card.className = "vis-card " + l[2];
      card.querySelector(".vis-subject").textContent = l[0];
      card.querySelector(".vis-meta").textContent = l[1];
    });
  });

  // ---- Scroll reveals + sticky CTA ----
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    Array.prototype.forEach.call(reveals, function (r) { io.observe(r); });
  } else {
    Array.prototype.forEach.call(reveals, function (r) { r.classList.add("in"); });
  }

  var sticky = document.getElementById("sticky-cta");
  var hero = document.getElementById("hero");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var show = !entries[0].isIntersecting;
      sticky.classList.toggle("show", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
      sticky.tabIndex = show ? 0 : -1;
    }).observe(hero);
  }
})();
