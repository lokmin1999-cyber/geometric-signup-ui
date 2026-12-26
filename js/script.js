const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const C = { B: "#434ef2", N: "#12006b", W: "#fff" };

/* Each cell: diagonal direction + two colours.
   "\XY": X = top-right, Y = bottom-left.  "/XY": X = top-left, Y = bottom-right. */
const rows = [
  "\\BW /NB /BN \\BW /WB W",
  "\\WB \\BN \\BW /NB \\BN /NB",
  "\\BW \\NB \\NB /WB /WB \\WB",
  "\\BN \\WB \\WB /BW \\NB \\WB",
  "\\BN \\BN W /BN \\WB \\BN",
  "\\BW \\NB W /WB \\NB W",
  "/BW /BW N \\BW \\NB /BN",
  "\\WB \\WB /WB \\WB /BW /NB"
].map(r => r.split(" "));

const art = $("art");
const tiles = [];
function shape(parent, tag, attrs) {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  parent.appendChild(el);
  return el;
}
rows.forEach((row, r) => row.forEach((code, c) => {
  const x = 52 + c * 112, y = 86 + r * 112, X = x + 112, Y = y + 112;
  const g = shape(art, "g", { class: "tile" });
  g.style.animationDelay = (r + c) * 50 + "ms";
  const solid = code.length === 1;
  shape(g, "rect", { x, y, width: 112, height: 112, fill: C[solid ? code : code[1]] });
  if (!solid) {
    const points = code[0] === "\\"
      ? `${x},${y} ${X},${Y} ${x},${Y}`     // paint bottom-left
      : `${X},${y} ${X},${Y} ${x},${Y}`;    // paint bottom-right
    // for "\" the base is top-right, for "/" the base is top-left
    g.firstChild.setAttribute("fill", C[code[1]]);
    shape(g, "polygon", { points, fill: C[code[2]] });
  }
  const tile = { g, turn: 0 };
  tiles.push(tile);
  g.addEventListener("click", e => { e.stopPropagation(); rotate(tile); });
}));
function rotate(t) { t.turn += 90; t.g.style.transform = `rotate(${t.turn}deg)`; }
function shuffle() {
  tiles.forEach((t, i) => setTimeout(() => Math.random() > .4 && rotate(t), i * 18));
}
art.addEventListener("animationend", e => e.target.style.animation = "none");
art.addEventListener("keydown", e => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shuffle(); }
});

/* Form */
let login = false;
const fields = {
  name: v => v.trim().length > 1 ? "" : "Enter your full name.",
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter an email like name@example.com.",
  password: v => v.length >= 8 ? "" : "Use at least 8 characters."
};
const note = id => $(id).parentElement.querySelector("small");
for (const id in fields) $(id).addEventListener("input", () => note(id).textContent = "");
$("agree").addEventListener("change", () => note("agree").textContent = "");

$("peek").onclick = () => {
  const hidden = $("password").type === "password";
  $("password").type = hidden ? "text" : "password";
  $("peek").textContent = hidden ? "Hide" : "Show";
};
$("switch").onclick = () => {
  login = !login;
  $("title").textContent = login ? "Log In" : "Sign Up";
  $("submit").firstChild.textContent = login ? "LOG IN" : "SIGN UP";
  $("switch").textContent = login ? "Create an account" : "I’m already a member";
  $("nameField").hidden = $("agreeRow").hidden = login;
  document.querySelectorAll("small").forEach(s => s.textContent = "");
  shuffle();
};
$("form").onsubmit = e => {
  e.preventDefault();
  let bad;
  for (const id in fields) {
    if (login && id === "name") continue;
    const msg = fields[id]($(id).value);
    note(id).textContent = msg;
    if (msg && !bad) bad = $(id);
  }
  if (!login && !$("agree").checked) {
    note("agree").textContent = "Tick the box to accept the terms.";
    bad = bad || $("agree");
  }
  if (bad) {
    const f = $("form");
    f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake");
    return bad.focus();
  }
  const btn = $("submit");
  btn.classList.add("loading"); btn.disabled = $("switch").disabled = true;
  setTimeout(() => {
    btn.classList.remove("loading"); btn.disabled = $("switch").disabled = false;
    $("doneTitle").textContent = login ? "Logged in" : `Welcome, ${$("name").value.trim().split(" ")[0]}`;
    $("form").style.visibility = "hidden";
    $("success").hidden = false;
    shuffle();
  }, 1400);
};
$("again").onclick = () => {
  $("form").reset(); $("password").type = "password"; $("peek").textContent = "Show";
  $("form").style.visibility = ""; $("success").hidden = true;
};
$("terms").onclick = () => $("dialog").showModal();
$("accept").onclick = () => { $("agree").checked = true; note("agree").textContent = ""; $("dialog").close(); };

document.querySelectorAll(".submit").forEach(b => b.addEventListener("click", e => {
  const box = b.getBoundingClientRect(), s = document.createElement("span");
  s.className = "ripple";
  s.style.cssText = `width:${box.width}px;height:${box.width}px;left:${(e.clientX || box.x + box.width / 2) - box.x - box.width / 2}px;top:${(e.clientY || box.y + box.height / 2) - box.y - box.width / 2}px;visibility:visible`;
  b.appendChild(s);
  setTimeout(() => s.remove(), 600);
}));
