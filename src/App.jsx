import { useEffect, useRef, useState } from "react";
// Photos: put them in the public/photos/ folder, named 1.jpg, 2.jpg, 3.jpg and 4.jpg. You don't need to change any code
// ===== EDIT THESE =====
const HER = "Kukie🐱";
const ME = "Chetan😁";
// Put your photos in the public/photos folder with these names
const PHOTOS = ["/photos/1.jpeg", "/photos/2.jpeg", "/photos/3.jpeg", "/photos/4.jpeg"];
const WISHES = ["A smile to reach you every day", "Peace in every single day", "Every dream of yours coming true"];
const PROMISES = ["Listening to you, always", "Choosing you, every day", "Standing right next to you"];
// ======================

// seconds per scene (0 = waits for her to tap the button)
const DURATION = [0, 0, 16, 12, 6, PHOTOS.length * 4 + 1, 5, 0];

function Sky({ paused, party }) {
  const ref = useRef(null);
  const state = useRef({ paused, party });
  state.current = { paused, party };

  useEffect(() => {
    const c = ref.current, x = c.getContext("2d");
    const rand = (a, b) => a + Math.random() * (b - a);
    let w, h, id, t = 0, bits = [];
    const resize = () => {
      w = c.width = c.offsetWidth;
      h = c.height = c.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const stars = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: rand(0.4, 1.8), p: rand(0, 6) }));
    const draw = () => {
      id = requestAnimationFrame(draw);
      if (state.current.paused) return;
      t++;
      x.clearRect(0, 0, w, h);
      x.fillStyle = "#ffe6b0";
      stars.forEach((s) => {
        x.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t / 50 + s.p));
        x.beginPath();
        x.arc(s.x * w, s.y * h, s.r, 0, 7);
        x.fill();
      });
      if (state.current.party && t % 40 === 0) {
        const cx = rand(0.15, 0.85) * w, cy = rand(0.1, 0.7) * h;
        const color = ["#ffd479", "#ff8fb1", "#c9a2ff", "#fff3d6"][Math.floor(rand(0, 4))];
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2, v = rand(1, 3.2);
          bits.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
        }
      }
      bits = bits.filter((b) => b.life > 0);
      bits.forEach((b) => {
        b.x += b.vx; b.y += b.vy; b.vy += 0.025; b.vx *= 0.98; b.life -= 0.014;
        x.globalAlpha = Math.max(b.life, 0);
        x.fillStyle = b.color;
        x.fillRect(b.x, b.y, 2.5, 2.5);
      });
    };
    draw();
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="sky" />;
}

