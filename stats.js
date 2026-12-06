// Reads the counters written by analytics.js from Abacus and renders /stats.html.
(function () {
  var NS = "wdpf-c6ade9806c63";
  var BASE = "https://abacus.jasoncameron.dev";
  var DAYS = 14;
  var CACHE_KEY = "wdpf_stats_cache_v1";
  var CACHE_MS = 30000;

  function dayKey(d) {
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  function get(key) {
    return fetch(BASE + "/get/" + NS + "/" + key + "?r=" + Math.random().toString(36).slice(2), { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : { value: 0 }; })
      .then(function (json) { return typeof json.value === "number" ? json.value : 0; })
      .catch(function () { return null; });
  }

  function fmt(value) {
    return value == null ? "—" : value.toLocaleString();
  }

  function render(days, values, at) {
    var visitors = values[0];
    var views = values[1];
    var todayVisitors = values[2];
    var daily = values.slice(3);
    var todayViews = daily[daily.length - 1];

    document.getElementById("visitors").textContent = fmt(visitors);
    document.getElementById("views").textContent = fmt(views);
    document.getElementById("today-visitors").textContent = fmt(todayVisitors);
    document.getElementById("today-views").textContent = fmt(todayViews);

    var known = daily.filter(function (n) { return n != null; });
    var max = Math.max.apply(Math, [1].concat(known));
    var sum = known.reduce(function (a, b) { return a + b; }, 0);

    var chart = document.getElementById("chart");
    chart.innerHTML = "";
    days.forEach(function (day, i) {
      var value = daily[i];
      var col = document.createElement("div");
      col.className = "col" + (i === days.length - 1 ? " col--today" : "");

      var label = document.createElement("div");
      label.className = "col__value";
      label.textContent = value == null ? "·" : String(value);

      var track = document.createElement("div");
      track.className = "col__track";

      var bar = document.createElement("div");
      bar.className = "col__bar";
      var pct = value == null ? 0 : Math.round((value / max) * 100);
      bar.style.height = (value == null ? 0 : Math.max(pct, value > 0 ? 2 : 0)) + "%";
      track.appendChild(bar);

      var tick = document.createElement("div");
      tick.className = "col__label";
      tick.textContent = day.slice(5).replace("-", "/");

      col.title = day + " · " + (value == null ? "no data" : value + (value === 1 ? " view" : " views"));
      col.appendChild(label);
      col.appendChild(track);
      col.appendChild(tick);
      chart.appendChild(col);
    });

    document.getElementById("average").textContent =
      "14-day average: " + (known.length ? (sum / days.length).toFixed(1) : "—") + " views/day";
    document.getElementById("updated").textContent =
      "Updated " + new Date(at || Date.now()).toLocaleString();

    if (visitors == null && views == null) {
      document.getElementById("status").textContent = "Couldn't reach the counter service. Refresh to try again.";
    } else {
      document.getElementById("status").textContent = "";
    }
  }

  var days = [];
  for (var i = DAYS - 1; i >= 0; i--) {
    var d = new Date();
    d.setDate(d.getDate() - i);
    days.push(dayKey(d));
  }
  var today = days[days.length - 1];
  var dayList = days.join(",");

  // A full load costs 17 API calls; the service allows 30 per 10 seconds.
  // Caching for 30s keeps an impatient refresh from tripping the limit.
  var cached = null;
  try {
    cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
  } catch (e) {}
  if (cached && cached.days === dayList && cached.values && Date.now() - cached.at < CACHE_MS) {
    render(days, cached.values, cached.at);
    return;
  }

  Promise.all(
    [get("visitors"), get("views"), get("visitors-" + today)].concat(
      days.map(function (day) { return get("views-" + day); })
    )
  ).then(function (values) {
    render(days, values);
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ days: dayList, at: Date.now(), values: values }));
    } catch (e) {}
  });
})();
