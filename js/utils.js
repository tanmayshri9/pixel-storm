function angleTo(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1);
}

function dist(x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function randomEdgePoint(w, h, inset) {
  inset = inset || 0;
  const edge = Math.floor(Math.random() * 4);
  switch (edge) {
    case 0: return { x: Math.random() * w, y: -inset };           // top
    case 1: return { x: Math.random() * w, y: h + inset };        // bottom
    case 2: return { x: -inset,            y: Math.random() * h }; // left
    case 3: return { x: w + inset,         y: Math.random() * h }; // right
  }
}

function lerpColor(c1, c2, t) {
  const r1=parseInt(c1.slice(1,3),16), g1=parseInt(c1.slice(3,5),16), b1=parseInt(c1.slice(5,7),16);
  const r2=parseInt(c2.slice(1,3),16), g2=parseInt(c2.slice(3,5),16), b2=parseInt(c2.slice(5,7),16);
  const r=Math.round(lerp(r1,r2,t)).toString(16).padStart(2,'0');
  const g=Math.round(lerp(g1,g2,t)).toString(16).padStart(2,'0');
  const b=Math.round(lerp(b1,b2,t)).toString(16).padStart(2,'0');
  return `#${r}${g}${b}`;
}
