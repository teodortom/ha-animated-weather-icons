// Κινούμενο εικονίδιο καιρού για Home Assistant (picture-elements ή standalone κάρτα)
// Χρήση: type: custom:animated-weather
const WX_GR = {
  "sunny": "Λιακάδα", "clear-night": "Ξαστεριά", "partlycloudy": "Λίγα σύννεφα",
  "cloudy": "Συννεφιά", "rainy": "Βροχή", "pouring": "Δυνατή βροχή",
  "lightning": "Κεραυνοί", "lightning-rainy": "Καταιγίδα", "snowy": "Χιόνι",
  "snowy-rainy": "Χιονόνερο", "hail": "Χαλάζι", "fog": "Ομίχλη",
  "windy": "Αέρας", "windy-variant": "Αέρας με σύννεφα", "exceptional": "Ακραία φαινόμενα",
};

class AnimatedWeather extends HTMLElement {
  setConfig(c) {
    this._c = Object.assign({
      entity: "weather.home",
      sun: "sun.sun",
      wind_strong: 25,
      layer_path: "/local/wx/",
      show_label: true,
      show_temp: false,
      navigation_path: null,
      test_state: null,
      test_night: null,
      test_wind: null,
    }, c || {});
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.addEventListener("click", (ev) => {
        if (!this._c.navigation_path) return;
        ev.stopPropagation();
        history.pushState(null, "", this._c.navigation_path);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      });
    }
  }
  set hass(h) {
    const c = this._c; if (!c) return;
    const w = h && h.states[c.entity];
    const sObj = h && h.states[c.sun];
    const state = c.test_state || (w ? w.state : "unknown");
    const night = c.test_night != null ? c.test_night : (sObj ? sObj.state === "below_horizon" : false);
    const wind = c.test_wind != null ? c.test_wind : (w ? parseFloat(w.attributes.wind_speed) || 0 : 0);
    const temp = w ? w.attributes.temperature : null;
    const key = [state, night, Math.round(wind / 5), temp].join("|");
    if (key === this._k) return;
    this._k = key;
    this._render(state, night, wind, temp);
  }
  _render(s, night, wind, temp) {
    const c = this._c;
    const P = c.layer_path;
    const windy = s.startsWith("windy") || wind >= c.wind_strong;
    let seed = 7;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const img = (n, cls, st) => `<img class="L ${cls}" src="${P}${n}.svg" style="${st}" alt="">`;
    const sky = night ? "moon" : "sun";
    const drops = (n, kind, top) => {
      let h = "";
      for (let i = 0; i < n; i++) {
        const x = 22 + rnd() * 58, d = (rnd() * 1.2).toFixed(2);
        const t = kind === "rain" ? (0.55 + rnd() * 0.3) : kind === "heavy" ? (0.4 + rnd() * 0.2) : kind === "hail" ? (0.7 + rnd() * 0.3) : (2.6 + rnd() * 1.6);
        const cls = kind === "heavy" ? "rain heavy" : kind;
        const an = kind === "snow" ? "fallS" : "fall";
        h += `<i class="pw" style="${top ? `top:${top}%;` : ""}left:${x}%;animation-name:${an};animation-duration:${t.toFixed(2)}s;animation-delay:-${(kind === "snow" ? d * 3 : d)}s"><b class="p ${cls}"></b></i>`;
      }
      return h;
    };
    const stars = () => {
      let h = "";
      for (let i = 0; i < 7; i++) h += `<i class="st" style="left:${5 + rnd() * 90}%;top:${4 + rnd() * 60}%;animation-delay:-${(rnd() * 3).toFixed(2)}s"></i>`;
      return h;
    };
    let g = "";
    switch (s) {
      case "sunny":
      case "clear-night":
        if (night || s === "clear-night") g = stars() + img("moon", "glow", "width:100%;left:0;top:0");
        else g = img("sun", "sunL", "width:100%;left:0;top:0");
        break;
      case "partlycloudy":
        g = (night ? stars() : "") + img(sky, night ? "glow" : "sunL", "width:74%;left:30%;top:-8%") + img("cloud", "drift", "width:92%;left:-4%;top:16%");
        break;
      case "cloudy":
      case "windy-variant":
        g = img("cloud-grey", "drift2", "width:84%;left:20%;top:2%") + img("cloud", "drift", "width:92%;left:-4%;top:14%");
        break;
      case "rainy":
        g = (night ? "" : img("sun", "sunL", "width:62%;left:38%;top:-14%")) + img("cloud-grey", "drift", "width:100%;left:0;top:-6%") + drops(12, "rain");
        break;
      case "pouring":
        g = img("cloud-storm", "drift", "width:110%;left:-5%;top:-6%") + drops(22, "heavy", 48);
        break;
      case "lightning":
      case "lightning-rainy":
      case "exceptional":
        g = img("cloud-storm", "drift flash", "width:110%;left:-5%;top:-6%") + (s !== "lightning" ? drops(16, "heavy", 48) : "") + img("bolt", "bolt", "width:96%;left:4%;top:4%");
        break;
      case "snowy":
      case "snowy-rainy":
        g = img("cloud-snow", "drift", "width:100%;left:0;top:-6%") + drops(10, "snow") + (s === "snowy-rainy" ? drops(6, "rain") : "");
        break;
      case "hail":
        g = img("cloud-hail", "drift", "width:100%;left:0;top:-4%") + drops(12, "hail");
        break;
      case "fog":
        g = img("fog", "fogA", "width:100%;left:0;top:0") + img("fog", "fogB", "width:90%;left:8%;top:8%;opacity:.55");
        break;
      case "windy":
        g = img("wind", "sway", "width:100%;left:0;top:0");
        break;
      default:
        g = img("cloud", "drift", "width:92%;left:4%;top:10%");
    }
    if (windy && !s.startsWith("windy")) g += img("wind", "sway", "width:52%;left:52%;top:46%");
    if (s === "windy-variant") g += img("wind", "sway", "width:56%;left:46%;top:44%");
    const tempTxt = c.show_temp && temp != null ? ` ${Math.round(temp)}°C` : "";
    const label = (WX_GR[s] || s) + (windy && !s.startsWith("windy") ? " · αέρας" : "") + tempTxt;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;cursor:${c.navigation_path ? "pointer" : "default"};-webkit-tap-highlight-color:transparent}
      .w{display:flex;flex-direction:column;align-items:center}
      .sc{position:relative;width:100%;aspect-ratio:1;overflow:visible}
      .L{position:absolute;display:block;pointer-events:none;will-change:transform}
      .sunL{animation:sunP 5s ease-in-out infinite}
      @keyframes sunP{0%,100%{transform:scale(1) rotate(0deg);filter:brightness(1)}50%{transform:scale(1.045) rotate(6deg);filter:brightness(1.18)}}
      .glow{animation:glow 6s ease-in-out infinite}
      @keyframes glow{50%{filter:brightness(1.15) drop-shadow(0 0 8px rgba(220,230,255,.45))}}
      .drift{animation:drift 9s ease-in-out infinite alternate}
      .drift2{animation:drift 12s ease-in-out infinite alternate-reverse;filter:brightness(.92)}
      @keyframes drift{from{translate:-4% 0}to{translate:5% 1%}}
      .flash{animation:drift 9s ease-in-out infinite alternate,cf 4.2s steps(1) infinite}
      @keyframes cf{0%{filter:brightness(1.7)}4%{filter:brightness(1)}8%{filter:brightness(1.5)}12%,100%{filter:brightness(1)}}
      .bolt{animation:bolt 4.2s steps(1) infinite}
      @keyframes bolt{0%{opacity:1}4%{opacity:.15}8%{opacity:1}16%,100%{opacity:0}}
      .fogA{animation:fog 8s ease-in-out infinite alternate}
      .fogB{animation:fog 11s ease-in-out infinite alternate-reverse}
      @keyframes fog{from{translate:-7% 0}to{translate:7% 0}}
      .sway{transform-origin:20% 60%;animation:sway 3.2s ease-in-out infinite}
      @keyframes sway{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(5%) rotate(-3deg)}}
      .pw{position:absolute;top:40%;height:58%;width:7%;margin-left:-3.5%;pointer-events:none;animation-timing-function:linear;animation-iteration-count:infinite}
      @keyframes fall{0%{transform:translate(0,0);opacity:0}12%{opacity:1}80%{opacity:1}100%{transform:translate(-30%,85%);opacity:0}}
      @keyframes fallS{0%{transform:translate(0,0);opacity:0}12%{opacity:1}35%{transform:translate(40%,30%)}65%{transform:translate(-30%,58%)}85%{opacity:1}100%{transform:translate(20%,85%);opacity:0}}
      .p{display:block;margin:0 auto}
      .rain{width:1.8px;height:22%;border-radius:2px;background:linear-gradient(to bottom,rgba(180,220,255,0),rgba(210,235,255,.95));transform:rotate(10deg)}
      .heavy{width:2.2px;height:28%}
      .snow{width:85%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff 0 30%,rgba(255,255,255,.6) 50%,rgba(255,255,255,0) 70%)}
      .hail{width:65%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#aebfcf 70%);box-shadow:0 0 3px rgba(255,255,255,.6)}
      .st{position:absolute;width:2.2%;aspect-ratio:1;border-radius:50%;background:#fff;box-shadow:0 0 4px #fff;animation:tw 2.8s ease-in-out infinite}
      @keyframes tw{50%{opacity:.15;transform:scale(.6)}}
      .l{margin-top:-6%;background:rgba(10,16,32,.82);border:1px solid rgba(120,170,255,.45);border-radius:10px;
         color:#fff;font:600 12px var(--ha-font-family-body,Roboto,sans-serif);padding:1px 9px;white-space:nowrap;position:relative;z-index:2}
    </style>
    <div class="w"><div class="sc">${g}</div>${c.show_label ? `<div class="l">${label}</div>` : ""}</div>`;
  }
}

if (!customElements.get("animated-weather")) {
  customElements.define("animated-weather", AnimatedWeather);
}
