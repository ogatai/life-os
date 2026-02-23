import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from "recharts";

// ── Fonts ──────────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Sora:wght@300;400;500;600;700&display=swap";
document.head.appendChild(fontLink);

// ── Theme ──────────────────────────────────────────────────────────────────
const T = {
  bg:"#07080f", surface:"#0e0f1a", card:"#13141f", border:"#1e2038",
  health:"#00e5a0", todo:"#8b5cf6", finance:"#f59e0b",
  habit:"#f472b6", report:"#38bdf8", portfolio:"#a78bfa",
  danger:"#ef4444", text:"#e2e8f0", muted:"#64748b", dim:"#1a1b2e",
};

const css = `
  @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${T.bg};color:${T.text};font-family:'Sora',sans-serif}
  ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:${T.bg}}::-webkit-scrollbar-thumb{background:${T.border};border-radius:4px}
  input,select,textarea{background:${T.dim};border:1px solid ${T.border};color:${T.text};font-family:'Sora',sans-serif;font-size:13px;border-radius:8px;padding:8px 12px;outline:none;transition:border .2s}
  input:focus,select:focus,textarea:focus{border-color:rgba(255,255,255,.25)}
  button{cursor:pointer;font-family:'Sora',sans-serif;transition:all .2s}
  .blink span{animation:blink 1.2s ease-in-out infinite}
  .blink span:nth-child(2){animation-delay:.2s}
  .blink span:nth-child(3){animation-delay:.4s}
`;
const injectCSS=()=>{const s=document.createElement("style");s.textContent=css;document.head.appendChild(s);};

// ── Helpers ────────────────────────────────────────────────────────────────
const todayISO=()=>new Date().toISOString().slice(0,10);
const todayDisp=()=>new Date().toLocaleDateString("ja-JP",{month:"2-digit",day:"2-digit"});
const fmtYen=(n)=>`¥${Number(n).toLocaleString()}`;

