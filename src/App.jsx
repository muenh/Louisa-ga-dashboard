import React, { useState, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import RAW from "./dashboard_data.json";

/* ---------------- tokens ---------------- */
const C = {
  bg: "#0C0C0E", bgSoft: "#101013", surface: "#16161A", surfaceHover: "#1C1C22",
  line: "rgba(255,255,255,0.07)", lineSoft: "rgba(255,255,255,0.045)",
  text: "#F5F5F7", text2: "#9A9AA2", text3: "#5C5C64",
  accent: "#E96B26", accentSoft: "rgba(233,107,38,0.15)",
  up: "#E5685F", down: "#4FB286",
};
const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',system-ui,'Noto Sans TC',sans-serif";

/* ---------------- 資料層 ---------------- */
const MONTHS      = RAW.months;
const BRANDS      = RAW.brands;
const BRAND_ORDER = ["louisa", "multi"];
const ALL_STORES  = RAW.stores;

const LATEST_MI = (() => {
  const ty = BRANDS.louisa.electricity.amount.thisYear;
  for (let i = ty.length - 1; i >= 0; i--) if (ty[i] != null) return i;
  return 11;
})();

/* ---------------- helpers ---------------- */
const nf    = new Intl.NumberFormat("zh-TW");
const money = n => n == null ? "—" : "NT$" + nf.format(Math.round(n));
const num   = n => n == null ? "—" : nf.format(Math.round(n));
const pct   = (a, b) => (b == null || b === 0) ? null : ((a - b) / b) * 100;
const mLabel = (mi, short) =>
  short ? `${MONTHS[mi].m}月` : `${MONTHS[mi].y}年${MONTHS[mi].m}月`;

const brandMonthAmt = (brandId, mi, ly) =>
  BRANDS[brandId]?.electricity?.amount?.[ly ? "lastYear" : "thisYear"]?.[mi] ?? null;

const storeVal = (store, mode, mi, ly) =>
  store.electricity?.[mode]?.[ly ? "lastYear" : "thisYear"]?.[mi] ?? null;

const storeMonthAmt = (store, mi, ly) => storeVal(store, "amount", mi, ly);

/* ---------------- atoms ---------------- */
function Delta({ value, label, big }) {
  if (value == null) return null;
  const up = value >= 0, col = up ? C.up : C.down;
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, color:col,
      fontWeight:600, fontSize:big?15:13, fontVariantNumeric:"tabular-nums" }}>
      <span style={{ fontSize:big?11:9 }}>{up?"▲":"▼"}</span>
      {Math.abs(value).toFixed(1)}%
      <span style={{ color:C.text3, fontWeight:500, marginLeft:2 }}>{label}</span>
    </span>
  );
}

