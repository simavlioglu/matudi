/* PC görünümü: maç ekranı ve maç öncesi. Yalnız ?gorunum=pc ile yüklenir; oyunun kurallarına dokunmaz, var olan ekranı giydirir. */
(() => {
  const G = id => document.getElementById(id), svg = p => `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="square">' + p + '</svg>')}")`;
  const IK = { h: svg('<path d="M4 7l8 8-8 8M14 7l8 8-8 8"/><path d="M27 5v20"/>'), s: svg('<path d="M4 9h22M4 15h22M4 21h22M11 9v6M19 9v6M7 15v6M15 15v6M23 15v6"/>'), k: svg('<path d="M9 26V13l3-8 3 7 3-8 3 9 3 3-4 10z"/>'), d: svg('<path d="M4 10h20M19 5l5 5-5 5M26 21H6M11 16l-5 5 5 5"/>') };
  const st = document.createElement('style'); st.textContent = `
.mg.pc{position:fixed;inset:0;z-index:40;display:block;background:#17332b;font-family:Bahnschrift,'Segoe UI',sans-serif;font-stretch:condensed;font-variant-numeric:tabular-nums;color:#17231f;--kr:#f6f3ea;--mu:#17231f;--sr:#ffcf33;--yol:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)}
.mg.pc{text-align:left}.pc *{box-sizing:border-box}.pc button{font-family:inherit;font-stretch:inherit}
.pc .mgsahne{position:absolute;inset:0;height:auto;border-radius:0;background:#17332b}
.pc .mgsahne::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(120% 95% at 50% 45%,transparent 64%,rgba(8,28,24,.42))}
.mg.pc.gergin .mgsahne::after{border-radius:0;box-shadow:inset 0 0 90px 0 rgba(200,60,40,.42)}
.pc .mgalt,.pc .mgtkp,.pc .mgkam,.pc .selfi,.pc .mgpk small,.pc .mgcik{display:none!important}
.pc :is(.mgsk,.mgpd,.mgust,.takvs,.mgdeg,.mgson,.mgyazi,.pcisim,.pcrd,.pcipu,.mgbilgi,.mghiz,.takvsay,.mgkarar,.varoda){zoom:var(--u,1)}
/* skor */
.pc .mgsk{position:absolute;left:36px;top:30px;z-index:5;display:flex;align-items:stretch;gap:0;height:48px;padding:0;border-radius:0;background:none}
.pc .mgsk span{height:48px;padding:0 18px 0 0;gap:16px;font-size:25px;font-weight:600;background:var(--kr);color:var(--mu)}.pc .mgsk span::before{width:9px;height:100%;border-radius:0}.pc .mgsk .tb{padding:0 0 0 18px;clip-path:none}
.pc .mgsk b{background:var(--mu);color:var(--kr);font:700 32px/47px Bahnschrift;font-stretch:condensed;padding:0 16px;min-width:104px;text-align:center}.pc .mgsk b.vur{animation:pcvur 1.1s}
.pc .mgsk small,.pc.gergin .mgsk small{position:absolute;left:0;top:54px;min-height:0;font-size:20px;line-height:28px;font-weight:700;padding:0 12px;background:var(--sr);color:var(--mu);white-space:nowrap}
.pc .mgmom{position:absolute;left:96px;top:66px;width:200px;height:4px;margin:0;border-radius:0}.pc .mgmom.kor{box-shadow:none}
@keyframes pcvur{0%,60%{background:var(--sr);color:var(--mu)}}
/* gece tablosu */
.pc .mgpd{position:absolute;right:36px;top:30px;z-index:5;width:224px;display:grid;gap:3px;padding:0;min-height:0;overflow:visible}
.pc .mgpk{display:flex;align-items:center;gap:9px;height:30px;padding:0 12px 0 0;border-radius:0;background:linear-gradient(90deg,rgba(246,243,234,.78),var(--kr) 55%);box-shadow:none;font:600 18px/30px Bahnschrift;font-stretch:condensed;color:var(--mu)}
.pc .mgpk::before{content:'';width:6px;height:100%;background:var(--r);flex:none}.pc .mgpk em,.pc .mgpk.lider em{font-size:15px;opacity:.7;color:inherit;width:14px;text-align:center}.pc .mgpk span{flex:1}.pc .mgpk b{font:700 20px Bahnschrift;font-stretch:condensed}
.pc .mgpk.ben{height:36px;font-size:21px;background:var(--kr)}.pc .mgpk.ben b{font-size:25px}.pc .mgpk i{position:static;order:3;border-radius:0;font-size:15px;padding:0 6px;line-height:20px}.pc .mgpk b{order:4;min-width:34px;text-align:right}
.pc .mgust{position:absolute;right:36px;top:var(--tb,190px);z-index:5;width:224px;display:block}.pc .mgsek{display:grid;gap:2px;overflow:visible}.pc .mgsek strong{font:600 17px/26px Bahnschrift;font-stretch:condensed;color:#fff;margin:0;padding:0 10px;background:rgba(23,35,31,.62)}
.pc .sek{min-height:26px;height:26px;border-radius:0;padding:0 10px;font-size:16px;line-height:26px;font-weight:500;text-align:left;background:rgba(23,35,31,.62);color:#fff;cursor:pointer;overflow:hidden;text-overflow:ellipsis}.pc .sek.on{background:rgba(23,35,31,.86);color:#fff;box-shadow:inset 4px 0 0 var(--sr)}.pc button.sek:hover{background:var(--mu)}
/* topu oynayan */
.pcisim{position:absolute;left:36px;bottom:36px;z-index:5;display:flex;align-items:flex-end;pointer-events:none;transition:opacity .25s}.pcisim>b{width:74px;height:82px;background:var(--r);color:var(--y);font-size:56px;font-weight:700;line-height:84px;text-align:center}
.pcisim div{height:68px;padding:5px 38px 0 18px;min-width:262px;background:var(--kr);clip-path:polygon(0 0,100% 0,calc(100% - 20px) 100%,0 100%)}.pcisim strong{display:block;font-size:34px;line-height:36px;font-weight:700;white-space:nowrap}.pcisim small{display:flex;gap:14px;font-size:18px;font-weight:500;white-space:nowrap}.pcisim em{font-style:normal;font-weight:700}
.pcisim q{quotes:none;display:flex;align-items:center;gap:6px}.pcisim q::before{content:'';width:11px;height:11px;transform:rotate(45deg);background:#e6a800}.pcisim q.gm::before{background:#9fb0b8}
.pcisim u{position:absolute;left:74px;bottom:0;height:4px;background:#2f9e6c;width:calc((100% - 94px)*var(--e,1))}.pcisim u.az{background:#d2502e}.pcisim.yeni>*{animation:pcgir .32s cubic-bezier(.2,.8,.3,1)}@keyframes pcgir{from{transform:translateX(-22px);opacity:0}}
.pc .mgson{left:36px;right:auto;bottom:126px;transform:none;border-radius:0;max-width:440px;padding:0 16px 0 12px;border-left:6px solid var(--r,#fff);background:rgba(23,35,31,.8);font-size:19px;font-weight:500;line-height:32px;z-index:5}
/* radar */
.pcrd{position:absolute;left:50%;bottom:22px;z-index:4;width:270px;height:150px;margin-left:-135px;perspective:520px;pointer-events:none;transition:opacity .25s}.pcrd canvas{width:100%;height:100%;transform:rotateX(50deg)}
/* komutlar */
.pc .takvs{right:36px;bottom:36px;z-index:6;gap:0;background:var(--kr);transition:opacity .25s,transform .25s}
.pc .tkv{position:relative;min-width:0;height:62px;border-radius:0;padding:0 20px 0 50px;display:grid;grid-template-columns:32px auto;gap:0 10px;align-content:center;background:none;color:var(--mu);box-shadow:none}.pc .tkv+.tkv{border-left:1px solid #cfcab9}
.pc .tkv::before,.pc .degk::before,.pc .zarsec button::before{content:'Q';position:absolute;left:13px;top:50%;width:28px;height:28px;margin-top:-15px;border:2px solid currentColor;border-bottom-width:4px;border-radius:5px;font-size:17px;font-weight:700;line-height:23px;text-align:center}.pc .tkv.s::before{content:'E'}.pc .tkv.k::before{content:'F'}
.pc .tkv i{width:30px;height:30px;font-size:0;background:currentColor;-webkit-mask:${IK.h} center/contain no-repeat}.pc .tkv.s i{-webkit-mask-image:${IK.s}}.pc .tkv.k i{-webkit-mask-image:${IK.k}}.pc .tkv b{font-size:19px;line-height:20px;font-weight:600}.pc .tkv small{font-size:14.5px;line-height:16px;opacity:.8;font-weight:400}
.pc .tkv:hover:not(:disabled),.pc .degk:hover{background:var(--sr)}.pc .tkv:active:not(:disabled){transform:translateY(2px)}.pc .tkv:disabled{filter:none;opacity:.5}.pc .tkv.acik:disabled{opacity:1;background:var(--sr);box-shadow:none}.pc .tkv.k{background:var(--mu);color:var(--kr)}.pc .tkv.k:hover:not(:disabled){color:var(--mu)}
.pc .mgdeg{left:auto;top:auto;right:36px;bottom:106px;z-index:6;width:auto;display:flex;flex-direction:column-reverse;align-items:flex-end;gap:6px;transition:opacity .25s}
.pc .degk{position:relative;border-radius:0;height:44px;padding:0 18px 0 52px;display:flex;align-items:center;gap:10px;background:var(--kr);color:var(--mu);box-shadow:none}.pc .degk::before{content:'R'}.pc .degk b{font-size:18px;font-weight:600}.pc .degk small{font-size:15px}.pc .degk.uyar{background:#d2502e;color:#fff}.pc .degk.uyar:hover{background:#b8411f}
.pc .degl{width:430px;gap:0;padding:0;border-radius:0;background:var(--kr);color:var(--mu);box-shadow:none;counter-reset:s}.pc .degl p{margin:0;padding:9px 14px;background:var(--mu);color:var(--kr);font-size:17px;font-weight:600}
.pc .degl button{counter-increment:s;border-radius:0;height:46px;padding:0 14px 0 10px;background:none;color:inherit;border-top:1px solid #d8d3c3}.pc .degl button::before{content:counter(s);width:24px;height:26px;border:2px solid;border-bottom-width:4px;border-radius:5px;text-align:center;font-weight:700;font-size:15px;line-height:21px;flex:none}.pc .degl button:hover{background:var(--sr)}.pc .degl span b{font-size:17px;line-height:19px;font-weight:600}.pc .degl span small{font-size:14px;line-height:15px;display:block}.pc .degl strong{font-size:24px}.pc .degl .iyi strong{color:#1d7d50}.pc .degl .kotu strong{color:#b8411f}
.pcipu{position:absolute;left:0;right:0;bottom:6px;z-index:5;display:flex;justify-content:center;gap:20px;font-size:14.5px;line-height:18px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.8);transition:opacity .25s}.pcipu button{border:0;background:none;color:inherit;font-size:inherit;padding:0;cursor:pointer;text-shadow:inherit}.pcipu button:hover{color:var(--sr)}.pcipu b{font-weight:700}
.pc .mghiz{display:none}
.pc.pcyk :is(.takvs,.mgdeg,.pcrd,.pcipu,.mgust){opacity:0;pointer-events:none}.pc .mgust{transition:opacity .25s}
.pc .takvsay{left:308px;top:86px;zoom:var(--u,1);border-radius:0;height:26px;padding:0 10px;font-size:16px;font-weight:600;background:var(--kr);color:var(--mu);box-shadow:inset 5px 0 0 var(--r);padding-left:14px}.pc .takvsay.t1{left:410px;right:auto}.pc .takvsay i{width:18px;height:18px;font-size:0;background:currentColor;-webkit-mask:${IK.h} center/contain no-repeat}.pc .takvsay.s i{-webkit-mask-image:${IK.s}}
/* yazılar */
.pc .mgyazi{z-index:7;align-items:flex-start}.pc .mgyazi div{margin-top:104px;border-radius:0;padding:9px 40px 9px 26px;text-align:left;background:var(--kr);color:var(--mu);clip-path:polygon(0 0,100% 0,calc(100% - 18px) 100%,0 100%);box-shadow:inset 9px 0 0 var(--mu);animation:pcac .38s cubic-bezier(.2,.8,.25,1) backwards}@keyframes pcac{from{clip-path:polygon(0 0,0 0,0 100%,0 100%)}}
.pc .mgyazi b,.pc .mgyazi .kisa b{font:700 32px/34px Bahnschrift;font-stretch:condensed}.pc .mgyazi small,.pc .mgyazi small+small{display:block;font-size:19px;line-height:23px;font-weight:500;opacity:1}
.pc .mgyazi .kisa b{font-size:27px;line-height:29px}.pc .mgyazi .bant,.pc .mgyazi .bant.s,.pc .mgyazi .bant.k,.pc .mgyazi .bant.sr{background:var(--kr);color:var(--mu);margin-top:104px;padding:9px 40px 9px 26px}.pc .mgyazi .bant{box-shadow:inset 9px 0 0 #d2502e}.pc .mgyazi .bant.s{box-shadow:inset 9px 0 0 #2b63a8}.pc .mgyazi .bant.k{box-shadow:inset 9px 0 0 #6b3fa0}.pc .mgyazi .bant.sr{box-shadow:inset 9px 0 0 var(--sr)}.pc .mgyazi .bant b{font-size:32px}.pc .mgyazi .var{box-shadow:inset 9px 0 0 #c9302c}
.pc .mgyazi .imza{background:var(--sr);padding:10px 54px 12px 30px;align-self:flex-end;margin:0 0 36px}.pc .mgyazi .imza b{font-size:58px;line-height:58px}.pc .mgyazi .imza small{font-size:22px}
.pc .mgyazi .kurt{align-self:flex-start;background:var(--mu);color:var(--kr);box-shadow:inset 9px 0 0 var(--sr)}.pc .mgyazi .kurt b{font-size:46px;line-height:46px}
.pc .mgyazi .gol{align-self:flex-end;margin:0 0 36px;padding:12px 74px 14px 34px;background:var(--kr);box-shadow:inset 14px 0 0 var(--gr)}.pc .mgyazi .gol b{font-size:78px;line-height:74px}.pc .mgyazi .gol small{font-size:25px;line-height:29px}.pc .mgyazi .gol.iko{box-shadow:inset 14px 0 0 var(--sr)}.pc .mgyazi .gol.ufak{align-self:flex-start;margin:104px 0 0}.pc .mgyazi .gol.ufak b{font-size:34px;line-height:36px}.pc .mgyazi .gol.ufak small{font-size:19px}
.pc .mgyazi .tur.bit{margin-top:96px;padding:18px 70px 20px 34px}.pc .mgyazi .tur.bit b{font-size:52px;line-height:54px}.pc .mgyazi .tur.bit small+small{font-size:19px;opacity:1}
/* oyuncu adları: yalnız topu alan tabelalı */
.pc .mgad b{background:none;border:0;padding:0;font:600 14px/16px Bahnschrift;font-stretch:condensed;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 2px rgba(0,0,0,.8)}.pc .mgad b em{display:none}.pc .mgad .kon{display:none}.pc .mgad.yorgun .kon,.pc .mgad.topta .kon{display:block;margin:0;height:4px;border-radius:0;width:44px}.pc .mgad .kon i{border-radius:0}.pc .mgad .kon::before{display:none}
.pc .mgad::after{content:'';width:0;height:0;border:5px solid transparent;border-top:6px solid var(--t);border-bottom:0;margin-top:1px}.pc .mgad.sade{opacity:.75}.pc .mgad.sade b{display:none}
.pc .mgad.topta b{border-radius:0;font-size:19px;line-height:24px;padding:1px 10px;background:var(--t);color:var(--y);box-shadow:none;text-shadow:none}
.pc .mgfx{border-radius:0;box-shadow:none;border:0;font:700 19px/24px Bahnschrift;font-stretch:condensed;padding:2px 12px;background:var(--kr);color:var(--mu)}.pc .mgfx.altin{background:var(--sr);color:var(--mu);font-size:26px;line-height:32px;border:0}.pc .mgfx.gumus{background:#dbe3e6;color:var(--mu)}.pc .mgfx.kacti{background:var(--mu);color:var(--kr);border:0}.pc .mgfx.fuze{background:#d2502e;color:#fff}
/* geçiş, tekrar, VAR */
.pc .mgkes{background:var(--mu)}.pc .mgkes b{font:700 64px Bahnschrift;font-stretch:condensed;color:var(--sr)}.pc .mgtkr{right:auto;left:36px;bottom:36px;border-radius:0;background:var(--kr);color:var(--mu);animation:none;font-size:22px;padding:6px 16px;letter-spacing:0;box-shadow:inset 7px 0 0 #c9302c;padding-left:20px}
.pc .varoda{top:30px;border-radius:0;border:0;background:var(--mu);box-shadow:none;color:var(--kr)}.pc .varoda strong{font-size:20px;letter-spacing:0}.pc .varoda small{font-size:16px;font-weight:500}
/* maç bilgisi (Tab) */
.pc .mgbilgi{position:absolute;left:36px;top:124px;z-index:8;width:380px;max-height:62vh;overflow:auto;display:none;gap:8px;padding:14px 18px;background:rgba(23,35,31,.93);color:var(--kr);font-size:18px}.pc.pcbl .mgbilgi,.pc.pcsr .mgbilgi{display:grid}.pc.pcsr:not(.pcbl) .mgbilgi>:not(.mgpen){display:none}.pc.pcsr:not(.pcbl) .mgbilgi{width:auto;background:var(--kr);color:var(--mu);padding:10px 16px}
.pc .mgol{font-size:18px;font-weight:500}.pc .mgpen p{font-size:20px;font-weight:600}.pc .mgpen i{border-radius:0;transform:rotate(45deg);width:14px;height:14px;margin:0 4px;background:#c9c4b4}.pc .mgpen i.v{background:#1d8f5a}.pc .mgpen i.k{background:#d2502e}
/* karar */
.pc.pcsr .pcrd{display:none}.pc:not(.pcyk) .mgyazi .imza{align-self:flex-start;margin:104px 0 0}
.pc:has(.mgkarar:not([hidden])) :is(.pcisim,.mgson){opacity:0}
.pc .mgkarar{z-index:8;padding:60px 12px 34px;background:linear-gradient(transparent,rgba(10,28,23,.72) 60%)}.pc .krb{font:700 34px/38px Bahnschrift;font-stretch:condensed}.pc .krs{height:6px;border-radius:0;width:460px}.pc .krs i{background:var(--sr)}
.pc .krk{width:460px;border-radius:0;gap:3px}.pc .krk button{min-height:64px;border-radius:0;border:0;background:rgba(246,243,234,.2);font-size:22px;font-weight:700}.pc .krk button::before{border:0;width:auto;height:auto;border-radius:0;opacity:1;content:attr(data-t)}.pc .krk button:not(:disabled):hover{background:var(--sr);color:var(--mu)}
.pc .krkor{gap:6px}.pc .krkor button{position:relative;border-radius:0;min-width:176px;padding:10px 18px 11px 52px;text-align:left;background:var(--kr);color:var(--mu)}.pc .krkor button::before{content:attr(data-t);position:absolute;left:13px;top:50%;margin-top:-15px;width:27px;height:28px;border:2px solid;border-bottom-width:4px;border-radius:5px;font-weight:700;line-height:23px;text-align:center}.pc .krkor button:hover,.pc .krkor .sec4{background:var(--sr)}.pc .krkor b{font-size:21px;line-height:22px;font-weight:600}.pc .krkor small{font-size:15px;opacity:1}
/* zar */
.pc .zargos{background:rgba(10,28,23,.6);gap:0}.mg.pc:has(.zargos) :is(.mgsk,.mgpd,.mgust,.pcisim,.pcrd,.pcipu,.mgson,.mgadlar){visibility:hidden}.pc .zark{border-radius:0;height:330px;align-content:center;background:var(--kr);color:var(--mu);width:300px;padding:26px 20px;box-shadow:inset 0 10px 0 var(--r)}.pc .zark+.zark{margin-left:4px}.pc .zark b{font-size:34px;font-weight:700}.pc .zark i{font-size:170px}.pc .zark i.iyi{color:#1d7d50}.pc .zark i.kotu{color:#b8411f}.pc .zark span{font-size:22px;font-weight:600}
/* maç öncesi */
.mg.pc.pcoo>:is(.mgsk,.mgpd,.mgust),.pc.pcoo :is(.mgyazi,.mgadlar,.pcisim,.pcrd,.pcipu,.mgson,.takvs,.mgdeg){display:none!important}
.pc.pcoo .mgbas{position:absolute;inset:0;z-index:9;background:none;padding:0;display:block;overflow:hidden}.pc.pcoo .mgbas>:not(.pcon):not(.pcalt):not(.sahaSec){display:none}
.pcon{position:absolute!important;inset:0;max-width:none!important;zoom:var(--u,1);text-align:left!important;color:#fff;pointer-events:none}
.pcon .kl{position:absolute;top:0;bottom:0;left:0;width:420px;padding:36px 0 0 40px;background:linear-gradient(90deg,rgba(14,54,43,.96),rgba(14,54,43,.86) 78%,transparent)}.pcon .kl.sg{left:auto;right:0;padding:36px 40px 0 0;text-align:right;background:linear-gradient(270deg,rgba(14,54,43,.96),rgba(14,54,43,.86) 78%,transparent)}
.pcon .cz{width:88px;height:8px;background:var(--r);margin-bottom:12px}.pcon .sg .cz{margin-left:auto}.pcon h2{font:700 58px/56px Bahnschrift;font-stretch:condensed;margin:0;white-space:nowrap;color:#fff;text-align:inherit}.pcon h5{font:500 20px/25px Bahnschrift;font-stretch:condensed;margin:3px 0 14px;color:#fff}
.pcon ul{margin:0;padding:0;width:300px}.pcon .sg ul{margin-left:auto}.pcon li{list-style:none;display:flex;gap:13px;align-items:baseline;font-size:23px;line-height:35px;font-weight:500;border-bottom:1px solid rgba(255,255,255,.17);animation:pcsat .4s backwards}@keyframes pcsat{from{opacity:0;transform:translateY(8px)}}.pcon .sg li{flex-direction:row-reverse}.pcon li i{font-style:normal;font-size:16px;opacity:.75;width:26px}.pcon li span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pcon li em{font-style:normal;font-size:18px;color:#9bf0b4}.pcon li em.ek{color:#ffb79f}.pcon li.yl{font-size:28px;font-weight:700;line-height:43px}.pcon li.yl b{color:var(--sr)}
.pcon .nt{margin-top:12px;font-size:16.5px;line-height:21px;width:300px}.pcon .sg .nt{margin-left:auto}.pcon .nt b{font-weight:600;color:#9bf0b4}.pcon .nt.ek b{color:#ffb79f}
.pcon .tp{position:absolute;left:400px;right:400px;top:0;padding:34px 0 60px;text-align:center;background:linear-gradient(rgba(14,54,43,.8),rgba(14,54,43,.5) 55%,transparent)}.pcon .tp b{display:block;font-size:38px;line-height:40px}.pcon .tp span{display:block;font-size:19px;line-height:24px;font-weight:500}.pcon .tp span+span{color:var(--sr);font-weight:600}
.pcon .or{position:absolute;left:40px;right:40px;bottom:30px;display:flex;align-items:center;gap:20px;font-size:44px;font-weight:700;line-height:1}.pcon .or div{flex:1;display:flex;height:12px;gap:4px}.pcon .or div i{background:var(--r);transition:flex-grow .6s}.pcon .or small{position:absolute;left:0;right:0;top:-4px;text-align:center;font-size:17px;font-weight:500;background:none;color:#fff;padding:0}
.pcalt{position:absolute!important;left:0;right:0;bottom:104px;max-width:none!important;zoom:var(--u,1);display:flex;flex-direction:column;align-items:center;gap:8px;z-index:2}.pcalt>small{background:rgba(23,35,31,.8);border-radius:0;font-size:17px;font-weight:500;padding:4px 14px}
.pc .zarsec{gap:10px}.pc .pcalt button{position:relative;min-height:0;min-width:0;height:68px;border:0;border-radius:0;box-shadow:none;background:var(--kr);color:var(--mu);clip-path:var(--yol);padding:0 40px 0 26px;font-size:27px;line-height:28px;font-weight:700;text-align:left;display:grid;justify-items:start;align-content:center;gap:0;cursor:pointer;transition:background .12s,transform .12s}
.pc .pcalt .mgbasb{background:var(--sr);padding-left:96px}.pc .pcalt .mgbasb::before{content:'Enter';position:absolute;left:18px;top:50%;margin-top:-15px;width:62px;height:28px;border:2px solid;border-bottom-width:4px;border-radius:5px;font-size:17px;line-height:23px;text-align:center}.pc .pcalt .zarb{padding-left:62px}.pc .pcalt .zarb::before{content:'Z';left:18px}
.pc .mgbas .pcalt button small{background:none;border-radius:0;font-size:16.5px;line-height:18px;font-weight:500;padding:0;opacity:1;color:inherit}.pc .pcalt button:hover:not(:disabled){transform:translateY(-3px);background:#fff}.pc .pcalt .mgbasb:hover:not(:disabled){background:#ffdd6b}.pc .pcalt button:disabled{opacity:.6}
.pc .pcalt .tahmin{padding-left:14px;background:rgba(23,35,31,.7);display:flex;gap:6px;align-items:center;color:#fff;font-size:20px;font-weight:600}.pc .pcalt .tahmin button{height:46px;font-size:20px;padding:0 28px 0 18px}
.pc.pcoo .sahaSec{position:absolute;left:0;right:0;top:128px;max-width:none;zoom:var(--u,1);z-index:2;display:flex;justify-content:center;gap:4px;background:none}.pc.pcoo .sahaSec button{border:0;border-radius:0;height:34px;padding:0 16px;font-size:18px;font-weight:600;background:rgba(23,35,31,.75);color:#fff}.pc.pcoo .sahaSec button[aria-pressed=true]{background:var(--sr);color:var(--mu)}
@media(prefers-reduced-motion:reduce){.pc *{animation-duration:.01ms!important}}`; document.head.append(st);

  const olcek = () => document.documentElement.style.setProperty('--u', Math.min(1.5, Math.max(.62, Math.min(innerWidth / 1440, innerHeight / 860))).toFixed(3)); addEventListener('resize', olcek); olcek();
  const koyu = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 150 ? '#17231f' : '#fff'; };
  const EM = /[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu, sade = t => t.replace(EM, ''), OL = { '🟨': ', sarı kart', '🟥': ', kırmızı kart' };
  const temiz = n => { if (n.nodeType === 3) { const o = n.parentNode && n.parentNode.tagName === 'LI' && OL[Object.keys(OL).find(k => n.data.startsWith(k))] || '', t = sade(n.data) + o; if (t !== n.data) n.data = t; } else if (n.nodeType === 1 && n.tagName !== 'CANVAS' && !n.classList.contains('mgpk')) n.childNodes.forEach(temiz); };

  /* ---------- kamera: C ile yakın, orta, uzak ---------- */
  const KM = [{ ad: 'Yakın', y: 5.9, dz: 17, zk: .78, xk: .9, yan: 4, fov: 32 }, { ad: 'Orta', y: 10.1, dz: 23, zk: .65, xk: .9, yan: 2.1, fov: 32 }, { ad: 'Uzak', y: 13, dz: 27, zk: .42, xk: .84, yan: 0, fov: 31 }, {ad:'Saha',y:3.45,dz:13,zk:.9,xk:.97,yan:4.6,fov:37}];
  let kn = 1; try { const q = localStorage.getItem('bv_pc_kam'); if (q != null && KM[+q]) kn = +q; } catch (e) {}
  let hz_ = 0; const kis = (v, a, b) => Math.max(a, Math.min(b, v));
  let ileriX = 0, ileriZ = 0, yakinlas=0;
  function pcKam(hed, bak, t, v, sut, dt, oran, kes) {
    const k=KM[kn], d=Math.tanh(t.x/14), hiz=Math.hypot(v.x,v.z), saha=kn===3;
    const acil=kis((Math.abs(t.z)-9)/15,0,1);
    const ceza=kis((Math.abs(t.x)-18)/14,0,1);
    const dar=kis(1.69-oran,0,.68);
    const yuksek=kis((t.y-1)/5,0,1);
    const g=kis(kis((hiz-7)/14,0,1)*.7+yuksek*.65,0,1);
    const pay=kes?1:1-Math.exp(-dt*(sut?10:6.4));
    ileriX+=(Math.tanh(v.x/14)*(sut?4.2:3.8)-ileriX)*pay;
    ileriZ+=(Math.tanh(v.z/15)*3.15-ileriZ)*pay;
    hz_+=(g-hz_)*(kes?1:1-Math.exp(-dt*(g>hz_?4.3:1.95)));
    // Dar alanda mücadeleye yaklaş, hızlı çıkışta ve ortada kale ile pas yolunu birlikte aç.
    const sokul=ceza*(1-g)*(1-acil)*(sut?0:1);
    yakinlas+=(sokul-yakinlas)*(kes?1:1-Math.exp(-dt*2.3));
    const yuk=(kn===1?1.28:kn===2?2:.22)+hz_*(saha?2.1:2.9)+dar*4+acil*1.36;
    hed.set(t.x*k.xk+ileriX*.51-d*k.yan,k.y+yuk-yakinlas*(saha?.53:1.07),
      t.z*k.zk+k.dz+hz_*3+dar*5+acil*2-yakinlas*1.22);
    const kaleye=kis((Math.abs(t.x)-21)/10,0,1)*(sut?1:.6)*(1-acil*.6);
    const sonCizgi=MOTOR.BX;
    bak.set(kis(t.x*.981+ileriX+d*(saha?.73:1.08)+d*kaleye*1.7,-sonCizgi,sonCizgi),
      (saha?.96:.5)+kis(t.y*(saha?.51:.36),0,2.5),
      t.z*(saha?.956:.89+acil*.076)-.48+ileriZ-Math.tanh(t.z/8)*kaleye*1.6);
    return [k.fov+hz_*4.6+dar*7+(kn===1?1:0)-yakinlas*1.5,sut?5.25:(saha?4.55:3.12)+hz_*1.4];
  }

  /* ---------- sahne: alçak güneş, insan gibi seyirci ---------- */
  function insanGeo(T, kol) {
    const L = [], ekle = (g, r) => { g = g.toNonIndexed(); L.push([g, r]); }, yer = (g, x, y, z, rz, rx) => { if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); g.translate(x, y, z); return g; };
    const gv = new T.CylinderGeometry(.27, .2, .6, 8); gv.scale(1, 1, .62); ekle(yer(gv, 0, .12, 0), 1); const om = new T.SphereGeometry(.27, 8, 5); om.scale(1, .42, .62); ekle(yer(om, 0, .42, 0), 1); [-1, 1].forEach(s => { const b = new T.CylinderGeometry(.1, .09, .5, 6); ekle(yer(b, s * .12, -.28, .12, 0, -.5), .2);
      const a = new T.CylinderGeometry(.075, .06, .52, 6); if (kol === 2 || (kol === 1 && s > 0)) ekle(yer(a, s * .37, .66, .03, -s * .35), .92); else if (kol === 3) ekle(yer(a, s * .2, .2, .24, s * .5, -1.2), .92); else ekle(yer(a, s * .33, .16, .04, s * .22), .92); });
    let n = 0; L.forEach(q => { n += q[0].attributes.position.count; }); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0; L.forEach(([g, r]) => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.fill(r, o * 3, (o + g.attributes.position.count) * 3); o += g.attributes.position.count; g.dispose(); });
    const G_ = new T.BufferGeometry(); G_.setAttribute('position', new T.BufferAttribute(P, 3)); G_.setAttribute('normal', new T.BufferAttribute(N, 3)); G_.setAttribute('color', new T.BufferAttribute(C, 3)); return G_;
  }
  function kafaGeo(T) { const g = new T.SphereGeometry(.17, 9, 8), p = g.attributes.position, c = new Float32Array(p.count * 3); g.scale(.92, 1.12, 1); for (let i = 0; i < p.count; i++) { const s = p.getY(i) > .05 || p.getZ(i) < -.05 ? .16 : 1; c[i * 3] = s; c[i * 3 + 1] = s * .92; c[i * 3 + 2] = s * .86; } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.translate(0, -.12, 0); return g; }
  const TEN = ['#8a5a3c', '#c89268', '#5e3b28', '#d7a981', '#a06e4c', '#e0b893'], GYS = ['#2d3a44', '#54606a', '#8d9294', '#3f4a3d', '#6b5647', '#22303c', '#a8a294'];
  function sahneKur(q) {
    const T = THREE, { R, sc, ST } = q; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .96; const Mx = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), S1 = new T.Vector3(), c = new T.Color(), kf = kafaGeo(T);
    ST.halk.forEach((h, n) => { h.a.geometry = insanGeo(T, [0, 1, 3, 0][n]); h.b.geometry = kf; [h.a, h.b].forEach(m => { m.material.vertexColors = true; m.material.color.set('#fff'); m.material.needsUpdate = true; }); h.L.forEach((y, i) => { const v = (i * 37 + n * 11) % 100 / 100; E.set(0, (y[1] ? -Math.sign(y[1]) * Math.PI / 2 : 0) + (v - .5) * .5, 0); Q.setFromEuler(E); const b = .92 + v * .2; S1.set(b, b, b); Mx.compose(new T.Vector3(y[0].x, y[0].y + .5, y[0].z), Q, S1); h.a.setMatrixAt(i, Mx); Mx.compose(new T.Vector3(y[0].x, y[0].y + 1.2 * b, y[0].z), Q, S1); h.b.setMatrixAt(i, Mx); h.b.setColorAt(i, c.set(TEN[(i * 7 + n) % 6]).convertSRGBToLinear()); }); h.a.instanceMatrix.needsUpdate = h.b.instanceMatrix.needsUpdate = h.b.instanceColor.needsUpdate = true; });
  }
  window.tgYerelStad=q=>{
    sahneKur(q);halkRenk(q);isik(q,'gece');
    q.pc(null,()=>{q.gun.position.copy(q.gun.target.position).add(konum.fromArray(q.pcGun));});
    const konum=new THREE.Vector3();
  };
  function halkRenk(q) { const c = new THREE.Color(), g = new THREE.Color(); q.ST.halk.forEach((h, n) => { for (let i = 0; i < h.L.length; i++) { h.a.getColorAt(i, c); g.set(GYS[(i * 5 + n) % 7]).convertSRGBToLinear(); c.lerp(g, (i * 13 + n * 3) % 10 < 4 ? .87 : .13).multiplyScalar(.84); h.a.setColorAt(i, c); } h.a.instanceColor.needsUpdate = true; }); }
  function isik(q, hv) {
    const h = q.sc.children.find(o => o.isHemisphereLight), acik = hv !== 'gece' && hv !== 'sis' && hv !== 'yagmur' && hv !== 'kar', gc = hv === 'gece'; q.pcGun = gc ? [-14, 30, 20] : acik ? [-27, 26, 17] : [-16, 31, 18];
    // Beyaz formayı patlatmadan yüzleri ve çim üzerindeki gölgeleri ayır.
    q.R.toneMappingExposure=gc?1.025:acik?.995:.97;
    h.intensity=gc?.53:acik?.66:.86;
    h.color.set(gc?'#b9ccff':'#e3efff');h.groundColor.set('#666556');
    q.gun.color.set(gc?'#fffaf2':acik?'#ffe3c2':'#fff4e1');
    q.gun.intensity=gc?1.42:acik?1.49:1.02;
    if(acik)q.sc.fog=new THREE.Fog('#cbddf0',63,175);
    if(gc)q.sc.fog=new THREE.Fog('#0b1a38',42,127);
    const c=q.ST.zemin;
    if(c&&hv!=='kar')c.color.set(gc?'#b4c9ac':acik?'#bdc5b3':'#bfcaba');
    const s=q.gun.shadow.camera;s.left=-44;s.right=44;s.updateProjectionMatrix();
  }

  /* ---------- her karede: ışık yönü, oynayan tabelası, küçük saha ---------- */
  let son = 0, gos = -1, sabit = null;
  function kare(dt, yakin) {
    if (!mv || !mv.pc) return; const q = mv.sahne._, k = mv.kok; q.gun.position.x = q.gun.target.position.x + q.pcGun[0]; q.gun.position.y = q.pcGun[1]; q.gun.position.z = q.gun.target.position.z + q.pcGun[2]; const n = performance.now(); if (n - son < 60) return; son = n; if (mv.once) return; k.classList.toggle('pcyk', yakin);
    const s = S(), m = s && s.macs && s.macs[mv.sec]; if (!m || !m.mk) return; let i = q.sahip; if (sabit && n < sabit.son) i = sabit.i; if (i >= 0) isim(m, i, q);
    if (!yakin) radarCiz(q);
  }
  function isim(m, i, q) {
    const f = q.F[i], K = mv.pc.isim; if (!f) return; const e = q.kon ? q.kon[i] : 100, u = K.querySelector('u'); if (u) { u.style.setProperty('--e', e / 100); u.classList.toggle('az', e <= 42); } const iz = i + '|' + f.o.p[0] + (sabit && performance.now() < sabit.son ? sabit.t : ''); if (iz === K.dataset.iz) return; K.dataset.iz = iz; gos = i;
    const p = f.o.p, t = i > 6 ? 1 : 0, r = takimRenk(t ? m.b : m.a), z = window.tarzlar ? tarzlar(p)[0] : null; K.style.setProperty('--r', r); K.style.setProperty('--y', koyu(r)); K.textContent = ''; const D = el('div'), a = el('small'); a.append(el('em', '', p[6]), el('span', '', sabit && performance.now() < sabit.son ? sabit.t : window.kartRolu?.(p) || MAD[p[3]])); (window.tarzlar ? tarzlar(p) : []).filter(t => t.altin || t.seviye === 'iyi').slice(0, 3).forEach(t => { const q = el('q', t.altin ? '' : 'gm', t.ad), sv = window.tarzSimge && tarzSimge(t.k); if (sv) { sv.style.cssText = 'display:inline-block;width:15px;vertical-align:-3px;margin-right:4px'; q.prepend(sv); } a.append(q); });; D.append(el('strong', '', kitle(p[0])), a); const b = el('u'); b.style.setProperty('--e', e / 100); K.append(el('b', '', f.o.no), D, b); K.classList.remove('yeni'); void K.offsetWidth; K.classList.add('yeni');
  }
  function radarCiz(q) {
    const c = mv.pc.rd.getContext('2d'), B = MOTOR.BX, Z = MOTOR.BZ, X = x => 270 + x * 250 / B, Y = z => 150 + z * 135 / Z, s = S(), m = s.macs[mv.sec], r = [takimRenk(m.a), takimRenk(m.b)], t = q.top; c.clearRect(0, 0, 540, 300); c.fillStyle = 'rgba(4,21,31,.78)'; c.fillRect(20, 15, 500, 270); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.strokeRect(20, 15, 500, 270); c.beginPath(); c.moveTo(270, 15); c.lineTo(270, 285); c.stroke(); c.beginPath(); c.arc(270, 150, 38, 0, 7); c.stroke(); c.strokeRect(20, 75, 72, 150); c.strokeRect(448, 75, 72, 150);
    q.F.forEach((f, i) => { if (f.gizli || f.sak) return; c.beginPath(); c.arc(X(f.pos.x), Y(f.pos.z), i === q.sahip ? 16 : 10, 0, 7); c.fillStyle = r[i > 6 ? 1 : 0]; c.fill(); c.lineWidth = i === q.sahip ? 4 : 2; c.strokeStyle = '#fff'; c.stroke(); }); c.beginPath(); c.arc(X(t.x),Y(t.z),10,0,7);c.fillStyle='#ffe063';c.fill();c.strokeStyle='#05191d';c.lineWidth=4;c.stroke();
    if(q.sahip<0){
      c.beginPath();c.arc(X(t.x),Y(t.z),17+Math.min(6,t.y),0,7);c.strokeStyle='#ffffe2';c.lineWidth=3;c.stroke();
    }
  }

  /* ---------- kurulum ---------- */
  function sadeYayin(){
    if(!mv?.pc)return;
    const acik=mv.kok.classList.toggle('sadeYayin');
    const b=mv.pc.sade;b.textContent=acik?'bilgileri aç':'sade yayın';
    b.parentElement.setAttribute('aria-pressed',String(acik));
  }
  function kur() {
    const k = mv.kok, sh = mv.q('.mgsahne'); if (!mv.sahne) return; k.classList.add('pc'); const isim = el('div', 'pcisim'), rw = el('div', 'pcrd'), rd = document.createElement('canvas'), ip = el('div', 'pcipu'); rd.width = 540; rd.height = 300; rw.append(rd); sh.append(isim, rw, ip); mv.pc = { isim, rd, ip }; gos = -1; sabit = null;
    const kb = (t, ad, f) => { const b = el('button'); b.type = 'button'; b.append(el('b', '', t + ' '), el('span', '', ad)); b.onclick = f; ip.append(b); return b.lastChild; }; mv.pc.kam = kb('C', '', kamDegis); mv.pc.hiz = kb('V', '', () => mv.q('.mghiz').click()); kb('Tab', 'maç bilgisi', () => k.classList.toggle('pcbl')); mv.pc.sade=kb('H','sade yayın',sadeYayin); kb('Esc', 'çık', () => mv.q('.mgcik').click()); kamYaz();
    const q = mv.sahne._; q.pcGun = [-34, 19, 15]; sahneKur(q); mv.sahne.kamera('yayin'); q.pc(pcKam, kare);
    new MutationObserver(L => L.forEach(x => { if (x.type === 'characterData') temiz(x.target); else x.addedNodes.forEach(temiz); })).observe(k, { childList: true, subtree: true, characterData: true }); temiz(k);
  }
  const kamYaz = () => { if (mv && mv.pc) mv.pc.kam.textContent = 'kamera: ' + KM[kn].ad.toLowerCase(); };
  function kamDegis() { kn = (kn + 1) % KM.length; try { localStorage.setItem('bv_pc_kam', kn); } catch (e) {} kamYaz(); }

  /* ---------- maç öncesi: takımlar sahada karşılıklı dizilir ---------- */
  const YR = [[1.05, 3.6], [2.05, 2.3], [1.05, .9], [2.85, .9], [1.9, -.5], [3.5, -.7], [1, -1.6]];
  function once(s) {
    const D = mv.q('.mgbas'), m = s.macs[mv.sec], a = s.ft === 'bas' && !!m.on && !m.mini; if (a !== !!mv.once) { mv.once = a; mv.kok.classList.toggle('pcoo', a); if (!a) { mv.sahne.galeri(null); mv.sahne.kamera('yayin'); mv.oIz = ''; } }
    if (!a) return; const iz = D.dataset.iz + '|' + (mv.mkiz || ''); if (mv.oIz === iz && D.querySelector('.pcon')) return; const yeni = mv.oMac !== s.sira + '|' + mv.sec; mv.oMac = s.sira + '|' + mv.sec; mv.oIz = iz; D.querySelectorAll('.pcon,.pcalt').forEach(x => x.remove()); const ids = [m.a, m.b], on = m.on, T_ = ids.map(id => s.oy.find(o => o.id === id) || {});
    const A = el('div', 'pcalt'); [...D.children].forEach(x => { if (x.matches('.zarsec,.mgbasb,small,.tahmin')) A.append(x); }); const K = el('div', 'pcon');
    on.forEach((q, t) => { const L = q.L.map(x => [P(x[0]), x[2], x[2] - x[1]]), en = [...L].sort((x, y) => y[1] - x[1])[0], c = el('div', 'kl' + (t ? ' sg' : '')), u = el('ul'); c.style.setProperty('--r', takimRenk(ids[t])); c.append(el('div', 'cz'), el('h2', '', oyAd(ids[t])), el('h5', '', (PLAN_KISA[T_[t].tk] || 'Dengeli') + ' oynar, kadro gücü ' + q.ort)); L.forEach((x, i) => { const r = el('li', x === en ? 'yl' : ''); if (yeni) r.style.animationDelay = .15 + i * .05 + 's'; else r.style.animation = 'none'; const d = Math.round(x[2]); r.append(el('i', '', x[0][3]), el('span', '', kitle(x[0][0]))); if (d) r.append(el('em', d < 0 ? 'ek' : '', (d > 0 ? '+' : '') + d)); r.append(el('b', '', Math.round(x[1]))); u.append(r); }); c.append(u);
      if (T_[t].hoca) c.append(el('div', 'nt', 'Hoca: ' + sade(T_[t].hoca.ad))); q.N.slice(0, 4).forEach(n => { const d = el('div', 'nt' + (n[0] ? '' : ' ek')); d.append(el('b', '', sade(n[1]) + ':'), document.createTextNode(' ' + sade(n[2]))); c.append(d); }); K.append(c); });
    /* topçu listesi yerine menüdeki kartlar */
    if (window.sahaKart) K.querySelectorAll('.kl').forEach((c, t) => { const g = el('div', 'gk'); on[t].L.forEach((x, i) => { const p = P(x[0]), h = el('span', 'gk1'); h.title = p[0]; if (yeni) h.style.animationDelay = .15 + i * .08 + 's'; else h.style.animation = 'none'; h.append(window.sahaKart(p, { r: x[2], m: p[3] })); if (x[2] !== x[1]) h.append(el('b', x[2] > x[1] ? 'art' : 'eks', (x[2] > x[1] ? '+' : '') + (x[2] - x[1]))); g.append(h); }); c.querySelector('ul').replaceWith(g); });
    const tp = el('div', 'tp'), ol = MAC_OLAY[m.olayNo]; tp.append(el('b', '', m.ad || s.turAd), el('span', '', sade(HAVA[m.hava].ad) + ', hakem ' + HAKEMLER[m.hakem].ad)); if (ol) tp.append(el('span', '', sade(ol.ad) + ': ' + ol.ne)); K.append(tp);
    const o = el('div', 'or'), b = el('div'); on.forEach((q, t) => { const i = el('i'); i.style.setProperty('--r', takimRenk(ids[t])); i.style.flexGrow = q.y; b.append(i); }); window.macOzetKur && K.append(macOzetKur(on, ids.map(id => oyAd(id)), ids.map(takimRenk))); o.append(el('span', '', '%' + on[0].y), b, el('span', '', '%' + on[1].y), el('small', '', 'Kazanma ihtimali')); K.append(o); D.append(K, A);
    const sr = t => [...[1, 2, 3, 4, 5, 6].sort((x, y) => on[t].L[y][2] - on[t].L[x][2]), 0], Z = [sr(0), sr(1)]; let w = 0;
    if (yeni || !mv.gal) { mv.gal = 1; mv.sahne.galeri((F, kp, kb, dt) => { w += dt; Z.forEach((L, t) => L.forEach((sl, n) => { const f = F[t * 7 + sl], y = YR[n]; if (!f) return; f.pos.set((t ? 1 : -1) * y[0], 0, y[1]); f.hiz.set(0, 0, 0); f.yon = (t ? -1 : 1) * .16; f.gizli = 0; f.sak = 0; })); const g = Math.exp(-w * 1.5); kp.set(Math.sin(w * .22) * .7, 1.2 + g * 1.6, 13.4 + g * 5); kb.set(0, 1.42 + g * .3, 0); }); }
  }

  /* maç öncesi: menüyle aynı tarz (kartlar, eğik renkli başlık, parlayan düğmeler) */
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.pc .pcon .kl,.mg.pc .pcon .kl.sg{top:0;bottom:96px;width:min(420px,31vw);padding:22px 16px 0;display:flex;flex-direction:column;gap:8px;text-align:center;overflow:hidden;background:linear-gradient(160deg,color-mix(in srgb,var(--r) 55%,#0a1334),#101a44 45%,#06222ae6);box-shadow:0 0 44px color-mix(in srgb,var(--r) 45%,transparent)}
.mg.pc .pcon .kl{border-right:4px solid var(--r);clip-path:polygon(0 0,100% 0,93% 100%,0 100%);padding-right:40px}.mg.pc .pcon .kl.sg{border-right:0;border-left:4px solid var(--r);clip-path:polygon(0 0,100% 0,100% 100%,7% 100%);padding:22px 16px 0 40px}
.mg.pc .pcon .cz{display:none}.mg.pc .pcon h2{font:italic 800 46px/1.05 var(--m-fb);text-transform:uppercase;text-align:center;overflow:hidden;text-overflow:ellipsis;text-shadow:0 4px 0 #0008}
.mg.pc .pcon h5{align-self:center;margin:0;padding:5px 18px;border-radius:8px;transform:skew(-10deg);background:var(--r);color:#0a1020;font:800 17px var(--m-fb)}
.pcon .gk{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:4px}.pcon .gk1{position:relative;width:calc(33% - 6px);aspect-ratio:.72;animation:gkgel .5s cubic-bezier(.2,1.5,.4,1) backwards}.pcon .gk1 .fk{display:block;position:relative;width:100%;height:100%;container-type:size;filter:drop-shadow(0 6px 5px #000a)}
.pcon .gk1>b{position:absolute;right:-4px;top:-4px;padding:1px 7px;border-radius:99px;border:2px solid #fff;font:800 14px var(--m-fb);color:#06231d;background:#3dffc8}.pcon .gk1>b.eks{background:#ff8a6a}
.mg.pc .pcon .nt{width:auto;margin:0;padding:6px 10px;border-radius:10px;background:#0006;border-left:4px solid #3dffc8;text-align:left;font-size:14px;line-height:18px}.mg.pc .pcon .nt.ek{border-color:#ff8a6a}
.mg.pc .pcon .tp{left:min(420px,31vw);right:min(420px,31vw);padding:20px 8px 40px;background:linear-gradient(#08102aee,#08102a99 60%,transparent)}
.mg.pc .pcon .tp b{font:italic 800 58px/1.05 var(--m-fb);text-transform:uppercase;background:linear-gradient(100deg,#f2b62e,#fff7cc 45%,#f2b62e 75%) 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 0 #0009);animation:gkpar 3s linear infinite}
.mg.pc .pcon .tp span{display:table;margin:6px auto 0;padding:4px 16px;border-radius:99px;background:#ffffff1f;font-weight:800;font-size:16px}.mg.pc .pcon .tp span:last-child{background:linear-gradient(90deg,#7b4dff,#2f8cff)}
.mg.pc .pcon .or{left:24px;right:24px;bottom:18px;padding:10px 20px;border-radius:99px;background:#08102aee;box-shadow:inset 0 0 0 2px #ffffff30,0 10px 24px #000a;font:800 40px var(--m-fb)}.mg.pc .pcon .or div{height:20px;border-radius:99px;overflow:hidden}.mg.pc .pcon .or small{font-weight:900}
.mg.pc .pcalt{bottom:112px}.mg.pc .pcalt .zarsec{gap:18px}
.mg.pc .pcalt .zarsec button,.mg.pc .pcalt .mgbasb{height:84px;border-radius:6px 26px 6px 26px;font:italic 800 28px var(--m-fb);text-transform:uppercase;color:#2b1700;background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c);box-shadow:0 14px 28px #000a,inset 0 0 0 3px #ffffff66;animation:gknabiz 1.8s ease-in-out infinite}
.mg.pc .pcalt .zarsec button.zarb{color:#fff;background:linear-gradient(135deg,#9b6bff,#4b2aa8);animation:none}
.mg.pc .pcalt .zarsec button:hover:not(:disabled),.mg.pc .pcalt .mgbasb:hover:not(:disabled){filter:brightness(1.14);transform:translateY(-4px) scale(1.03);background:linear-gradient(125deg,#ffe58a,#f7b32b 55%,#e0701c)}.mg.pc .pcalt .zarsec button.zarb:hover:not(:disabled){background:linear-gradient(135deg,#b48bff,#5d37c8)}
.pcon .gk1{width:min(calc(50% - 8px),13.2vh)}.pcon .fk-r small{background:none;padding:0;border-radius:0;font-size:9.5cqw;line-height:1.2}
.mg.pc.pcoo .mgbas>.sahaSec{display:flex;position:absolute;inset:auto;top:auto;left:50%;translate:-50% 0;bottom:212px;width:max-content;height:auto;transform:none;margin:0;z-index:3;gap:6px;padding:6px;border-radius:99px;background:#08102aee}
.mg.pc .pcon .nt{font-size:13px}
@keyframes gkgel{from{opacity:0;translate:0 40px;rotate:-8deg}}@keyframes gkpar{to{background-position:-220% 0}}@keyframes gknabiz{50%{box-shadow:0 0 40px #ffce4f,inset 0 0 0 3px #fff}}` }));

  /* maç içi paneller: menüyle aynı renkli tarz */
  setTimeout(() => document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.pc .takvs{right:24px;bottom:28px;width:max-content;display:flex;gap:14px;background:none;box-shadow:none;align-items:flex-end}
.mg.pc .takvs .tkv{position:relative;overflow:hidden;width:212px;height:158px;min-height:0;display:grid;grid-template-columns:auto;grid-template-rows:46px auto auto auto;justify-items:center;align-content:center;gap:4px;padding:8px 10px;border:0;border-radius:8px 30px 8px 30px;color:#fff;text-align:center;box-shadow:0 14px 28px #000b,inset 0 0 0 3px #ffffff55;transition:transform .15s,filter .15s}
.mg.pc .takvs .tkv.h{background:linear-gradient(135deg,#ffb02e,#ff5a1f 55%,#c3123a)}.mg.pc .takvs .tkv.s{background:linear-gradient(135deg,#3fd0ff,#2f6bff 55%,#4b2aa8)}
.mg.pc .takvs .tkv>i{width:46px;height:46px;font-style:normal;filter:drop-shadow(0 3px 0 #0006)}.mg.pc .takvs .tkv>i svg{width:100%;height:100%}
.mg.pc .takvs .tkv>b{font:italic 800 23px/1 var(--m-fb);text-shadow:0 3px 0 #0007;white-space:nowrap}.mg.pc .takvs .cip{display:flex;gap:4px}.mg.pc .takvs .cip em{font-style:normal;font-weight:900;font-size:10.5px;padding:2px 6px;border-radius:99px;background:#0007;white-space:nowrap}.mg.pc .takvs .cip .art{color:#7dffb0}.mg.pc .takvs .cip .eks{color:#ffc2b0}
.mg.pc .takvs .hak{font-weight:900;font-size:12px}
.mg.pc .takvs .tkv::before{left:10px;top:10px;margin:0;background:#fff;color:#111;border-color:#0004;z-index:2}
.mg.pc .takvs .tkv.hazir{animation:tknabiz 1.4s ease-in-out infinite}.mg.pc .takvs .tkv::after{content:'';position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(105deg,transparent,#ffffff66,transparent);transform:skew(-18deg);pointer-events:none}.mg.pc .takvs .tkv.hazir::after{animation:tkpar 2.4s ease-in-out infinite}
.mg.pc .takvs .tkv:hover:not(:disabled){transform:translateY(-8px) scale(1.06);filter:brightness(1.12)}
.mg.pc .takvs .tkv:disabled{opacity:.55;filter:saturate(.4)}.mg.pc .takvs .tkv.acik:disabled{opacity:1;filter:none;animation:tkates .5s ease-in-out infinite alternate}.mg.pc .takvs .tkv.bas{animation:tkbas .5s ease-out}
.mg.pc .takvs .tkv.k{width:150px;background:linear-gradient(135deg,#ffe58a,#d8930f);color:#2b1700}.mg.pc .takvs .tkv.k>i{font-size:34px}
.mg.pc .mgdeg{right:24px;bottom:200px}.mg.pc .degk{height:52px;border-radius:6px 20px 6px 20px;background:linear-gradient(120deg,#9b6bff,#4b2aa8);color:#fff;box-shadow:0 8px 18px #000a,inset 0 0 0 2px #ffffff55}.mg.pc .degk b{font:800 20px var(--m-fb)}.mg.pc .degk:hover{background:linear-gradient(120deg,#b48bff,#5d37c8)}.mg.pc .degk.uyar{background:linear-gradient(120deg,#ff7a45,#c3123a);animation:tknabiz 1s ease-in-out infinite}
.mg.pc .pcisim{left:24px;bottom:28px;border:0;border-radius:8px 30px 8px 30px;background:linear-gradient(115deg,color-mix(in srgb,var(--r) 55%,#101a44),#101a44 70%);box-shadow:0 0 0 3px var(--r),0 14px 28px #000b;max-width:36vw}
.mg.pc .pcisim>b{min-width:92px;font:italic 800 54px/1 var(--m-fb);text-shadow:0 3px 0 #0006}.mg.pc .pcisim strong{font:italic 800 32px/36px var(--m-fb);text-transform:uppercase;max-width:24vw}.mg.pc .pcisim small{max-width:26vw;flex-wrap:wrap;white-space:normal}.mg.pc .pcisim small em{color:#ffd43f;font:800 28px var(--m-fb)}.mg.pc .pcisim u{height:7px;background:linear-gradient(90deg,#3dffc8,#ffd43f)}
.mg.pc .mgson{left:24px;bottom:150px;border:0;border-radius:99px;background:linear-gradient(90deg,var(--r,#7b4dff),#101a44 80%);box-shadow:0 6px 16px #0009,inset 0 0 0 2px #ffffff44;font:800 18px/36px var(--m-fb);padding:0 20px}
.mg.pc .pcrd canvas{filter:drop-shadow(0 0 3px #45f5d0) drop-shadow(0 0 12px #45f5d088)}
.mg.pc .pcrd{width:230px;margin-left:-135px}
@media(max-width:1350px){.mg.pc .takvs .tkv{width:172px}.mg.pc .takvs .tkv>b{font-size:18px}.mg.pc .takvs .cip{flex-direction:column;gap:2px;align-items:center}.mg.pc .takvs .tkv{height:176px}.mg.pc .mgdeg{bottom:218px}.mg.pc .pcrd{display:none}}
.mg.pc .pcalt .zarsec{align-items:stretch}.mg.pc .pcalt .zarsec button{height:auto;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;padding:12px 30px 12px 56px;min-width:330px}
.mg.pc .zarsec .zrisk{font:800 14px var(--m-fb);font-style:normal;padding:4px 12px;border-radius:99px;background:repeating-linear-gradient(45deg,#ffd43f 0 12px,#ffb300 12px 24px);color:#2a1500;text-shadow:none;box-shadow:0 0 0 2px #2a1500}.mg.pc .zarsec .zrisk.guven{background:#e9fff6;color:#0b5c41;box-shadow:none}
.mg.pc .zarsec .zyuz{display:flex;gap:4px;text-transform:none;font-style:normal}.mg.pc .zarsec .zyuz>span{display:flex;flex-direction:column;align-items:center;width:52px;padding:3px 0;border-radius:8px;background:#b9223c}.mg.pc .zarsec .zyuz>span.iyi{background:#0f8a5c}.mg.pc .zarsec .zyuz i{font-style:normal;font-size:22px;line-height:24px}.mg.pc .zarsec .zyuz u{text-decoration:none;font:800 9.5px Nunito,sans-serif;white-space:nowrap}
.mg.pc .pcalt .zarsec button.zarb{box-shadow:0 14px 28px #000a,inset 0 0 0 4px #ffb300}
.mg.pc.pcoo .mgbas>.sahaSec{bottom:272px}
.mg.pc .mgkarar .krk button::before{position:absolute;left:8px;top:8px;display:grid;place-items:center;width:30px;height:28px;margin:0;border:2px solid #0004;border-bottom-width:4px;border-radius:7px;background:#fff;color:#111;font:800 17px var(--m-fb)}
.mg.pc .takvs .ekart{display:flex;flex-direction:column;gap:8px;align-self:flex-end}
.mg.pc .takvs .mkart{display:grid;grid-template-columns:34px auto;column-gap:8px;align-items:center;width:178px;height:48px;padding:4px 10px;border:0;border-radius:6px 18px 6px 18px;text-align:left;color:#fff;cursor:pointer;background:linear-gradient(120deg,#12c796,#07634b);box-shadow:0 6px 14px #000a,inset 0 0 0 2px #ffffff55;transition:transform .15s}
.mg.pc .takvs .mk-e{background:linear-gradient(120deg,#ffd43f,#c98100);color:#2b1700}.mg.pc .takvs .mk-i{background:linear-gradient(120deg,#ff5478,#8d1734)}
.mg.pc .takvs .mkart i{grid-row:1/3;font-style:normal;font-size:26px;text-align:center}.mg.pc .takvs .mkart b{font:800 15px/1.1 var(--m-fb)}.mg.pc .takvs .mkart small{font-weight:900;font-size:10.5px;opacity:.92;white-space:nowrap}
.mg.pc .takvs .mkart:hover:not(:disabled){transform:translateX(-6px) scale(1.04)}.mg.pc .takvs .mkart:disabled{filter:saturate(.25) brightness(.7);cursor:default}.mg.pc .takvs .mkart.bas{animation:tkbas .5s ease-out}
.mg.pc .mgdeg{right:24px}
@media(max-width:1350px){.mg.pc .takvs .tkv{width:146px}.mg.pc .takvs .tkv>b{font-size:15px!important}.mg.pc .takvs .mkart{width:160px}}
@keyframes tknabiz{50%{box-shadow:0 0 34px #ffffffaa,inset 0 0 0 4px #fff}}@keyframes tkpar{60%,100%{left:140%}}@keyframes tkates{to{box-shadow:0 0 44px 8px #ffce4f,inset 0 0 0 4px #fff}}@keyframes tkbas{0%{transform:scale(.88)}60%{transform:scale(1.12);box-shadow:0 0 0 22px #fff0,0 0 60px #fff}}` })), 0);

  /* ---------- oyunun çizim adımlarına bağlan ---------- */
  const sar = (ad, f) => { const e = window[ad]; window[ad] = function () { const r = e.apply(this, arguments); try { f.apply(this, arguments); } catch (x) { console.error('pc ' + ad, x); } return r; }; };
  sar('macCiz', s => {
    if (!mv || mv.mini || !mv.kok.isConnected) return; if (!mv.pc) { kur(); if (!mv.pc) return; if (s.macs[mv.sec]) { halkRenk(mv.sahne._); isik(mv.sahne._, s.macs[mv.sec].hava); } } once(s); const m = s.macs[mv.sec]; mv.kok.classList.toggle('pcsr', !!m.pen); mv.pc.hiz.textContent = 'hız ' + (s.hiz || 1) + 'x'; mv.kok.style.setProperty('--tb', Math.min(26 + 45 + mv.q('.mgpd').childElementCount * 34, 26 + innerHeight * .24 / (parseFloat(getComputedStyle(mv.kok).getPropertyValue('--u')) || 1) + 10) + 'px');
    const h = mv.pc.ip.children[1], g = mv.q('.mghiz').hidden; h.style.display = g ? 'none' : '';
  });
  sar('degisCiz', s => { if (mv && mv.pc && window.pcDegis) pcDegis.ciz(s); });
  sar('kadroDiz', m => { if (!mv || !mv.pc) return; halkRenk(mv.sahne._); isik(mv.sahne._, m.hava); mv.pc.isim.dataset.iz = ''; });
  sar('macUst', () => { if (!mv || !mv.pc) return; const b = mv.q('.mgsk b'); if (mv.pc.sk !== b.textContent) { if (mv.pc.sk && b.textContent !== '0 - 0') { b.classList.remove('vur'); void b.offsetWidth; b.classList.add('vur'); } mv.pc.sk = b.textContent; } });
  sar('macOlay', e => { if (!mv || !mv.pc) return; if (e.tip === 'gol' && e.i >= 0) sabit = { i: e.i, son: performance.now() + 6000, t: e.iptal ? 'VAR inceliyor' : e.kk === 2 ? 'Kendi kalesine' : 'Gol, ' + e.dk + '. dakika' }; else if (e.im && e.i >= 0) sabit = { i: e.i, son: performance.now() + 2600, t: MAD[(mv.sahne._.F[e.i] || { o: { p: [] } }).o.p[3]] || '' }; });
  sar('macKarar', () => { if (!mv || !mv.pc) return; const D = mv.q('.mgkarar'); D.querySelectorAll('.krk button').forEach((b, i) => { b.dataset.t = 'QWEASD'[i]; }); D.querySelectorAll('.krkor button').forEach((b, i) => { b.dataset.t = i + 1; }); });

  /* ---------- tuşlar ---------- */
  document.addEventListener('keydown', e => {
    if (!mv || !mv.pc || !mv.kok.isConnected || e.ctrlKey || e.altKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName)) return; const k = mv.kok, t = e.code, bas = b => { if (b && !b.disabled) { e.preventDefault(); b.click(); } return !!b; }, D = mv.q('.mgkarar'), n = /^(Digit|Numpad)([1-9])$/.exec(t);
    if (e.repeat && t !== 'Tab') return; if (document.activeElement && document.activeElement !== document.body && k.contains(document.activeElement) && /^(Space|Enter)$/.test(t)) document.activeElement.blur();
    if (mv.once) { if (t === 'Enter' || t === 'NumpadEnter') bas(k.querySelector('.mgbasb')); else if (t === 'KeyZ') bas(k.querySelector('.zarb')); else if (t === 'Escape') bas(mv.q('.mgcik')); return; }
    if (!D.hidden) { const i = 'KeyQ KeyW KeyE KeyA KeyS KeyD'.split(' ').indexOf(t), b = D.querySelectorAll('.krk button'), c = D.querySelectorAll('.krkor button'); if (b.length && i >= 0) { bas(b[i]); return; } if (c.length && n) { bas(c[n[2] - 1]); return; } }
    if (window.pcDegis && pcDegis.acik) { e.preventDefault(); if (n) pcDegis.sec(n[2] - 1); else if (t === 'ArrowRight' || t === 'ArrowLeft') pcDegis.ok(t === 'ArrowRight' ? 1 : -1); else if (t === 'Enter' || t === 'Space') pcDegis.tamam(); else if (t === 'Escape' || t === 'KeyR') pcDegis.birak(); return; }
    if (D.hidden && (t === 'KeyT' || t === 'Escape' && k.querySelector('.komutlar:not([hidden])'))) {
      bas(k.querySelector('.komutac')); return;
    }
    if(t==='KeyH'&&D.hidden){e.preventDefault();sadeYayin();return;}
    if (t === 'KeyC') kamDegis(); else if (t === 'KeyV') { if (!mv.q('.mghiz').hidden) bas(mv.q('.mghiz')); } else if (t === 'KeyQ') bas(k.querySelector('.tkv.h')); else if (t === 'KeyE') bas(k.querySelector('.tkv.s')); else if (t === 'KeyF') bas(k.querySelector('.tkv.k')); else if (t === 'KeyR') bas(k.querySelector('.degk'));
    else if (t === 'Tab') { e.preventDefault(); if (!e.repeat) k.classList.toggle('pcbl'); } else if (t === 'ArrowRight' || t === 'ArrowLeft') { const L = [...k.querySelectorAll('button.sek')], i = L.findIndex(b => b.classList.contains('on')); if (L.length > 1) bas(L[(i + (t === 'ArrowRight' ? 1 : L.length - 1)) % L.length]); }
    else if (t === 'Escape') { if (k.querySelector('.degl')) bas(k.querySelector('.degk')); else if (k.classList.contains('pcbl')) k.classList.remove('pcbl'); else bas(mv.q('.mgcik')); }
  });
})();

/* büyük skor tablosu (süre sonda, kare) ve taçlı puan tablosu */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.pc .mgsk{top:26px;height:74px;border-radius:14px;overflow:hidden;background:#10251f;box-shadow:0 0 0 3px #f2c04e,0 10px 26px rgba(0,0,0,.55)}
.mg.pc .mgsk span{height:74px;font-size:34px;font-weight:700;color:#fff;background:linear-gradient(#1f4a3d,#10251f);padding:0 24px 0 0;gap:18px;text-shadow:0 2px 3px #0009}
.mg.pc .mgsk .tb{padding:0 0 0 24px}
.mg.pc .mgsk span::before{width:14px}
.mg.pc .mgsk b{font:700 52px/74px Bahnschrift;font-stretch:condensed;min-width:160px;background:linear-gradient(#fffdf4,#e8e0c8);color:#10251f;box-shadow:inset 0 -5px 0 #f2c04e}
.mg.pc .mgsk small,.mg.pc.gergin .mgsk small{position:static;order:9;display:grid;place-content:center;width:86px;height:74px;padding:0;font:800 34px/1 Bahnschrift;font-stretch:condensed;background:linear-gradient(#ffd966,#eda91f);color:#2c1d00}
.mg.pc.gergin .mgsk small{background:linear-gradient(#ff8a6a,#d8412a);color:#fff}
.mg.pc .mgmom{left:36px;top:110px;width:320px;height:7px;border-radius:9px;overflow:hidden}
.mg.pc .mgpd{width:330px;top:26px;gap:6px;padding:8px;border-radius:18px;background:rgba(12,30,25,.82);box-shadow:0 0 0 2px #f2c04e88,0 10px 26px rgba(0,0,0,.5)}
.mg.pc .mgpd::before{content:'🏆 PUAN DURUMU';font:800 15px/22px Bahnschrift;letter-spacing:2px;text-align:center;color:#ffd966}
.mg.pc .mgpk,.mg.pc .mgpk.ben{height:52px;gap:11px;border-radius:12px;overflow:hidden;font:700 24px/52px Bahnschrift;font-stretch:condensed;color:#fff;background:linear-gradient(90deg,#ffffff1f,#ffffff0d)}
.mg.pc .mgpk.ben{box-shadow:inset 0 0 0 2px #fff}
.mg.pc .mgpk::before{width:8px}
.mg.pc .mgpk em,.mg.pc .mgpk.lider em{width:32px;font-size:22px;opacity:1;color:#cfe3da}
.mg.pc .mgpk.lider{height:66px;line-height:66px;font-size:28px;color:#2c1d00;background:linear-gradient(100deg,#f2b62e,#fff3bd 45%,#f2b62e 75%) 0/220% 100%;animation:pctac 3.2s linear infinite}
.mg.pc .mgpk.lider em{font-size:42px;color:#7a4b00;text-shadow:0 0 10px #fff,0 2px 0 #fff8;animation:pctac2 1.2s ease-in-out infinite alternate}
.mg.pc .mgpk b,.mg.pc .mgpk.ben b{font:800 30px Bahnschrift;font-stretch:condensed;min-width:54px}
.mg.pc .mgpk.lider b{font-size:38px}
.mg.pc .mgpk u{font-size:14px;opacity:.75;text-decoration:none}
.mg.pc .mgpk i{border-radius:6px;font-size:16px}
@keyframes pctac{to{background-position:-220% 0}}@keyframes pctac2{to{translate:0 -3px;rotate:-7deg}}` }));

/* top kimde: büyük isim ve zıplayan ok; sol alt kartta topçunun gücü büyük altın rozet */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.pc .mgad.topta{z-index:20;opacity:1}
.mg.pc .mgad.topta b{display:block;font:800 26px/34px Bahnschrift;font-stretch:condensed;padding:0 16px;border-radius:8px;box-shadow:0 0 0 3px #fff,0 6px 16px #000a}
.mg.pc .mgad.topta::after{border-width:13px 11px 0;border-top-color:#ffd43f;margin-top:5px;filter:drop-shadow(0 0 7px #ffd43f);animation:pcok .5s ease-in-out infinite alternate}
@keyframes pcok{to{translate:0 7px}}
.mg.pc .pcisim{height:auto;min-height:104px;align-items:stretch;box-shadow:0 0 0 3px #fff,0 12px 28px #000a;border-radius:14px;overflow:hidden}
.mg.pc .pcisim>b{font-size:60px;min-width:96px;display:grid;place-content:center;height:auto}
.mg.pc .pcisim strong{font-size:40px;line-height:44px}
.mg.pc .pcisim small{font-size:20px;gap:10px;flex-wrap:wrap}
.mg.pc .pcisim small em{font-size:28px;font-weight:800}
.mg.pc .pcisim q{display:flex;align-items:center;gap:8px;flex-basis:100%;width:max-content;margin:4px 0 6px;padding:5px 16px 5px 6px;border-radius:99px;font:800 22px/1 Bahnschrift;color:#2c1d00;background:linear-gradient(100deg,#f2b62e,#fff6c4 45%,#f2b62e 75%) 0/220% 100%;box-shadow:0 0 16px #ffc93c;animation:pcgum 1.6s linear infinite;flex:0 0 auto}
.mg.pc .pcisim q::before,.mg.pc .pcisim q::after{display:none}
.mg.pc .pcisim q .tzsv{width:24px!important;margin:0!important;padding:6px;border-radius:50%;background:#2c2106;color:#ffe38a}
.mg.pc .pcisim q.gm{background:linear-gradient(#e8eef2,#b8c8d4);box-shadow:none;animation:none}
.mg.pc .pcisim q.gm .tzsv{color:#fff;background:#3b4c57}
@keyframes pcgum{to{background-position:-220% 0}}` }));
document.head.append(Object.assign(document.createElement('style'), { textContent: '.mg.pc .pcisim>div{height:auto;min-width:340px;padding:8px 44px 8px 18px;clip-path:none}.mg.pc .pcisim u{left:96px;width:calc((100% - 110px)*var(--e,1))}.mg.pc .pcisim small{white-space:nowrap}' }));
document.head.append(Object.assign(document.createElement('style'), { textContent: '.mg.pc .mgson{bottom:178px}' }));

/* sol alt kart: altin ve gumus gucler yan yana */
document.head.append(Object.assign(document.createElement('style'), { textContent: '.mg.pc .pcisim small{max-width:560px}.mg.pc .pcisim q{flex-basis:auto;font-size:19px}.mg.pc .pcisim q.gm{font-size:16px;color:#1d2b33}' }));

/* Maç yayını: merkezdeki radar ve pas koridoru açık kalsın. */
document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.pc .sahakomut{zoom:var(--u,1);top:105px;left:36px;font-size:18px}
.mg.pc .komutac i{display:block}
.mg.pc .komutlar{width:294px;max-height:50vh}
.mg.pc .komutlar small{font-size:14px}
.mg.pc:is(.pcbl,.pcyk,.pcoo) .sahakomut{display:none}
.mg.pc .mgsk{border:1px solid #b6d9df5e;border-radius:12px;box-shadow:0 6px 20px #07111d66;overflow:hidden;height:64px}
.mg.pc .mgsk span{font-size:30px;height:64px;line-height:64px;background:linear-gradient(#142e40,#0c2133);gap:14px}
.mg.pc .mgsk span::before{width:9px}
.mg.pc .mgsk b{min-width:128px;font-size:43px;line-height:64px;background:#f4f1e6;box-shadow:inset 0 -4px #edc36d}
.mg.pc .mgsk small,.mg.pc.gergin .mgsk small{height:64px;font-size:28px;width:78px}
.mg.pc .mgpd{box-shadow:0 5px 20px #07111d55}
.mg.pc .pcisim{border:1px solid #97c1c85c;background:#0b2031f2;color:#fbfcf8;min-height:88px;box-shadow:0 5px 20px #07111d66;border-radius:12px;max-width:52vw}
.mg.pc .pcisim>b{min-width:72px;font-size:45px}
.mg.pc .pcisim>div{background:none;color:inherit;min-width:0;padding:7px 14px 9px}
.mg.pc .pcisim strong{font-size:31px;line-height:35px;text-overflow:ellipsis;overflow:hidden;max-width:36vw}
.mg.pc .pcisim small{font-size:16px;gap:6px;align-items:center;max-width:38vw}
.mg.pc .pcisim small em{font-size:21px}
.mg.pc .pcisim q,.mg.pc .pcisim q.gm{font-size:15px;gap:5px;margin:0;padding:4px 9px 4px 5px;box-shadow:none;animation:none}
.mg.pc .pcisim q .tzsv{width:19px!important;padding:4px}
.mg.pc .pcisim u{left:72px;width:calc((100% - 72px)*var(--e,1))}
.mg.pc .mgson{bottom:145px;border-radius:5px;background:#081c2ee6}
.mg.pc .takvs{border-radius:12px;gap:6px;background:none}
.mg.pc .tkv,.mg.pc .degk{background:linear-gradient(140deg,#18384bf5,#092131f5);color:#f5fafb;border:1px solid #abcfdb66;border-radius:10px;box-shadow:0 4px 12px #081b2840}
.mg.pc .tkv{padding-right:13px}
.mg.pc .tkv::before,.mg.pc .degk::before{background:#c3f2e9;color:#0e363a;border-color:#8dc6c2}
.mg.pc .tkv.h::before{background:#ffdd89;border-color:#d7ab55}
.mg.pc .tkv:hover:enabled,.mg.pc .degk:hover:enabled,.mg.pc .tkv.acik:disabled{background:#faD977;color:#102532}
.mg.pc .degk.uyar{background:#ad482f}
.mg.pc .pcon .kl{background:linear-gradient(90deg,#091e32fa,#0b2339d9 72%,transparent)}
.mg.pc .pcon .kl.sg{background:linear-gradient(270deg,#091e32fa,#0b2339d9 72%,transparent)}
.mg.pc .pcalt .zarsec button{border-radius:10px;clip-path:none}
.mg.pc .sahaSec button,.mg.pc .krk button,.mg.pc .krkor button{border-radius:8px}
.mg.pc button:focus-visible{outline:3px solid #ffda7c;outline-offset:3px}
.mg.pc .mgsahne>canvas{filter:contrast(1.075) saturate(1.14)}
.mg.pc .mgsahne:after{content:'';position:absolute;pointer-events:none;inset:0;background:linear-gradient(180deg,#00102929,transparent 14%,transparent 82%,#02112236);z-index:0}
.mg.pc:not(.pcbl) .mgad:not(.topta):not(.parla) .mgtz{display:none!important}
.mg.pc:not(.pcbl) .mgad.sade:not(.topta):not(.parla){opacity:.33}
.mg.pc:not(.pcbl) .mgad.topta b{font-size:20px;line-height:1.14;padding:4px 10px;border-radius:7px}
.mg.pc:not(.pcbl) .mgpd{padding:5px 7px;width:236px;border-radius:10px;gap:3px;background:#0c2134ed;max-height:24vh;overflow:auto}
.mg.pc:not(.pcbl) .mgpd:before{content:'PUAN DURUMU';font-size:12px;line-height:18px}
.mg.pc:not(.pcbl) .mgpd .mgpk{height:31px;font-size:18px;line-height:31px;border-radius:5px;gap:6px;animation:none}
.mg.pc:not(.pcbl) .mgpd .mgpk em,.mg.pc:not(.pcbl) .mgpd .mgpk b{font-size:18px;min-width:34px;line-height:31px;animation:none}
.mg.pc:not(.pcbl) .mgpd .mgpk em{width:18px;min-width:15px}
.mg.pc:not(.pcbl) .mgpk :is(u,i){display:none}
.mg.pc.pcbl .mgust{display:none}
.mg.pc.pcbl .mgpd{max-height:66vh;overflow:auto}
.mg.pc:not(.pcbl) .mgust{width:236px}
.mg.pc .mgbilgi{border-radius:14px;background:#0a1e30ed;border:1px solid #a9ccdc55;padding:10px}
.mg.pc .sahaistat{background:#102c42}
.mg.pc .sahaistat>div{font-size:17px}
.mg.pc .mgad.topta .mgtz{transform:scale(.85)}
.mg.pc .pcisim{max-width:36vw}
.mg.pc .pcisim small{max-width:29vw}.mg.pc .pcisim small span{font-size:15px;white-space:nowrap}
.mg.pc .pcisim small q:nth-of-type(n+3){display:none}
.mg.pc.pcbl .pcisim small q:nth-of-type(3){display:flex}
.mg.pc .sahakomut{top:104px}
.mg.pc .mgmom{top:92px}
.mg.pc .pcipu{gap:16px}
.mg.pc .pcrd canvas{transform:rotateX(40deg)}
.mg.pc .pcipu button:hover{color:#ffe58b}
.mg.pc .pcipu button[aria-pressed=true]{color:#8fffe0}
.mg.pc .pcipu{gap:clamp(6px,1vw,16px);white-space:nowrap}
.mg.pc:not(.pcbl) .mgad:not(.topta):not(.parla) b{font-size:15px;line-height:1.18;padding:2px 6px;border-radius:5px;background:#051927a6;color:#fff;text-shadow:0 1px 2px #0008}
.mg.pc:not(.pcbl) .mgad.sade:not(.topta):not(.parla){opacity:.78}
.mg.pc.sadeYayin:not(.pcbl) :is(.mgpd,.pcisim,.pcrd,.mgad:not(.topta):not(.parla)){display:none!important}
.mg.pc.sadeYayin:not(.pcbl) .mgad.topta .mgtz{display:none!important}
.mg.pc.sadeYayin:not(.pcbl) .mgad.topta b{font-size:16px;padding:3px 8px}
.mg.pc.sadeYayin:not(.pcbl) .mgsk{scale:.86;transform-origin:top left}
.mg.pc.sadeYayin:not(.pcbl) .takvs:not(:hover):not(:focus-within){opacity:.77}
.mg.pc.sadeYayin .pcipu{background:#061621d9;padding:5px 12px;border-radius:7px}
.mg.pc .mgsahne:has(.mgkarar:not([hidden])) .sonplan{display:none}
.mg.pc .sonplan{top:16%;box-shadow:0 8px 32px #03192566;background:#0d2134f5}
.mg.pc .sonplan button{font:600 17px/1.2 Bahnschrift,sans-serif}
.mg.pc .sonplan small{display:block;font:400 12px/1.3 Bahnschrift,sans-serif}
@media(max-width:1280px){.mg.pc .pcisim small{max-width:35vw}.mg.pc .pcisim q.gm{font-size:14px}}
` }));
/* maç öncesi kadro sahadaki gibi dizilir: forvet üstte, sonra orta saha, defans, en altta kaleci */
(() => {
  const SIRA = { FV: 0, OO: 1, DO: 1, DF: 2, KL: 3 }, AD = ['Forvet', 'Orta saha', 'Defans', 'Kaleci'];
  const diz = g => {
    const L = [...g.children].filter(c => c.classList.contains('gk1')); if (!L.length) return;
    const R = AD.map(a => { const r = document.createElement('div'); r.className = 'gksira'; r.dataset.ad = a; return r; });
    L.forEach(c => { const p = OYUNCULAR.find(q => q[0] === c.title); (R[p ? SIRA[p[3]] : 1] || R[1]).append(c); });
    g.classList.add('dizili'); g.append(...R.filter(r => r.children.length));
  };
  new MutationObserver(() => document.querySelectorAll('.pcon .gk:not(.dizili)').forEach(diz)).observe(document.body, { childList: true, subtree: true });
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.pcon .gk.dizili{flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:5px;padding:6px 4px;border-radius:16px;border:2px solid #ffffff40;background:repeating-linear-gradient(0deg,#1f7a46 0 12.5%,#238a4f 12.5% 25%)}
.pcon .gksira{display:flex;justify-content:center;gap:clamp(8px,1.6vw,26px);position:relative}
.pcon .gksira::before{content:attr(data-ad);position:absolute;left:0;top:50%;translate:0 -50%;writing-mode:vertical-rl;rotate:180deg;font:800 11px var(--m-fb);letter-spacing:1px;text-transform:uppercase;color:#ffffffb0}
.mg .pcon .gk.dizili .gk1{width:10.4vh;flex:none}` }));
})();
/* maç öncesi özet: geçen maç neden öyle bitti, kazanma ihtimali ne kadar oynadı, kadro farkı yüzde kaç */
(() => {
  const SIMGE = [[/zar/, '🎲', 'Zar'], [/taktiği/, '🧠', 'Taktik'], [/kimya/, '🔗', 'Kimya'], [/güçlüydü/, '💪', 'Güçlü kadro'], [/sürpriz/, '✨', 'Sürpriz'], [/gol/, '⚽', ''], [/eksik kaldı/, '🟥', 'Rakip 10 kişi'], [/menajer/, '📞', 'Menajer'], [/penaltı/, '🎯', 'Penaltılar']];
  const cip = n => { const k = SIMGE.find(q => q[0].test(n)) || [0, '⭐', '']; const d = el('span'); d.append(el('i', '', k[1]), el('b', '', k[2] || n)); d.title = n; return d; };
  window.macOzetKur = (on, adlar, renk) => {
    const K = el('div', 'mozet');
    on.forEach((q, t) => {
      const c = el('div', 'moz' + (t ? ' sg' : '')); c.style.setProperty('--r', renk[t]);
      const ust = el('div', 'moz-ust'), kutu = (cls, sayi, ad) => { const x = el('span', cls); x.append(el('b', '', sayi), el('small', '', ad)); return x; };
      ust.append(kutu(q.fark > 0 ? 'iyi' : q.fark < 0 ? 'kotu' : '', (q.fark > 0 ? '+%' : q.fark < 0 ? '−%' : '%') + String(Math.abs(q.fark || 0)).replace('.', ','), '💪 kadro farkı'), kutu('', String(q.kimya ?? '—'), '🔗 kimya'));
      const g = q.gecen; if (g) { const d = q.y - g.y; ust.append(kutu(d > 0 ? 'iyi' : d < 0 ? 'kotu' : '', d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + -d : '=', '📈 oran değişimi')); }
      c.append(ust);
      if (g) {
        const alt = el('div', 'moz-alt'); alt.append(el('strong', g.s, 'Geçen maç ' + g.at + '-' + g.ye + (g.s === 'G' ? ' KAZANDI' : g.s === 'M' ? ' KAYBETTİ' : ' BERABERE')));
        if (g.neden && g.neden.length) { alt.append(el('em', '', g.s === 'G' ? 'çünkü' : 'rakip:')); g.neden.slice(0, 3).forEach(n => alt.append(cip(n))); }
        c.append(alt);
      }
      K.append(c);
    });
    return K;
  };
  document.head.append(Object.assign(document.createElement('style'), { textContent: `
.mg.pc .pcon .mozet{position:absolute;left:min(420px,31vw);right:min(420px,31vw);top:148px;display:flex;gap:10px;justify-content:center;align-items:flex-start;padding:0 8px}
.pcon .moz{flex:1;min-width:0;max-width:380px;padding:7px 8px 9px;border-radius:18px;background:#08102aef;border:3px solid var(--r);box-shadow:0 8px 20px #000a;text-align:center;animation:gkgel .5s cubic-bezier(.2,1.5,.4,1) backwards}
.pcon .moz-ust{display:flex;justify-content:center;gap:6px}.pcon .moz-ust>span{flex:1;display:grid;padding:3px 2px;border-radius:12px;background:#ffffff17}.pcon .moz-ust b{font:900 26px/1.1 var(--m-fb);color:#fff;white-space:nowrap}.pcon .moz-ust small{font:800 11px Nunito,sans-serif;color:#c6d5ff;white-space:nowrap}
.pcon .moz-ust>span.iyi{background:#12824f}.pcon .moz-ust>span.kotu{background:#9c2238}.pcon .moz-ust>span.iyi small,.pcon .moz-ust>span.kotu small{color:#fff}
.pcon .moz-alt{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:5px;margin-top:6px}.pcon .moz-alt strong{width:100%;font:900 15px var(--m-fb)}.pcon .moz-alt strong.G{color:#6dffac}.pcon .moz-alt strong.M{color:#ff8a98}.pcon .moz-alt strong.B{color:#ffd45a}.pcon .moz-alt em{font-style:normal;font:800 12px Nunito,sans-serif;color:#c6d5ff}
.pcon .moz-alt span{display:flex;align-items:center;gap:4px;padding:3px 9px;border-radius:99px;background:#ffd45a;color:#2b1a00}.pcon .moz-alt i{font-style:normal;font-size:18px}.pcon .moz-alt b{font:900 12.5px Nunito,sans-serif}` }));
})();
