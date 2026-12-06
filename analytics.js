// Cookie-free visit counting via Abacus (https://abacus.jasoncameron.dev).
// No account needed. Totals are shown at /stats.html.
// Counts are aggregate and approximate: ad blockers and cleared storage reduce them.
(function () {
  var NS = "wdpf-c6ade9806c63";
  var BASE = "https://abacus.jasoncameron.dev";
  var host = location.hostname;

  if (location.protocol === "file:" || !host || host === "localhost" || host === "127.0.0.1") return;

  function dayKey(d) {
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return d.getFullYear() + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  // Fire-and-forget: an image would also work, but fetch(no-cors) keeps the
  // console clean and lets us use keepalive when the page is being closed.
  function hit(key) {
    try {
      fetch(BASE + "/hit/" + NS + "/" + key + "?r=" + Math.random().toString(36).slice(2), {
        mode: "no-cors",
        cache: "no-store",
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  function pageview() {
    hit("views");
    hit("views-" + dayKey(new Date()));
  }

  var today = dayKey(new Date());
  var firstSeen = true;
  var newDay = true;

  try {
    firstSeen = !localStorage.getItem("wdpf_seen");
    newDay = localStorage.getItem("wdpf_day") !== today;
    localStorage.setItem("wdpf_seen", "1");
    localStorage.setItem("wdpf_day", today);
  } catch (e) {
    // Storage blocked (private mode / settings): every load counts as a visit.
  }

  if (firstSeen) hit("visitors");
  if (newDay) hit("visitors-" + today);

  pageview();

  // The site routes pages through the hash; count those as pageviews too.
  var timer;
  addEventListener("hashchange", function () {
    clearTimeout(timer);
    timer = setTimeout(pageview, 500);
  });
})();