function Spark({ data, color }) {
  const clean = data.map(v => v ?? 0);
  const w=110, h=30, min=Math.min(...clean), max=Math.max(...clean);
  const pts = clean.map((v,i)=>
    `${(i/(clean.length-1)*w).toFixed(1)},${(h-(v-min)/(max-min||1)*h).toFixed(1)}`
  ).join(" ");
  return <svg width={w} height={h}><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function OrangeHeader({ eyebrow, title, desc }) {
  return (
    <div style={{ position:"relative", paddingTop:48, paddingBottom:30, marginBottom:10 }}>
      <div style={{ position:"absolute", top:0, left:-28, right:-28, height:160,
        background:"radial-gradient(120% 100% at 20% 0%, rgba(233,107,38,0.22), rgba(233,107,38,0) 60%)", pointerEvents:"none" }}/>
      <div style={{ position:"relative", display:"flex", alignItems:"center", gap:11 }}>
        <span style={{ width:30, height:30, borderRadius:8, background:C.accent,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontWeight:800, fontSize:17, color:"#fff", boxShadow:"0 4px 14px rgba(233,107,38,.4)" }}>L</span>
        <span style={{ color:C.accent, fontWeight:700, fontSize:13, letterSpacing:3 }}>{eyebrow}</span>
      </div>
      <h1 style={{ position:"relative", fontSize:34, fontWeight:700, margin:"16px 0 6px", letterSpacing:-0.5 }}>{title}</h1>
      <p style={{ position:"relative", color:C.text2, fontSize:15, margin:0 }}>{desc}</p>
    </div>
  );
}

/* ---------------- 1. 品牌首頁 ---------------- */
function BrandHome({ onPick }) {
  const mi = LATEST_MI;
  return (
    <div style={{ maxWidth:940, margin:"0 auto", padding:"0 28px 80px" }}>
      <OrangeHeader eyebrow="LOUISA · BI" title="總務組費用系統" desc="選擇事業體查看費用報表"/>
      <div style={{ color:C.text3, fontSize:12, fontWeight:600, letterSpacing:1, margin:"6px 4px 14px" }}>事業體</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        {BRAND_ORDER.map(id => {
          const b     = BRANDS[id];
          const total = brandMonthAmt(id, mi);
          const ly    = brandMonthAmt(id, mi, true);
          const yoy   = pct(total, ly);
          const spark = MONTHS.map((_,i) => brandMonthAmt(id,i) ?? 0).slice(6);
          return (
            <button key={id} className="card-btn" onClick={() => onPick(id)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontSize:21, fontWeight:700, letterSpacing:-0.3 }}>{b.name}</div>
                  <div style={{ color:C.text2, fontSize:13, marginTop:4 }}>{b.sub} · {b.count} 家門市</div>
                </div>
                <span style={{ color:C.text3, fontSize:22, lineHeight:1 }}>›</span>
              </div>
              <div style={{ color:C.text3, fontSize:12, fontWeight:600, letterSpacing:1, marginTop:30 }}>{mLabel(mi)} 電費合計</div>
              <div style={{ fontSize:32, fontWeight:700, letterSpacing:-1, marginTop:4, fontVariantNumeric:"tabular-nums" }}>{money(total)}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginTop:18 }}>
                <Delta value={yoy} label="YoY"/>
                <Spark data={spark} color={C.accent}/>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- 2. 月份報表 ---------------- */
function MonthHome({ brandId, onBack, onPick }) {
  const b = BRANDS[brandId];
  const cards = MONTHS
    .map((_,i) => i)
    .filter(i => brandMonthAmt(brandId, i) != null)
    .reverse();

  return (
    <div style={{ maxWidth:940, margin:"0 auto", padding:"32px 28px 80px" }}>
      <button className="back-btn" onClick={onBack}>‹ 事業體</button>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:14 }}>
        <h1 style={{ fontSize:27, fontWeight:700, margin:0, letterSpacing:-0.4 }}>{b.name}</h1>
        <span style={{ fontSize:11, fontWeight:600, color:C.accent, background:C.accentSoft, padding:"3px 9px", borderRadius:999 }}>{b.count} 家</span>
      </div>
      <p style={{ color:C.text2, fontSize:13, margin:"6px 0 24px" }}>選擇月份查看報表</p>
      <div style={{ color:C.text3, fontSize:12, fontWeight:600, letterSpacing:1, margin:"0 4px 14px" }}>月份報表</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:16 }}>
        {cards.map(mi => {
          const live  = mi === LATEST_MI;
          const total = brandMonthAmt(brandId, mi);
          const ly    = brandMonthAmt(brandId, mi, true);
          const yoy   = pct(total, ly);
          const spark = MONTHS.map((_,i) => brandMonthAmt(brandId,i) ?? 0)
            .slice(Math.max(6, mi-4), mi+1);
          return (
            <button key={mi} className="card-btn" onClick={() => onPick(mi)}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ fontSize:19, fontWeight:700, letterSpacing:-0.3 }}>{mLabel(mi)}</div>
                  <div style={{ color:C.text2, fontSize:12, marginTop:4 }}>{live?"本月進行中":"月報表"}</div>
                </div>
                {live
                  ? <span style={{ fontSize:11, fontWeight:600, color:C.accent, background:C.accentSoft, padding:"3px 9px", borderRadius:999 }}>進行中</span>
                  : <span style={{ color:C.text3, fontSize:20 }}>›</span>}
              </div>
              <div style={{ color:C.text3, fontSize:11, fontWeight:600, letterSpacing:1, marginTop:22 }}>當月電費合計</div>
              <div style={{ fontSize:27, fontWeight:700, letterSpacing:-0.8, marginTop:3, fontVariantNumeric:"tabular-nums" }}>{money(total)}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginTop:14 }}>
                <Delta value={yoy} label="YoY"/>
                <Spark data={spark} color={C.accent}/>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- 3. 門市列表 ---------------- */
function StoreList({ brandId, mi, onBack, onPick }) {
  const [q,   setQ]   = useState("");
  const [ops, setOps] = useState("all");

  const opsList = useMemo(() => {
    const set = new Set(
      ALL_STORES.filter(s => s.brand === brandId && s.ops).map(s => s.ops)
    );
    return ["all", ...Array.from(set).sort()];
  }, [brandId]);

  const list = useMemo(() =>
    ALL_STORES
      .filter(s => s.brand === brandId)
      .filter(s => ops === "all" || s.ops === ops)
      .filter(s => !q || s.name.includes(q) || s.area.includes(q))
      .map(s => ({
        ...s,
        total: storeMonthAmt(s, mi),
        yoy:   pct(storeMonthAmt(s, mi), storeMonthAmt(s, mi, true)),
      }))
      .filter(s => s.total != null)
      .sort((a,b) => b.total - a.total),
    [q, ops, brandId, mi]
  );

  return (
    <div style={{ maxWidth:940, margin:"0 auto", padding:"32px 28px 80px" }}>
      <button className="back-btn" onClick={onBack}>‹ 月份報表</button>
      <h1 style={{ fontSize:27, fontWeight:700, margin:"14px 0 4px", letterSpacing:-0.4 }}>{mLabel(mi)} · 門市列表</h1>
      <p style={{ color:C.text2, fontSize:13, margin:"0 0 22px" }}>
        {BRANDS[brandId].name} · 共 {list.length} 家 · 依當月電費排序
      </p>

      <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
        {opsList.map(o => (
          <button key={o} className={"tab"+(ops===o?" tab-on":"")} onClick={() => setOps(o)}>
            {o==="all"?"全部":o}
          </button>
        ))}
      </div>

      <input className="search" placeholder="搜尋門市名稱或地區…" value={q} onChange={e=>setQ(e.target.value)}/>

      <div style={{ marginTop:18, display:"flex", flexDirection:"column", gap:8 }}>
        {list.map(s => (
          <button key={s.id} className="row" onClick={() => onPick(s.id)}>
            <div style={{ display:"flex", alignItems:"center", gap:14, minWidth:0 }}>
              <span style={{ width:8, height:8, borderRadius:99, background:C.accent, flexShrink:0 }}/>
              <div style={{ minWidth:0 }}>
                <div style={{ fontSize:15, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{s.name}</div>
                <div style={{ color:C.text3, fontSize:12, marginTop:2 }}>{s.area}{s.ops?` · ${s.ops}`:""}</div>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:18, flexShrink:0 }}>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontSize:15, fontWeight:600, fontVariantNumeric:"tabular-nums" }}>{money(s.total)}</div>
                <div style={{ marginTop:2 }}><Delta value={s.yoy} label="YoY"/></div>
              </div>
              <span style={{ color:C.text3, fontSize:18 }}>›</span>
            </div>
          </button>
        ))}
        {list.length===0 && (
          <div style={{ color:C.text3, fontSize:14, padding:"40px 0", textAlign:"center" }}>查無符合的門市</div>
        )}
      </div>
    </div>
  );
}