export default function App() {
  const [scene, setScene] = useState(0);
  const [time, setTime] = useState(0);
  const [paused, setPaused] = useState(false);
  const music = useRef(null);

  const go = (n) => { setScene(n); setTime(0); };

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setTime((v) => v + 0.1), 100);
    return () => clearInterval(id);
  }, [paused]);

  useEffect(() => {
    if (DURATION[scene] && time >= DURATION[scene]) go(scene + 1);
  }, [time, scene]);

  const start = () => { music.current?.play().catch(() => {}); go(1); };
  const toggle = () => {
    if (paused) music.current?.play().catch(() => {});
    else music.current?.pause();
    setPaused(!paused);
  };

  const taken = Math.floor(time / 4); // photos carried away by the lantern

  return (
    <div className="page">
      <style>{css}</style>
      <audio ref={music} src="/music.mp3" loop />
      <main className={"phone" + (paused ? " paused" : "")}>
        <Sky paused={paused} party={scene === 4 || scene === 7} />

        {(scene === 0 || scene === 1) &&
          [6, 18, 31, 47, 60, 72, 84, 93].map((left, i) => (
            <i key={left} className="lantern drift" style={{ left: left + "%", scale: String(0.4 + (i % 3) * 0.35), animationDelay: i * -1.7 + "s", animationDuration: 11 + (i % 4) * 3 + "s" }} />
          ))}

        <section key={scene} className="scene">
          {scene === 0 && (
            <>
              <p className="small">From {ME}</p>
              <h1>Happy<br />New Year,<em>{HER}</em></h1>
              <p>I wanted to be the first to wish you this year, because my 2027 starts with you.</p>
              <button className="cta" onClick={start}>See how I’m wishing you</button>
            </>
          )}

          {scene === 1 && time < 7 && (
            <div className="center">
              <h2 className="rise">I wrote you something</h2>
              <div className={"hero" + (time > 4.8 ? " fly" : "")}>♥<small>✦</small></div>
              <p className="line d2">Watch where it goes ✨</p>
            </div>
          )}

          {scene === 1 && time >= 7 && (
            <>
              <h2>A note for you</h2>
              <p className="line">{HER}, thank you for making 2026 so happy.</p>
              <p className="line d1">Getting you is my favourite thing in the world.</p>
              <p className="line d2">In 2027 I just want more of us: same love, and me right next to you.</p>
              <p className="line d2">I still think about the day we went to the MTDC Boat Club, talking and watching the sunset together. I felt so at peace with you.</p>
              <em className="sign line d3">— {ME}</em>
              <p className="gold line d3">I sent three more wishes up with it, just for you.</p>
              <button className="cta" onClick={() => go(2)}>Read my wishes</button>
            </>
          )}

          {scene === 2 && (
            <>
              <div className="wishes">
                {/* a wish shows 1s after its rocket goes up and leaves when the next one launches */}
                {WISHES.map((wish, i) =>
                  time >= 3 + i * 4 && (i === WISHES.length - 1 || time < 6 + i * 4) ? (
                    <div key={wish} className="card">♥<br />{wish}</div>
                  ) : null
                )}
              </div>
              <div className="rockets">
                {WISHES.map((wish, i) => (
                  <div key={wish} className={"rocket" + (time >= 2 + i * 4 ? " fly" : "")} />
                ))}
                <span className="bow">🎀</span>
              </div>
            </>
          )}

          {scene === 3 && (
            <div className="center">
              <h2 className="rise">What I promise you<em>in 2027</em></h2>
              {time < 3 ? (
                <div className="popper">
                  {Array.from({ length: 60 }, (_, i) => (
                    <b key={i} style={{
                      "--x": ((i * 47) % 260) - 130 + "px",
                      "--y": -60 - ((i * 83) % 270) + "px",
                      background: ["#ffd479", "#ff8fb1", "#c9a2ff", "#fff3d6"][i % 4],
                      animationDelay: 0.5 + (i % 8) * 0.05 + "s",
                    }} />
                  ))}
                  {[-100, 10, 100].map((x, i) => (
                    <span key={x} style={{ "--x": x + "px", "--y": -180 - (i % 2) * 70 + "px" }}>💌</span>
                  ))}
                </div>
              ) : (
                <div className="card" key={Math.floor((time - 3) / 3)}>
                  ♥<br />{PROMISES[Math.min(Math.floor((time - 3) / 3), 2)]}
                </div>
              )}
            </div>
          )}

          {scene === 4 && (
            <div className="center">
              <div className="glasses"><span>🥂</span></div>
              <h2>My first toast of 2027<em>is to you, {HER}.</em></h2>
              <p>And to every dream I have for us in 2027.</p>
            </div>
          )}

          {scene === 5 && (
            <>
              <p className="small">What I’m manifesting</p>
              <h2>More of these, <span className="script">in 2027</span></h2>
              <i className="lantern big">♥<u>♥</u></i>
              {taken < PHOTOS.length && time % 4 < 2.4 && (
                <figure className="zoom" key={taken}>
                  <img src={PHOTOS[PHOTOS.length - 1 - taken]} alt="Us, up close" />
                </figure>
              )}
              <div className="stack">
                {PHOTOS.slice(0, Math.max(PHOTOS.length - taken, 0)).map((src, i) => (
                  <figure key={src} className={i === PHOTOS.length - taken - 1 && time % 4 > 2.4 ? "away" : ""} style={{ rotate: (i % 2 ? 6 : -6) + i + "deg" }}>
                    <img src={src} alt={"Us " + (i + 1)} />
                  </figure>
                ))}
              </div>
            </>
          )}

          {scene === 6 && (
            <div className="center">
              <h2 className="gold">
                <span className="line">Every wish,</span>
                <span className="line d1">every promise,</span>
                <span className="line d2">every dream,</span>
              </h2>
            </div>
          )}

          {scene === 7 && (
            <div className="center">
              <p className="line">…and they all lead back to you.</p>
              <h1 className="line d1">You are my 2027.<em>You are my bestfriend.</em></h1>
              <p className="line d2">Walking into 2027 by your side is the best thing on my list.</p>
              <em className="sign line d3">— {ME}</em>
              <button className="cta line d3" onClick={() => go(0)}>Watch again</button>
            </div>
          )}
        </section>

        <button className="pause" onClick={toggle} aria-label={paused ? "Play" : "Pause"}>
          {paused ? "▶" : "❚❚"}
        </button>
      </main>
    </div>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@1&family=Plus+Jakarta+Sans:wght@500;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
.page{min-height:100dvh;display:grid;place-items:center;background:#08050f}
.phone{position:relative;overflow:hidden;width:min(100vw,430px);height:min(100dvh,900px);color:#fff4e0;
  font:500 16px/1.55 'Plus Jakarta Sans',sans-serif;
  background:radial-gradient(circle at 50% 70%,#6b3b85,transparent 55%),linear-gradient(#130c33,#2b1650 60%,#1c0f38)}
.sky{position:absolute;inset:0;width:100%;height:100%}
.scene{position:absolute;inset:0;padding:70px 28px 90px;display:flex;flex-direction:column;justify-content:center;gap:16px;animation:fade 1s both}
.center{text-align:center;display:flex;flex-direction:column;align-items:center;gap:20px}
h1{font-size:40px;line-height:1.1;font-weight:800}
h2{font-size:26px;line-height:1.3;font-weight:800}
em,.script{display:block;font:italic 400 1.35em/1.1 'Instrument Serif',serif;color:#ffd479}
.script{display:inline}
h1 em{font-size:1.4em}
.sign{font-size:30px;align-self:flex-end}
.center .sign{align-self:center}
.small{color:#ffd479;font-size:13px;font-weight:800}
.gold{color:#ffd479}
.cta{border:0;border-radius:40px;padding:15px 24px;margin-top:20px;font:800 15px 'Plus Jakarta Sans',sans-serif;color:#2b1650;cursor:pointer;
  background:linear-gradient(#ffe7ad,#f2ac4e);box-shadow:0 0 28px #f2ac4e80}
.pause{position:absolute;bottom:20px;left:calc(50% - 22px);width:44px;height:44px;border-radius:50%;border:1px solid #fff3;background:#fff1;color:#fff;cursor:pointer}
button:focus-visible{outline:3px solid #fff}
.line{display:block;animation:rise 1s both}
.d1{animation-delay:.9s}.d2{animation-delay:1.8s}.d3{animation-delay:2.7s}
.rise{animation:rise 1.2s .6s both}
.lantern{position:absolute;width:30px;height:42px;border-radius:8px 8px 3px 3px;background:linear-gradient(#f28a4b,#fff6c9);box-shadow:0 0 30px #ffb35c}
.drift{bottom:-60px;animation:drift 12s linear infinite}
.lantern.big{position:relative;align-self:center;width:100px;height:120px;font:normal 52px/100px serif;text-align:center;color:#f2645c;animation:bob 3s ease-in-out infinite alternate}
.stack{position:relative;height:210px;margin-top:30px}
.stack figure{position:absolute;left:calc(50% - 75px);width:150px;background:#fff8ee;padding:8px 8px 28px;box-shadow:0 10px 24px #0008}
.stack img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block;background:#8a6a9a}
.card{background:#fbf0d9;color:#4a2a63;padding:30px 20px;width:100%;font:italic 28px/1.4 'Instrument Serif',serif;box-shadow:0 16px 40px #0007;animation:flip .9s both}
.wishes{text-align:center;margin:auto 0}
.rockets{display:flex;justify-content:center;gap:8px;position:relative;align-items:flex-end;padding-bottom:90px}
.rocket{width:40px;height:110px;position:relative;border-radius:4px;background:repeating-linear-gradient(35deg,#7b3fa0 0 14px,#e8b75a 14px 22px);animation:fade 1s both}
.rocket.fly{animation:launch 1.4s cubic-bezier(.5,0,.9,.6) forwards}
.rocket:nth-child(1){rotate:-16deg;transform-origin:bottom}
.rocket:nth-child(3){rotate:16deg;transform-origin:bottom}
.rocket:before{content:'';position:absolute;bottom:100%;left:-4px;border:24px solid transparent;border-bottom:36px solid #c24d78;border-top:0}
.rocket:after{content:'';position:absolute;top:100%;left:18px;width:4px;height:90px;background:linear-gradient(#e8b75a,transparent)}
.glasses{font-size:110px;animation:bob 1.5s ease-in-out infinite alternate}
.paused *,.paused *:before,.paused *:after{animation-play-state:paused!important}
.hero{position:relative;width:180px;height:220px;margin:20px 0;border-radius:45% 45% 30% 30%/18% 18% 10% 10%;background:linear-gradient(#e98a48,#ffd58a 50%,#fffbe0);box-shadow:0 0 70px 15px #ffab4d99;font-size:80px;line-height:150px;color:#d9583b;animation:bob 2s ease-in-out infinite alternate}
.hero small{position:absolute;right:28px;top:20px;font-size:28px}
.hero:after{content:'';position:absolute;bottom:-12px;left:5%;width:90%;height:36px;border-radius:50%;background:radial-gradient(#fff,#ffb54a 70%);animation:flicker .3s infinite alternate}
.hero.fly{animation:flyaway 2.2s ease-in forwards}
.lantern.big u{position:absolute;top:135px;left:30px;font-size:56px;line-height:1;text-decoration:none;color:#fff0cf}
.lantern.big u:before{content:'';position:absolute;left:50%;bottom:85%;width:2px;height:28px;background:#e8b75a}
.lantern.big{margin-bottom:45px}
.zoom{position:absolute;z-index:3;left:12%;top:24%;width:76%;background:#fffaf0;padding:10px 10px 44px;box-shadow:0 0 0 100vmax #0a0520cc;rotate:-2deg;animation:pop 2.4s both}
.zoom img{width:100%;aspect-ratio:3/4;object-fit:cover;display:block}
.stack figure.away{animation:carry 1.6s ease-in forwards}
.popper{position:relative;width:46px;height:130px;margin-top:240px;border-radius:6px 6px 14px 14px;background:repeating-linear-gradient(-35deg,#7b3fa0 0 14px,#e8b75a 14px 28px);animation:shake .15s 4 alternate}
.popper b,.popper span{position:absolute;top:0;left:18px;opacity:0;animation:burst 2.4s ease-out forwards}
.popper b{width:7px;height:11px}
.popper span{font-size:30px;animation-delay:.6s}
.rocket:nth-child(2){background:linear-gradient(90deg,#8e2750,#d9567f,#8e2750);border-block:10px solid #e8b75a}
.bow{position:absolute;bottom:5px;left:calc(50% - 30px);width:60px;font-size:46px;text-align:center;filter:sepia(1) saturate(3)}
@keyframes flicker{to{opacity:.6;transform:scale(.92)}}
@keyframes flyaway{to{transform:translateY(-750px) scale(.3)}}
@keyframes pop{0%{opacity:0;transform:scale(.3) translateY(300px)}25%,85%{opacity:1;transform:none}100%{opacity:0;transform:scale(.4) translateY(300px)}}
@keyframes carry{to{transform:translateY(-420px) scale(.2);opacity:0}}
@keyframes shake{to{rotate:6deg}}
@keyframes burst{15%{opacity:1}to{opacity:0;transform:translate(var(--x),var(--y)) rotate(540deg)}}
@keyframes fade{from{opacity:0}}
@keyframes rise{from{opacity:0;transform:translateY(16px);filter:blur(6px)}}
@keyframes drift{to{transform:translate(30px,-1100px)}}
@keyframes bob{to{transform:translateY(-14px)}}
@keyframes flip{from{opacity:0;transform:rotateX(90deg)}}
@keyframes launch{85%{opacity:1}to{transform:translateY(-650px);opacity:0}}
@media (prefers-reduced-motion:reduce){.phone *{animation-duration:.01s!important}.drift{display:none}}
`;