// ── Shared UI ──────────────────────────────────────────────────────────────
const Card=({children,style,accent})=>(
  <div style={{background:T.card,border:`1px solid ${accent?accent+"33":T.border}`,borderRadius:16,padding:20,position:"relative",overflow:"hidden",animation:"fadeUp .4s ease forwards",...style}}>
    {accent&&<div style={{position:"absolute",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,${accent},${accent}00)`}}/>}
    {children}
  </div>
);
const Label=({children,color})=>(
  <div style={{fontSize:11,fontWeight:600,letterSpacing:"0.12em",textTransform:"uppercase",color:color||T.muted,marginBottom:8,fontFamily:"'Space Mono',monospace"}}>{children}</div>
);
const Btn=({children,onClick,accent,outline,small,style,disabled})=>(
  <button onClick={onClick} disabled={disabled} style={{
    background:disabled?"#1e2038":outline?"transparent":accent||T.health,
    color:disabled?T.muted:outline?(accent||T.health):T.bg,
    border:`1px solid ${disabled?T.border:accent||T.health}`,
    borderRadius:8,padding:small?"6px 14px":"9px 20px",fontSize:small?12:13,fontWeight:600,
    opacity:disabled?0.5:1,cursor:disabled?"not-allowed":"pointer",...style
  }} onMouseEnter={e=>!disabled&&(e.currentTarget.style.filter="brightness(1.2)")} onMouseLeave={e=>e.currentTarget.style.filter=""}>{children}</button>
);
const Bar2=({value,max,color})=>(
  <div style={{height:6,background:T.dim,borderRadius:99,overflow:"hidden"}}>
    <div style={{height:"100%",width:`${Math.min(100,(value/Math.max(max,1))*100)}%`,background:color,borderRadius:99,transition:"width .6s"}}/>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════
// TODO
// ═══════════════════════════════════════════════════════════════════════════
const TODO_KEY="life_todo_v2";
const TCATS=["仕事","健康","学習","投資","プライベート"];
const TCOL={仕事:"#60a5fa",健康:T.health,学習:T.finance,投資:"#f472b6",プライベート:T.todo};
const PCOL={高:T.danger,中:T.finance,低:T.health};
function TodoTab(){
  const [tasks,setTasks]=useState([]);
  const [text,setText]=useState(""); const [cat,setCat]=useState("仕事"); const [pri,setPri]=useState("中"); const [filter,setFilter]=useState("ALL");
  useEffect(()=>{try{const v=localStorage.getItem(TODO_KEY);if(v)setTasks(JSON.parse(v));}catch{};},[]);
  const save=(t)=>{try{localStorage.setItem(TODO_KEY,JSON.stringify(t));}catch{}};
  const add=()=>{if(!text.trim())return;const t=[...tasks,{id:Date.now(),text:text.trim(),cat,pri,done:false,date:todayDisp()}];setTasks(t);save(t);setText("");};
  const toggle=(id)=>{const t=tasks.map(x=>x.id===id?{...x,done:!x.done}:x);setTasks(t);save(t);};
  const del=(id)=>{const t=tasks.filter(x=>x.id!==id);setTasks(t);save(t);};
  const shown=filter==="ALL"?tasks:tasks.filter(t=>t.cat===filter);
  return(
    <div style={{padding:20}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:12,marginBottom:20}}>
        {TCATS.map(c=>{const cnt=tasks.filter(t=>t.cat===c);const d=cnt.filter(t=>t.done).length;return(
          <Card key={c} accent={TCOL[c]} style={{padding:14}}>
            <div style={{fontSize:10,color:TCOL[c],fontFamily:"'Space Mono',monospace",fontWeight:700,marginBottom:8}}>{c.toUpperCase()}</div>
            <div style={{fontSize:24,fontWeight:700,fontFamily:"'Space Mono',monospace"}}>{d}<span style={{fontSize:12,color:T.muted}}>/{cnt.length}</span></div>
            <Bar2 value={d} max={Math.max(cnt.length,1)} color={TCOL[c]}/>
          </Card>
        );})}
      </div>
      <Card style={{marginBottom:20}}>
        <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <input placeholder="タスクを入力..." value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} style={{flex:1,minWidth:200}}/>
          <select value={cat} onChange={e=>setCat(e.target.value)} style={{minWidth:100}}>{TCATS.map(c=><option key={c}>{c}</option>)}</select>
          <select value={pri} onChange={e=>setPri(e.target.value)} style={{minWidth:80}}>{["高","中","低"].map(p=><option key={p}>{p}</option>)}</select>
          <Btn onClick={add} accent={T.todo}>追加</Btn>
        </div>
      </Card>
      <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
        {["ALL",...TCATS].map(c=><button key={c} onClick={()=>setFilter(c)} style={{background:filter===c?(TCOL[c]||T.todo):"transparent",color:filter===c?T.bg:T.muted,border:`1px solid ${filter===c?(TCOL[c]||T.todo):T.border}`,borderRadius:99,padding:"4px 14px",fontSize:12,fontWeight:600}}>{c}</button>)}
        <div style={{marginLeft:"auto",fontSize:12,color:T.muted,fontFamily:"'Space Mono',monospace",alignSelf:"center"}}>{tasks.filter(t=>t.done).length}/{tasks.length} DONE</div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {shown.length===0&&<div style={{color:T.muted,fontSize:13,textAlign:"center",padding:40}}>タスクがありません</div>}
        {[...shown].sort((a,b)=>{const o={高:0,中:1,低:2};if(a.done!==b.done)return a.done?1:-1;return o[a.pri]-o[b.pri];}).map(t=>(
          <div key={t.id} onClick={()=>toggle(t.id)} onMouseEnter={e=>e.currentTarget.style.transform="translateX(4px)"} onMouseLeave={e=>e.currentTarget.style.transform=""}
            style={{background:t.done?T.dim:T.card,border:`1px solid ${t.done?T.border:TCOL[t.cat]+"44"}`,borderRadius:12,padding:"12px 16px",display:"flex",alignItems:"center",gap:12,cursor:"pointer",opacity:t.done?0.5:1,transition:"all .2s"}}>
            <div style={{width:20,height:20,borderRadius:6,border:`2px solid ${t.done?T.health:TCOL[t.cat]}`,background:t.done?T.health:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {t.done&&<svg width="11" height="9" viewBox="0 0 11 9"><path d="M1 4l3 3 6-6" stroke={T.bg} strokeWidth="2" fill="none" strokeLinecap="round"/></svg>}
            </div>
            <div style={{width:8,height:8,borderRadius:"50%",background:PCOL[t.pri],flexShrink:0}}/>
            <div style={{flex:1,fontSize:14,textDecoration:t.done?"line-through":"none",color:t.done?T.muted:T.text}}>{t.text}</div>
            <span style={{fontSize:10,background:TCOL[t.cat]+"22",color:TCOL[t.cat],padding:"2px 8px",borderRadius:99,fontWeight:600}}>{t.cat}</span>
            <span style={{fontSize:10,color:T.muted,fontFamily:"'Space Mono',monospace"}}>{t.date}</span>
            <button onClick={e=>{e.stopPropagation();del(t.id);}} style={{background:"none",border:"none",color:T.muted,fontSize:16,lineHeight:1,padding:"0 4px"}}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// FINANCE
// ═══════════════════════════════════════════════════════════════════════════
const FIN_KEY="life_finance_v2";
const FCATS=["給与","投資","食費","交通費","娯楽","健康","サブスク","NISA","その他"];
const FCOL={給与:T.health,投資:"#f472b6",食費:T.finance,交通費:"#60a5fa",娯楽:T.todo,健康:T.health,サブスク:"#f97316",NISA:T.finance,その他:T.muted};
function FinanceTab(){
  const [entries,setEntries]=useState([]);
  const [amt,setAmt]=useState(""); const [type,setType]=useState("支出"); const [cat,setCat]=useState("食費"); const [memo,setMemo]=useState("");
  const [nisaTgt,setNisaTgt]=useState(3600000);
  useEffect(()=>{try{const v=localStorage.getItem(FIN_KEY);if(v){const d=JSON.parse(v);setEntries(d.entries||[]);setNisaTgt(d.nisaTarget||3600000);}}catch{};},[]);
  const save=(e,n)=>{try{localStorage.setItem(FIN_KEY,JSON.stringify({entries:e,nisaTarget:n}));}catch{}};
  const add=()=>{if(!amt)return;const e=[...entries,{id:Date.now(),amount:parseInt(amt),type,cat,memo,date:todayDisp()}];setEntries(e);save(e,nisaTgt);setAmt("");setMemo("");};
  const del=(id)=>{const e=entries.filter(x=>x.id!==id);setEntries(e);save(e,nisaTgt);};
  const inc=entries.filter(e=>e.type==="収入").reduce((a,e)=>a+e.amount,0);
  const exp=entries.filter(e=>e.type==="支出").reduce((a,e)=>a+e.amount,0);
  const nisa=entries.filter(e=>e.cat==="NISA").reduce((a,e)=>a+e.amount,0);
  const sav=inc-exp;
  const mm={};entries.forEach(e=>{if(!mm[e.date])mm[e.date]={date:e.date,income:0,expense:0};if(e.type==="収入")mm[e.date].income+=e.amount;else mm[e.date].expense+=e.amount;});
  const chart=Object.values(mm).slice(-14);
  const cm={};entries.filter(e=>e.type==="支出").forEach(e=>{cm[e.cat]=(cm[e.cat]||0)+e.amount;});
  const pie=Object.entries(cm).map(([name,value])=>({name,value}));
  return(
    <div style={{padding:20}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:20}}>
        {[{l:"総収入",v:fmtYen(inc),c:T.health},{l:"総支出",v:fmtYen(exp),c:T.danger},{l:"収支",v:fmtYen(sav),c:sav>=0?T.health:T.danger},{l:"NISA累計",v:fmtYen(nisa),c:T.finance}].map(k=>(
          <Card key={k.l} accent={k.c}><Label color={k.c}>{k.l}</Label>
            <div style={{fontSize:24,fontWeight:700,color:k.c,fontFamily:"'Space Mono',monospace"}}>{k.v}</div>
            {k.l==="NISA累計"&&<div style={{marginTop:10}}><Bar2 value={nisa} max={nisaTgt} color={T.finance}/><div style={{fontSize:10,color:T.muted,marginTop:4}}>目標 {fmtYen(nisaTgt)}</div></div>}
          </Card>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:20}}>
        <Card accent={T.finance}><Label color={T.finance}>CASHFLOW</Label>
          {chart.length>1?(
            <ResponsiveContainer width="100%" height={160}><BarChart data={chart}>
              <XAxis dataKey="date" tick={{fill:T.muted,fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:T.muted,fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,fontSize:12}}/>
              <Bar dataKey="income" fill={T.health} radius={[4,4,0,0]} name="収入"/>
              <Bar dataKey="expense" fill={T.danger} radius={[4,4,0,0]} name="支出"/>
            </BarChart></ResponsiveContainer>
          ):<div style={{height:160,display:"flex",alignItems:"center",justifyContent:"center",color:T.muted,fontSize:13}}>データを入力してください</div>}
        </Card>
        <Card accent={T.finance}><Label color={T.finance}>支出内訳</Label>
          {pie.length>0?(
            <ResponsiveContainer width="100%" height={150}><PieChart>
              <Pie data={pie} cx="50%" cy="50%" innerRadius={38} outerRadius={65} dataKey="value" paddingAngle={2}>
                {pie.map((e,i)=><Cell key={i} fill={FCOL[e.name]||T.muted}/>)}
              </Pie><Tooltip contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,fontSize:12}} formatter={v=>fmtYen(v)}/>
            </PieChart></ResponsiveContainer>
          ):<div style={{height:150,display:"flex",alignItems:"center",justifyContent:"center",color:T.muted,fontSize:13}}>データなし</div>}
          <div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:6}}>{pie.slice(0,4).map(e=><span key={e.name} style={{fontSize:9,background:(FCOL[e.name]||T.muted)+"22",color:FCOL[e.name]||T.muted,padding:"2px 6px",borderRadius:99}}>{e.name}</span>)}</div>
        </Card>
      </div>
      <Card style={{marginBottom:20}}><Label>ADD TRANSACTION</Label>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
          <select value={type} onChange={e=>setType(e.target.value)} style={{minWidth:80}}>{["収入","支出"].map(t=><option key={t}>{t}</option>)}</select>
          <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>金額</div><input type="number" placeholder="50000" value={amt} onChange={e=>setAmt(e.target.value)} style={{width:120}}/></div>
          <select value={cat} onChange={e=>setCat(e.target.value)} style={{minWidth:110}}>{FCATS.map(c=><option key={c}>{c}</option>)}</select>
          <div style={{flex:1,minWidth:140}}><div style={{fontSize:11,color:T.muted,marginBottom:4}}>メモ</div><input placeholder="メモ" value={memo} onChange={e=>setMemo(e.target.value)} style={{width:"100%"}}/></div>
          <Btn onClick={add} accent={T.finance}>記録</Btn>
        </div>
      </Card>
      <Card><Label>RECENT</Label>
        <div style={{display:"flex",flexDirection:"column",gap:6,marginTop:8}}>
          {entries.length===0&&<div style={{color:T.muted,fontSize:13,textAlign:"center",padding:20}}>取引がありません</div>}
          {[...entries].reverse().slice(0,10).map(e=>(
            <div key={e.id} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 0",borderBottom:`1px solid ${T.border}`}}>
              <span style={{fontSize:10,background:(FCOL[e.cat]||T.muted)+"22",color:FCOL[e.cat]||T.muted,padding:"2px 8px",borderRadius:99,fontWeight:600,minWidth:56,textAlign:"center"}}>{e.cat}</span>
              <span style={{flex:1,fontSize:13}}>{e.memo||"—"}</span>
              <span style={{fontSize:10,color:T.muted,fontFamily:"'Space Mono',monospace"}}>{e.date}</span>
              <span style={{fontFamily:"'Space Mono',monospace",fontWeight:700,color:e.type==="収入"?T.health:T.danger,minWidth:90,textAlign:"right"}}>{e.type==="収入"?"+":"-"}{fmtYen(e.amount)}</span>
              <button onClick={()=>del(e.id)} style={{background:"none",border:"none",color:T.muted,fontSize:16}}>×</button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// HABIT TRACKER
// ═══════════════════════════════════════════════════════════════════════════
const HABIT_KEY="life_habits_v1";
const HICONS=["🏃","💪","📚","🧘","💊","🥗","💧","😴","🧠","✍️","🎯","💰","🚴","🛁","🌿","🧹"];
const HCOLS=[T.health,"#60a5fa",T.finance,T.todo,T.habit,"#f97316","#f472b6","#34d399"];

function HabitTab(){
  const [habits,setHabits]=useState([]);
  const [logs,setLogs]=useState({});
  const [name,setName]=useState(""); const [icon,setIcon]=useState("🏃"); const [col,setCol]=useState(T.health);
  const today=todayISO();

  useEffect(()=>{try{const v=localStorage.getItem(HABIT_KEY);if(v){const d=JSON.parse(v);setHabits(d.habits||[]);setLogs(d.logs||{});}}catch{};},[]);
  const save=(h,l)=>{try{localStorage.setItem(HABIT_KEY,JSON.stringify({habits:h,logs:l}));}catch{}};
  const addHabit=()=>{if(!name.trim())return;const h=[...habits,{id:Date.now(),name:name.trim(),icon,color:col}];setHabits(h);save(h,logs);setName("");};
  const toggleLog=(hid,date)=>{const k=`${hid}_${date}`;const l={...logs,[k]:!logs[k]};if(!l[k])delete l[k];setLogs(l);save(habits,l);};
  const delHabit=(id)=>{const h=habits.filter(x=>x.id!==id);const l={...logs};Object.keys(l).filter(k=>k.startsWith(`${id}_`)).forEach(k=>delete l[k]);setHabits(h);setLogs(l);save(h,l);};

  const getStreak=(hid)=>{let s=0;const d=new Date();while(true){const k=`${hid}_${d.toISOString().slice(0,10)}`;if(logs[k]){s++;d.setDate(d.getDate()-1);}else break;}return s;};
  const getRate=(hid)=>{const ds=Array.from({length:30},(_,i)=>{const d=new Date();d.setDate(d.getDate()-29+i);return d.toISOString().slice(0,10);}).filter(d=>d<=today);const done=ds.filter(d=>logs[`${hid}_${d}`]).length;return ds.length>0?Math.round(done/ds.length*100):0;};

  // Build 5-week grid aligned to Mon
  const buildGrid=()=>{
    const start=new Date();const dow=start.getDay();const offset=(dow===0?6:dow-1);
    start.setDate(start.getDate()-offset-28);
    return Array.from({length:35},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d.toISOString().slice(0,10);});
  };
  const grid=buildGrid();

  return(
    <div style={{padding:20}}>
      <Card style={{marginBottom:20}}>
        <Label>NEW HABIT</Label>
        <div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div>
            <div style={{fontSize:11,color:T.muted,marginBottom:6}}>アイコン</div>
            <div style={{display:"flex",gap:4,flexWrap:"wrap",maxWidth:280}}>
              {HICONS.map(ic=><button key={ic} onClick={()=>setIcon(ic)} style={{background:icon===ic?T.dim:"transparent",border:`1px solid ${icon===ic?T.border:"transparent"}`,borderRadius:6,padding:"4px 6px",fontSize:16}}>{ic}</button>)}
            </div>
          </div>
          <div style={{flex:1,minWidth:160}}>
            <div style={{fontSize:11,color:T.muted,marginBottom:4}}>習慣名</div>
            <input placeholder="毎朝ランニング" value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addHabit()} style={{width:"100%"}}/>
          </div>
          <div>
            <div style={{fontSize:11,color:T.muted,marginBottom:6}}>カラー</div>
            <div style={{display:"flex",gap:6}}>{HCOLS.map(c=><button key={c} onClick={()=>setCol(c)} style={{width:24,height:24,borderRadius:"50%",background:c,border:col===c?"2px solid white":"2px solid transparent"}}/>)}</div>
          </div>
          <Btn onClick={addHabit} accent={T.habit}>追加</Btn>
        </div>
      </Card>

      {habits.length===0&&<div style={{color:T.muted,fontSize:14,textAlign:"center",padding:60}}>習慣を追加してください</div>}

      {habits.map(habit=>{
        const streak=getStreak(habit.id); const rate=getRate(habit.id); const done=logs[`${habit.id}_${today}`];
        return(
          <Card key={habit.id} accent={habit.color} style={{marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}>
              <span style={{fontSize:28}}>{habit.icon}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:16,fontWeight:600}}>{habit.name}</div>
                <div style={{display:"flex",gap:16,marginTop:4}}>
                  <span style={{fontSize:12,color:habit.color,fontFamily:"'Space Mono',monospace",fontWeight:700}}>🔥 {streak}日連続</span>
                  <span style={{fontSize:12,color:T.muted,fontFamily:"'Space Mono',monospace"}}>30日達成率 {rate}%</span>
                </div>
              </div>
              <button onClick={()=>toggleLog(habit.id,today)} style={{background:done?habit.color:"transparent",color:done?T.bg:habit.color,border:`2px solid ${habit.color}`,borderRadius:10,padding:"8px 20px",fontWeight:700,fontSize:13}}>
                {done?"✓ 完了":"今日やる"}
              </button>
              <button onClick={()=>delHabit(habit.id)} style={{background:"none",border:"none",color:T.muted,fontSize:16}}>×</button>
            </div>
            <div>
              <div style={{display:"flex",gap:2,marginBottom:4}}>
                {["月","火","水","木","金","土","日"].map(d=><div key={d} style={{flex:1,textAlign:"center",fontSize:9,color:T.muted,fontFamily:"'Space Mono',monospace"}}>{d}</div>)}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
                {grid.map(ds=>{
                  const isDone=logs[`${habit.id}_${ds}`]; const isFut=ds>today; const isTod=ds===today;
                  return(
                    <button key={ds} onClick={()=>!isFut&&toggleLog(habit.id,ds)} title={ds} style={{
                      height:26,borderRadius:5,border:isTod?`2px solid ${habit.color}`:"none",
                      background:isDone?habit.color:isFut?T.bg:T.dim,opacity:isFut?0.3:1,cursor:isFut?"default":"pointer",transition:"background .15s"
                    }} onMouseEnter={e=>!isFut&&!isDone&&(e.currentTarget.style.background=habit.color+"55")} onMouseLeave={e=>!isDone&&(e.currentTarget.style.background=isFut?T.bg:T.dim)}/>
                  );
                })}
              </div>
              <div style={{marginTop:8}}><Bar2 value={rate} max={100} color={habit.color}/></div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PORTFOLIO
// ═══════════════════════════════════════════════════════════════════════════
const PORT_KEY="life_portfolio_v1";
const ATYPES=["国内株","米国株","投資信託","ETF","債券","暗号資産","現金"];
const ACOL={国内株:"#60a5fa",米国株:T.health,投資信託:T.finance,ETF:T.todo,債券:"#f472b6",暗号資産:"#f97316",現金:T.muted};

function PortfolioTab(){
  const [assets,setAssets]=useState([]);
  const [history,setHistory]=useState([]);
  const [form,setForm]=useState({name:"",type:"米国株",qty:"",avg:"",cur:"",memo:""});
  const [showAdd,setShowAdd]=useState(false); const [editId,setEditId]=useState(null);

  useEffect(()=>{try{const v=localStorage.getItem(PORT_KEY);if(v){const d=JSON.parse(v);setAssets(d.assets||[]);setHistory(d.history||[]);}}catch{};},[]);
  const save=(a,h)=>{try{localStorage.setItem(PORT_KEY,JSON.stringify({assets:a,history:h}));}catch{}};

  const commit=()=>{
    const{name,type,qty,avg,cur,memo}=form;
    if(!name||!qty||!avg||!cur)return;
    const asset={id:editId||Date.now(),name,type,qty:parseFloat(qty),avg:parseFloat(avg),cur:parseFloat(cur),memo,at:todayISO()};
    const a=[...assets.filter(x=>x.id!==editId),asset];
    const total=a.reduce((s,x)=>s+x.qty*x.cur,0);
    const h=[...history.slice(-29),{date:todayDisp(),total:Math.round(total)}];
    setAssets(a);setHistory(h);save(a,h);
    setForm({name:"",type:"米国株",qty:"",avg:"",cur:"",memo:""});setShowAdd(false);setEditId(null);
  };

  const updateCur=(id,val)=>{
    const a=assets.map(x=>x.id===id?{...x,cur:parseFloat(val)||x.cur}:x);
    const total=a.reduce((s,x)=>s+x.qty*x.cur,0);
    const h=[...history.slice(-29),{date:todayDisp(),total:Math.round(total)}];
    setAssets(a);setHistory(h);save(a,h);
  };

  const del=(id)=>{const a=assets.filter(x=>x.id!==id);save(a,history);setAssets(a);};
  const edit=(a)=>{setForm({name:a.name,type:a.type,qty:String(a.qty),avg:String(a.avg),cur:String(a.cur),memo:a.memo||""});setEditId(a.id);setShowAdd(true);};

  const totalCost=assets.reduce((s,x)=>s+x.qty*x.avg,0);
  const totalVal=assets.reduce((s,x)=>s+x.qty*x.cur,0);
  const pnl=totalVal-totalCost;
  const pnlPct=totalCost>0?((pnl/totalCost)*100).toFixed(2):0;

  const alloc={};assets.forEach(a=>{alloc[a.type]=(alloc[a.type]||0)+a.qty*a.cur;});
  const pie=Object.entries(alloc).map(([name,value])=>({name,value:Math.round(value)}));

  return(
    <div style={{padding:20}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:20}}>
        {[{l:"評価額",v:fmtYen(Math.round(totalVal)),c:T.portfolio},{l:"投資元本",v:fmtYen(Math.round(totalCost)),c:T.muted},{l:"含み損益",v:(pnl>=0?"+":"")+fmtYen(Math.round(pnl)),c:pnl>=0?T.health:T.danger},{l:"損益率",v:(pnlPct>=0?"+":"")+pnlPct+"%",c:pnlPct>=0?T.health:T.danger}].map(k=>(
          <Card key={k.l} accent={k.c}><Label color={k.c}>{k.l}</Label><div style={{fontSize:24,fontWeight:700,color:k.c,fontFamily:"'Space Mono',monospace"}}>{k.v}</div></Card>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:20}}>
        <Card accent={T.portfolio}><Label color={T.portfolio}>PORTFOLIO HISTORY</Label>
          {history.length>1?(
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={history}><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={T.portfolio} stopOpacity={.3}/><stop offset="95%" stopColor={T.portfolio} stopOpacity={0}/></linearGradient></defs>
                <XAxis dataKey="date" tick={{fill:T.muted,fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:T.muted,fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`${(v/10000).toFixed(0)}万`}/>
                <Tooltip contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,fontSize:12}} formatter={v=>fmtYen(v)}/>
                <Area type="monotone" dataKey="total" stroke={T.portfolio} strokeWidth={2} fill="url(#pg)" dot={{fill:T.portfolio,r:3}}/>
              </AreaChart>
            </ResponsiveContainer>
          ):<div style={{height:160,display:"flex",alignItems:"center",justifyContent:"center",color:T.muted,fontSize:13}}>資産を追加してください</div>}
        </Card>
        <Card accent={T.portfolio}><Label color={T.portfolio}>アセット配分</Label>
          {pie.length>0?(
            <ResponsiveContainer width="100%" height={130}><PieChart>
              <Pie data={pie} cx="50%" cy="50%" innerRadius={34} outerRadius={60} dataKey="value" paddingAngle={2}>
                {pie.map((e,i)=><Cell key={i} fill={ACOL[e.name]||T.muted}/>)}
              </Pie><Tooltip contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,fontSize:12}} formatter={v=>fmtYen(v)}/>
            </PieChart></ResponsiveContainer>
          ):<div style={{height:130,display:"flex",alignItems:"center",justifyContent:"center",color:T.muted,fontSize:13}}>データなし</div>}
          <div style={{display:"flex",flexWrap:"wrap",gap:4,marginTop:6}}>
            {pie.map(e=><span key={e.name} style={{fontSize:9,background:(ACOL[e.name]||T.muted)+"22",color:ACOL[e.name]||T.muted,padding:"2px 6px",borderRadius:99}}>{e.name} {totalVal>0?(e.value/totalVal*100).toFixed(0):"0"}%</span>)}
          </div>
        </Card>
      </div>
      <Card>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <Label>HOLDINGS</Label>
          <Btn onClick={()=>{setShowAdd(!showAdd);setEditId(null);setForm({name:"",type:"米国株",qty:"",avg:"",cur:"",memo:""});}} accent={T.portfolio} small outline>{showAdd?"閉じる":"＋ 銘柄追加"}</Btn>
        </div>
        {showAdd&&(
          <div style={{background:T.dim,borderRadius:12,padding:16,marginBottom:16}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:12}}>
              <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>銘柄名</div><input placeholder="NVDA" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={{width:"100%"}}/></div>
              <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>種別</div><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} style={{width:"100%"}}>{ATYPES.map(t=><option key={t}>{t}</option>)}</select></div>
              <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>メモ</div><input placeholder="S&P500連動" value={form.memo} onChange={e=>setForm({...form,memo:e.target.value})} style={{width:"100%"}}/></div>
              <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>数量</div><input type="number" placeholder="10" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} style={{width:"100%"}}/></div>
              <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>平均取得価格</div><input type="number" placeholder="500" value={form.avg} onChange={e=>setForm({...form,avg:e.target.value})} style={{width:"100%"}}/></div>
              <div><div style={{fontSize:11,color:T.muted,marginBottom:4}}>現在価格</div><input type="number" placeholder="600" value={form.cur} onChange={e=>setForm({...form,cur:e.target.value})} style={{width:"100%"}}/></div>
            </div>
            <Btn onClick={commit} accent={T.portfolio}>{editId?"更新する":"追加する"}</Btn>
          </div>
        )}
        {assets.length===0&&<div style={{color:T.muted,fontSize:13,textAlign:"center",padding:30}}>保有銘柄がありません</div>}
        {assets.length>0&&(
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr style={{borderBottom:`1px solid ${T.border}`}}>
              {["銘柄","種別","数量","取得価格","現在価格 (編集可)","評価額","損益","損益率",""].map(h=>(
                <th key={h} style={{fontSize:10,color:T.muted,padding:"6px 8px",textAlign:"right",fontFamily:"'Space Mono',monospace",whiteSpace:"nowrap"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {assets.map(a=>{
                const val=a.qty*a.cur; const cost=a.qty*a.avg; const pl=val-cost; const plp=cost>0?((pl/cost)*100).toFixed(2):0; const pos=pl>=0;
                return(
                  <tr key={a.id} onMouseEnter={e=>e.currentTarget.style.background=T.dim} onMouseLeave={e=>e.currentTarget.style.background=""} style={{borderBottom:`1px solid ${T.border}22`,transition:"background .15s"}}>
                    <td style={{padding:"10px 8px"}}><div style={{fontSize:13,fontWeight:600}}>{a.name}</div>{a.memo&&<div style={{fontSize:10,color:T.muted}}>{a.memo}</div>}</td>
                    <td style={{textAlign:"right"}}><span style={{fontSize:10,background:(ACOL[a.type]||T.muted)+"22",color:ACOL[a.type]||T.muted,padding:"2px 6px",borderRadius:99}}>{a.type}</span></td>
                    <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:13}}>{a.qty}</td>
                    <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:13,color:T.muted}}>{a.avg.toLocaleString()}</td>
                    <td style={{textAlign:"right",padding:"10px 8px"}}>
                      <input type="number" value={a.cur} onChange={e=>updateCur(a.id,e.target.value)} style={{width:90,textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:12,background:"transparent",border:`1px solid ${T.border}`,borderRadius:6,padding:"4px 8px"}}/>
                    </td>
                    <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:13,fontWeight:600}}>{fmtYen(Math.round(val))}</td>
                    <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:13,color:pos?T.health:T.danger,fontWeight:700}}>{pos?"+":""}{fmtYen(Math.round(pl))}</td>
                    <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:13,color:pos?T.health:T.danger}}>{plp>=0?"+":""}{plp}%</td>
                    <td style={{textAlign:"right",padding:"10px 8px"}}>
                      <button onClick={()=>edit(a)} style={{background:"none",border:"none",color:T.muted,fontSize:12,marginRight:6}}>✎</button>
                      <button onClick={()=>del(a.id)} style={{background:"none",border:"none",color:T.muted,fontSize:16}}>×</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot><tr style={{borderTop:`1px solid ${T.border}`}}>
              <td colSpan={5} style={{padding:"10px 8px",fontSize:13,fontWeight:700,color:T.portfolio,fontFamily:"'Space Mono',monospace"}}>TOTAL</td>
              <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:14,fontWeight:700,color:T.portfolio}}>{fmtYen(Math.round(totalVal))}</td>
              <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:14,fontWeight:700,color:pnl>=0?T.health:T.danger}}>{pnl>=0?"+":""}{fmtYen(Math.round(pnl))}</td>
              <td style={{textAlign:"right",fontFamily:"'Space Mono',monospace",fontSize:13,color:pnlPct>=0?T.health:T.danger}}>{pnlPct>=0?"+":""}{pnlPct}%</td>
              <td/>
            </tr></tfoot>
          </table>
        )}
      </Card>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// AI WEEKLY REPORT
// ═══════════════════════════════════════════════════════════════════════════
const RPT_KEY="life_report_v2";

function ReportTab(){
  const [report,setReport]=useState(null);
  const [loading,setLoading]=useState(false);
  const [lastDate,setLastDate]=useState(null);
  const [scores,setScores]=useState(null);

  useEffect(()=>{try{const v=localStorage.getItem(RPT_KEY);if(v){const d=JSON.parse(v);setReport(d.report);setLastDate(d.date);setScores(d.scores);}}catch{};},[]);

  const load=(key)=>{try{const v=localStorage.getItem(key);return v?JSON.parse(v):null;}catch{return null;}};

  const generate=async()=>{
    setLoading(true);
    const [todos,finance,habits,portfolio]=[load(TODO_KEY),load(FIN_KEY),load(HABIT_KEY),load(PORT_KEY)];

    const ti=todos||[]; const fe=finance?.entries||[];
    const hd=habits||{habits:[],logs:{}}; const pa=portfolio?.assets||[];

    const todayS=todayISO();
    const getStreak=(hid)=>{let s=0;const d=new Date();while(true){const k=`${hid}_${d.toISOString().slice(0,10)}`;if(hd.logs[k]){s++;d.setDate(d.getDate()-1);}else break;}return s;};

    const tScore=ti.length>0?Math.round(ti.filter(t=>t.done).length/ti.length*100):0;
    const fScore=Math.min(100,(fe.some(e=>e.type==="収入")?30:0)+(fe.some(e=>e.cat==="NISA")?40:0)+(fe.length>3?30:0));
    const habScore=hd.habits.length>0?Math.round(hd.habits.filter(h=>hd.logs[`${h.id}_${todayS}`]).length/hd.habits.length*100):0;
    const portScore=pa.length>0?Math.min(100,Math.max(0,50+((pa.reduce((s,a)=>s+a.qty*a.cur,0)-pa.reduce((s,a)=>s+a.qty*a.avg,0))/Math.max(pa.reduce((s,a)=>s+a.qty*a.avg,0),1)*100))):10;

    const sc=[{axis:"タスク",value:tScore},{axis:"家計",value:fScore},{axis:"習慣",value:habScore},{axis:"投資",value:portScore}];
    setScores(sc);

    const prompt=`あなたは優秀なパーソナルコーチです。以下のライフデータを分析し、日本語で週次レポートを作成してください。

## データ

### タスク
総数:${ti.length} / 完了:${ti.filter(t=>t.done).length} / 未完了:${ti.filter(t=>!t.done).length} / 高優先度未完了:${ti.filter(t=>!t.done&&t.pri==="高").length}

### 家計
収入:${fe.filter(e=>e.type==="収入").reduce((a,e)=>a+e.amount,0)}円 / 支出:${fe.filter(e=>e.type==="支出").reduce((a,e)=>a+e.amount,0)}円 / NISA:${fe.filter(e=>e.cat==="NISA").reduce((a,e)=>a+e.amount,0)}円

### 習慣トラッカー
${hd.habits.length>0?hd.habits.map(h=>`${h.name}:${getStreak(h.id)}日連続`).join(" / "):"データなし"}
本日完了:${hd.habits.filter(h=>hd.logs[`${h.id}_${todayS}`]).length}/${hd.habits.length}

### 投資ポートフォリオ
${pa.length>0?`銘柄数:${pa.length} / 評価額:${Math.round(pa.reduce((s,a)=>s+a.qty*a.cur,0))}円 / 含み損益:${Math.round(pa.reduce((s,a)=>s+a.qty*(a.cur-a.avg),0))}円`:"データなし"}

## スコア
タスク:${tScore} 家計:${fScore} 習慣:${habScore} 投資:${portScore} (各100点満点)

## 出力形式（Markdown、絵文字積極使用）

### 📊 今週のハイライト
（箇条書き3つ）

### 💪 よくできたこと
（具体的に2〜3点）

### 🎯 改善ポイント
（優先度順2〜3点＋具体的アクション）

### 💡 来週のフォーカス
（最重要テーマ1つ＋具体的行動3つ）

### 🤖 コーチからひとこと
（データを踏まえた鋭い洞察と励まし）`;

    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})
      });
      const json=await res.json();
      const text=json.content?.find(c=>c.type==="text")?.text||"生成に失敗しました。";
      const date=new Date().toLocaleDateString("ja-JP");
      setReport(text);setLastDate(date);
      try{localStorage.setItem(RPT_KEY,JSON.stringify({report:text,date,scores:sc}));}catch{}
    }catch(err){setReport("⚠️ レポート生成に失敗しました\n"+err.message);}
    setLoading(false);
  };

  const renderMd=(text)=>text.split("\n").map((line,i)=>{
    if(line.startsWith("### "))return<div key={i} style={{fontSize:15,fontWeight:700,color:T.report,marginTop:20,marginBottom:8}}>{line.slice(4)}</div>;
    if(line.startsWith("## "))return<div key={i} style={{fontSize:17,fontWeight:700,color:T.text,marginTop:24,marginBottom:10}}>{line.slice(3)}</div>;
    if(line.startsWith("- ")||line.startsWith("• "))return<div key={i} style={{fontSize:13,color:T.text,lineHeight:1.7,paddingLeft:14,position:"relative",marginBottom:4}}><span style={{position:"absolute",left:0,color:T.report}}>›</span>{line.slice(2)}</div>;
    if(line.trim()==="")return<div key={i} style={{height:6}}/>;
    return<div key={i} style={{fontSize:13,color:T.text,lineHeight:1.8,marginBottom:2}}>{line}</div>;
  });

  return(
    <div style={{padding:20}}>
      <Card accent={T.report} style={{marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:20}}>
          <div style={{flex:1}}>
            <Label color={T.report}>AI WEEKLY REPORT</Label>
            <div style={{fontSize:20,fontWeight:700}}>パーソナルAIコーチング</div>
            <div style={{fontSize:13,color:T.muted,marginTop:4}}>健康・タスク・家計・習慣・投資の全データをAIが統合分析します</div>
            {lastDate&&<div style={{fontSize:11,color:T.muted,marginTop:8,fontFamily:"'Space Mono',monospace"}}>最終生成: {lastDate}</div>}
          </div>
          <Btn onClick={generate} accent={T.report} disabled={loading}>
            {loading?<span className="blink">分析中<span>.</span><span>.</span><span>.</span></span>:"🤖 レポート生成"}
          </Btn>
        </div>
      </Card>

      {scores&&(
        <div style={{display:"grid",gridTemplateColumns:"280px 1fr",gap:16,marginBottom:20}}>
          <Card accent={T.report}>
            <Label color={T.report}>LIFE BALANCE</Label>
            <ResponsiveContainer width="100%" height={210}>
              <RadarChart data={scores}>
                <PolarGrid stroke={T.border}/>
                <PolarAngleAxis dataKey="axis" tick={{fill:T.muted,fontSize:12}}/>
                <Radar dataKey="value" stroke={T.report} fill={T.report} fillOpacity={0.2} dot={{fill:T.report,r:4}}/>
                <Tooltip contentStyle={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,fontSize:12}}/>
              </RadarChart>
            </ResponsiveContainer>
          </Card>
          <Card accent={T.report}>
            <Label color={T.report}>SCORE BREAKDOWN</Label>
            <div style={{display:"flex",flexDirection:"column",gap:14,marginTop:8}}>
              {scores.map(s=>{const c=s.value>=70?T.health:s.value>=40?T.finance:T.danger;return(
                <div key={s.axis}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                    <span style={{fontSize:13}}>{s.axis}</span>
                    <span style={{fontFamily:"'Space Mono',monospace",fontSize:13,color:c,fontWeight:700}}>{s.value}<span style={{fontSize:10,color:T.muted}}>/100</span></span>
                  </div>
                  <Bar2 value={s.value} max={100} color={c}/>
                </div>
              );})}
            </div>
          </Card>
        </div>
      )}

      {!report&&!loading&&(
        <Card style={{textAlign:"center",padding:60}}>
          <div style={{fontSize:48,marginBottom:16}}>📋</div>
          <div style={{color:T.muted,fontSize:15}}>「レポート生成」ボタンを押すと、AIがすべてのデータを分析します</div>
          <div style={{color:T.muted,fontSize:12,marginTop:8}}>各タブにデータを入力してから生成するとより詳細なレポートが作成されます</div>
        </Card>
      )}

      {loading&&(
        <Card style={{textAlign:"center",padding:60}}>
          <div style={{fontSize:40,marginBottom:16,display:"inline-block",animation:"spin 2s linear infinite"}}>⚙️</div>
          <div style={{color:T.report,fontSize:15,fontWeight:600}}>AIが全データを統合分析しています...</div>
          <div style={{color:T.muted,fontSize:12,marginTop:8}}>週次レポートを生成中</div>
        </Card>
      )}

      {report&&!loading&&(
        <Card accent={T.report}>
          <div style={{borderLeft:`3px solid ${T.report}`,paddingLeft:20}}>{renderMd(report)}</div>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// APP
// ═══════════════════════════════════════════════════════════════════════════
const TABS=[
  {id:"todo",label:"ToDo",icon:"✓",color:T.todo},
  {id:"finance",label:"家計",icon:"¥",color:T.finance},
  {id:"habits",label:"習慣",icon:"🔥",color:T.habit},
  {id:"portfolio",label:"投資",icon:"📈",color:T.portfolio},
  {id:"report",label:"AIレポート",icon:"🤖",color:T.report},
];

export default function App(){
  const [tab,setTab]=useState("todo");
  const [clock,setClock]=useState(new Date());
  useEffect(()=>{injectCSS();},[]);
  useEffect(()=>{const t=setInterval(()=>setClock(new Date()),1000);return()=>clearInterval(t);},[]);
  const active=TABS.find(t=>t.id===tab);
  return(
    <div style={{minHeight:"100vh",background:T.bg,fontFamily:"'Sora',sans-serif"}}>
      <div style={{background:T.surface,borderBottom:`1px solid ${T.border}`,padding:"0 18px",display:"flex",alignItems:"center",height:56,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginRight:28,flexShrink:0}}>
          <div style={{width:30,height:30,borderRadius:9,background:`linear-gradient(135deg,${T.health},${T.todo})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>⚡</div>
          <div>
            <div style={{fontSize:13,fontWeight:700,letterSpacing:"0.08em"}}>LIFE OS</div>
            <div style={{fontSize:8,color:T.muted,fontFamily:"'Space Mono',monospace",letterSpacing:"0.1em"}}>v2.0 · AI POWERED</div>
          </div>
        </div>
        <div style={{display:"flex",gap:2,overflow:"auto"}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setTab(t.id)} style={{background:tab===t.id?t.color+"18":"transparent",color:tab===t.id?t.color:T.muted,border:`1px solid ${tab===t.id?t.color+"55":"transparent"}`,borderRadius:7,padding:"5px 12px",fontSize:12,fontWeight:tab===t.id?600:400,display:"flex",alignItems:"center",gap:5,whiteSpace:"nowrap"}}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
        <div style={{marginLeft:"auto",textAlign:"right",flexShrink:0,paddingLeft:16}}>
          <div style={{fontSize:17,fontWeight:700,fontFamily:"'Space Mono',monospace",color:active.color,lineHeight:1}}>{clock.toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}</div>
          <div style={{fontSize:9,color:T.muted,fontFamily:"'Space Mono',monospace"}}>{clock.toLocaleDateString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",weekday:"short"})}</div>
        </div>
      </div>
      <div key={tab} style={{animation:"fadeUp .35s ease forwards"}}>
        {tab==="todo"&&<TodoTab/>}
        {tab==="finance"&&<FinanceTab/>}
        {tab==="habits"&&<HabitTab/>}
        {tab==="portfolio"&&<PortfolioTab/>}
        {tab==="report"&&<ReportTab/>}
      </div>
    </div>
  );
}