/* ---------------- 4. 門市深度分析 ---------------- */
function StoreDetail({ store, mi, onBack }) {
  const [mode, setMode] = useState("amount");

  const now   = storeVal(store, mode, mi);
  const prevM = storeVal(store, mode, mi-1);
  const prevY = storeVal(store, mode, mi, true);
  const fmt   = mode==="amount" ? money : v => num(v)+" 度";

  const total    = storeMonthAmt(store, mi);
  const totalYoY = pct(total, storeMonthAmt(store, mi, true));

  const chart = MONTHS.map((_,i) => ({
    m:  mLabel(i, true),
    本年: storeVal(store, mode, i) ?? 0,
    去年: storeVal(store, mode, i, true) ?? 0,
  }));

  const c = store.contract ?? {};
  const hasContract = Object.values(c).some(v => v != null);

  return (
    <div style={{ maxWidth:940, margin:"0 auto", padding:"32px 28px 80px" }}>
      <button className="back-btn" onClick={onBack}>‹ 門市列表</button>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginTop:14 }}>
        <h1 style={{ fontSize:27, fontWeight:700, margin:0, letterSpacing:-0.4 }}>{store.name}</h1>
        <span style={{ fontSize:11, fontWeight:600, color:C.accent, background:C.accentSoft, padding:"3px 9px", borderRadius:999 }}>
          {BRANDS[store.brand].name}
        </span>
      </div>
      <div style={{ color:C.text2, fontSize:13, marginTop:6 }}>
        {[store.area, store.ops, store.area_ping && `${store.area_ping} 坪`, mLabel(mi)+" 報表"].filter(Boolean).join(" · ")}
      </div>

      {/* 當月電費 */}
      <div style={{ background:C.surface, border:`1px solid ${C.line}`, borderRadius:22, padding:"22px 26px", marginTop:20 }}>
        <div style={{ color:C.text3, fontSize:12, fontWeight:600, letterSpacing:1 }}>當月電費</div>
        <div style={{ fontSize:40, fontWeight:700, letterSpacing:-1.4, marginTop:4, fontVariantNumeric:"tabular-nums" }}>{money(total)}</div>
        <div style={{ marginTop:10 }}><Delta value={totalYoY} label="YoY" big/></div>
      </div>

      {/* 用電契約 */}
      {hasContract && (
        <div style={{ background:C.surface, border:`1px solid ${C.line}`, borderRadius:22, padding:"22px 26px", marginTop:16 }}>
          <div style={{ fontSize:14, fontWeight:600, marginBottom:16 }}>用電契約</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:"16px 24px" }}>
            {c.rateType     && <Kv k="電價種類"  v={c.rateType}/>}
            {c.timeType     && <Kv k="計費方式"  v={c.timeType}/>}
            {c.capacity_kW  != null && <Kv k="契約容量"  v={c.capacity_kW+" kW"}/>}
            {c.meterCount   != null && <Kv k="電表數"    v={c.meterCount+" 支"}/>}
            {store.area_ping!= null && <Kv k="坪數"      v={store.area_ping+" 坪"}/>}
          </div>
        </div>
      )}

      {/* 金額／度數 */}
      <div style={{ background:C.surface, border:`1px solid ${C.line}`, borderRadius:22, padding:"24px 26px", marginTop:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ color:C.text2, fontSize:14, fontWeight:600 }}>電費 · {mLabel(mi, true)}</div>
          <div className="toggle">
            <button className={"toggle-i"+(mode==="amount"?" on":"")} onClick={()=>setMode("amount")}>金額</button>
            <button className={"toggle-i"+(mode==="usage" ?" on":"")} onClick={()=>setMode("usage")}>度數</button>
          </div>
        </div>
        <div style={{ fontSize:40, fontWeight:700, letterSpacing:-1.3, marginTop:10, fontVariantNumeric:"tabular-nums" }}>{fmt(now)}</div>
        <div style={{ display:"flex", gap:22, marginTop:12, flexWrap:"wrap" }}>
          <Delta value={pct(now,prevY)} label="YoY" big/>
          <Delta value={pct(now,prevM)} label="MoM" big/>
        </div>
        <div style={{ display:"flex", gap:40, marginTop:20, paddingTop:18, borderTop:`1px solid ${C.lineSoft}` }}>
          <div><div style={{ color:C.text3, fontSize:12 }}>去年同期</div><div style={{ fontSize:16, fontWeight:600, marginTop:4, fontVariantNumeric:"tabular-nums" }}>{fmt(prevY)}</div></div>
          <div><div style={{ color:C.text3, fontSize:12 }}>前月</div><div style={{ fontSize:16, fontWeight:600, marginTop:4, fontVariantNumeric:"tabular-nums" }}>{fmt(prevM)}</div></div>
        </div>
      </div>

      {/* 趨勢圖 */}
      <div style={{ background:C.surface, border:`1px solid ${C.line}`, borderRadius:22, padding:"24px 20px 16px", marginTop:16 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0 8px 14px" }}>
          <div style={{ fontSize:14, fontWeight:600 }}>近 12 個月趨勢</div>
          <div style={{ display:"flex", gap:16, fontSize:12, color:C.text2 }}>
            <span style={{ display:"inline-flex", alignItems:"center", gap:6 }}><i style={{ width:14,height:2,background:C.accent,borderRadius:2 }}/>本年</span>
            <span style={{ display:"inline-flex", alignItems:"center", gap:6 }}><i style={{ width:14,height:2,background:C.text3,borderRadius:2 }}/>去年</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <LineChart data={chart} margin={{ top:6, right:14, left:4, bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.lineSoft} vertical={false}/>
            <XAxis dataKey="m" tick={{ fill:C.text3, fontSize:11 }} tickLine={false} axisLine={{ stroke:C.line }}/>
            <YAxis tick={{ fill:C.text3, fontSize:11 }} tickLine={false} axisLine={false} width={52}
              tickFormatter={v => v>=1000?(v/1000).toFixed(0)+"k":v}/>
            <Tooltip contentStyle={{ background:"#1E1E24", border:`1px solid ${C.line}`, borderRadius:12, fontSize:12, color:C.text }}
              labelStyle={{ color:C.text2, marginBottom:4 }}
              formatter={v => mode==="amount" ? money(v) : num(v)+" 度"}/>
            <Line type="monotone" dataKey="去年" stroke={C.text3} strokeWidth={1.5} strokeDasharray="4 4" dot={false}/>
            <Line type="monotone" dataKey="本年" stroke={C.accent} strokeWidth={2.5} dot={false} activeDot={{ r:4 }}/>
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Kv({ k, v }) {
  return (
    <div>
      <div style={{ color:C.text3, fontSize:12 }}>{k}</div>
      <div style={{ fontSize:15, fontWeight:600, marginTop:4 }}>{v}</div>
    </div>
  );
}

/* ---------------- ROOT ---------------- */
export default function App() {
  const [brandId, setBrandId] = useState(null);
  const [mi,      setMi]      = useState(null);
  const [storeId, setStoreId] = useState(null);

  const store = storeId ? ALL_STORES.find(s => s.id === storeId) : null;

  let view;
  if (!brandId)       view = <BrandHome onPick={id => setBrandId(id)}/>;
  else if (mi===null) view = <MonthHome brandId={brandId} onBack={() => setBrandId(null)} onPick={setMi}/>;
  else if (!store)    view = <StoreList brandId={brandId} mi={mi} onBack={() => setMi(null)} onPick={setStoreId}/>;
  else                view = <StoreDetail store={store} mi={mi} onBack={() => setStoreId(null)}/>;

  return (
    <div style={{ background:C.bg, minHeight:"100vh", color:C.text, fontFamily:FONT }}>
      <style>{`
        *{box-sizing:border-box;}
        .card-btn{text-align:left;cursor:pointer;width:100%;background:${C.surface};border:1px solid ${C.line};
          border-radius:22px;padding:24px;color:${C.text};font-family:inherit;
          transition:transform .18s ease,background .18s ease,border-color .18s ease;}
        .card-btn:hover{background:${C.surfaceHover};border-color:rgba(233,107,38,.4);transform:translateY(-3px);}
        .card-btn:focus-visible{outline:2px solid ${C.accent};outline-offset:3px;}
        .back-btn{background:none;border:none;color:${C.text2};cursor:pointer;font-family:inherit;font-size:15px;padding:4px 0;transition:color .15s;}
        .back-btn:hover{color:${C.text};}
        .search{width:100%;background:${C.surface};border:1px solid ${C.line};border-radius:14px;color:${C.text};
          font-family:inherit;font-size:15px;padding:13px 16px;outline:none;transition:border-color .15s;}
        .search::placeholder{color:${C.text3};}
        .search:focus{border-color:rgba(233,107,38,.5);}
        .tab{background:${C.surface};border:1px solid ${C.line};color:${C.text2};padding:7px 14px;border-radius:999px;
          cursor:pointer;font-family:inherit;font-size:13px;font-weight:500;transition:all .15s;}
        .tab:hover{color:${C.text};border-color:rgba(255,255,255,.15);}
        .tab-on{background:${C.accentSoft};border-color:rgba(233,107,38,.45);color:${C.accent};font-weight:600;}
        .row{display:flex;justify-content:space-between;align-items:center;width:100%;text-align:left;cursor:pointer;
          background:${C.surface};border:1px solid ${C.line};border-radius:16px;padding:15px 18px;color:${C.text};
          font-family:inherit;transition:background .15s,border-color .15s;}
        .row:hover{background:${C.surfaceHover};border-color:rgba(255,255,255,.13);}
        .row:focus-visible{outline:2px solid ${C.accent};outline-offset:2px;}
        .toggle{display:inline-flex;background:${C.bgSoft};border:1px solid ${C.line};border-radius:999px;padding:3px;}
        .toggle-i{background:none;border:none;color:${C.text2};cursor:pointer;font-family:inherit;font-size:13px;font-weight:600;
          padding:6px 16px;border-radius:999px;transition:all .15s;}
        .toggle-i.on{background:${C.surfaceHover};color:${C.text};box-shadow:0 1px 3px rgba(0,0,0,.4);}
        @media(prefers-reduced-motion:reduce){*{transition:none!important;}}
      `}</style>
      {view}
    </div>
  );
}
