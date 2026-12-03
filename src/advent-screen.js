/*! Palm Court (c) 2026. All rights reserved. */
import{UI as n,$ as d}from"./ui.js";import{Bus as h}from"./events.js";import{Profile as u}from"./profile.js";import{ProgressUI as m}from"./progress-ui.js";import*as c from"./advent.js";const f=e=>String(e??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]),l=e=>Math.round(+e||0).toLocaleString("en-US"),p={"outfit:xmas-suit":"the Santa Suit","headwear:xmas-hat":"the Santa Hat","racket:xmas-candy":"the Candy Cane racket"},g=`
.ad-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin:0;padding:0;list-style:none}
.ad-door{appearance:none;display:grid;gap:2px;align-content:center;justify-items:center;aspect-ratio:1;border:1px solid var(--edge);background:rgba(242,245,238,.04);color:var(--chalk);font:inherit;cursor:pointer;padding:4px}
.ad-door b{font:900 22px/1 var(--display)}
.ad-door small{font:700 10.5px/1 var(--body);letter-spacing:.04em;text-transform:uppercase;color:var(--mist)}
.ad-door.gift b{color:#ffb21f}
.ad-door.open{border-color:var(--optic)}
.ad-door.open:hover{filter:brightness(1.18)}
.ad-door.done{border-color:rgba(214,240,74,.5);background:rgba(214,240,74,.08)}
.ad-door.done b{color:var(--optic)}
.ad-door.locked{opacity:.4;cursor:default}
.ad-door:focus-visible{outline:2px solid var(--optic);outline-offset:2px}
.ad-door:disabled{cursor:default}
.ad-open{margin:0;padding:10px 12px;font-size:13.5px;color:var(--mist);background:rgba(9,19,29,.78);border-left:4px solid #ffb21f}
.ad-open[hidden]{display:none}
.ad-open b{color:var(--chalk)}
@media (max-width:760px){.ad-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ad-door b{font-size:19px}}
`,y=`<main id="advent" class="screen center" hidden aria-labelledby="adTitle">
  <section class="slab wide rt-slab">
    <header><p class="eyebrow" id="adEye">Advent Calendar</p><h2 id="adTitle">24 doors, December only</h2><p class="rt-sub">Any past door opens whenever you like. A future one stays locked until its day. Three doors hide a Christmas cosmetic.</p></header>
    <div class="rt-scroll" id="adScroll" tabindex="-1">
      <p class="ad-open" id="adOpened" hidden></p>
      <ul class="ad-grid" id="adGrid" aria-label="The 24 doors"></ul>
      <p class="rt-hint" id="adProgress"></p>
      <p class="fine" id="adFine"></p>
    </div>
    <footer class="actions row rt-foot"><button type="button" class="btn ghost" id="adBack" data-back>Back <kbd>Esc</kbd></button></footer>
  </section></main>`;export const AdventScreen={built:!1,host:null,build(){if(this.built)return;this.built=!0;const e=document.createElement("style");e.id="adScrCss",e.textContent=g,document.head.append(e);const t=d("over")||d("hud"),a=document.createElement("div");a.innerHTML=y,t?t.before(a.firstElementChild):document.body.append(a.firstElementChild),d("adBack").onclick=()=>n.backTo(this.from),d("adGrid").addEventListener("click",r=>{const s=r.target.closest("button[data-door]");s&&!s.disabled&&this.openDoor(+s.dataset.door)}),u.on("change",()=>{n.screen==="advent"&&this.render()}),h.on("screen",({screen:r})=>{r==="advent"&&this.render()})},open(e){this.host=e,this.build(),n.screen!=="advent"&&(this.from=n.opener()),n.go("advent"),d("adOpened").hidden=!0,this.render(),(document.querySelector("#adGrid button[data-door]:not([disabled])")||d("adBack")).focus({preventScroll:!0})},render(){if(!u.loaded)return;if(!c.isAdventSeason()){n.backTo(this.from);return}const e=this.host.state(),t=c.doorsView(e),a=c.adventDay();d("adGrid").innerHTML=t.map(o=>{const b=o.status==="locked"?`Door ${o.door}, locked`:o.status==="done"?`Door ${o.door}, opened`:o.grant?`Door ${o.door}, open: a Christmas cosmetic`:`Door ${o.door}, open`;return`<li><button type="button" class="ad-door ${o.status}${o.grant?" gift":""}" data-door="${o.door}" ${o.status==="locked"?"disabled":""} aria-label="${f(b)}" title="${f(this.doorTitle(o,a))}"><b>${o.door}</b><small>${o.status==="locked"?"Locked":o.status==="done"?"Opened":o.grant?"Gift":o.door===a?"Today":""}</small></button></li>`}).join("");const r=t.filter(o=>o.status==="done").length,s=t.filter(o=>o.status!=="locked").length,i=c.santaProgress(o=>this.host.owns(o));d("adProgress").textContent=`${r} of 24 doors opened (${s} open so far this December). Christmas set: ${i.got} of ${i.need}${i.got===i.need?" — the Santa preset is ready in the Locker.":"."}`,d("adFine").textContent="A door for today or any earlier day this December can be opened whenever you like: there is no streak to lose. Fuzz and XP are paid every time a new December starts; a cosmetic you already own is simply not granted twice."},doorTitle(e,t){if(e.status==="locked")return e.door===t+1?"Opens tomorrow":`Opens in ${e.door-t} days`;const a=e.grant?`, ${p[e.grant]||"a Christmas cosmetic"}`:"";return e.status==="done"?`Already opened${a}`:`+${l(e.fuzz)} Fuzz, +${l(e.xp)} XP${a}`},openDoor(e){const t=this.host.openDoor(e);if(!t.ok){this.render();return}const a=t.grant?` Plus ${p[t.grant]||"a Christmas cosmetic"}!`:"";d("adOpened").hidden=!1,d("adOpened").innerHTML=`<b>Door ${t.door}:</b> +${l(t.fuzz)} Fuzz, +${l(t.xp)} XP.${a}`,t.grant&&m.toast("Advent Calendar",p[t.grant]||"Christmas cosmetic",`Door ${t.door} · unlocked in the Locker`,void 0,"good"),this.render();const r=document.querySelector(`#adGrid button[data-door="${e}"]`);r&&r.focus({preventScroll:!0})}};
