import React, { useState } from "react";

const AGENTS = [
  { id: "GG-BID", name: "GreenGrid Bidder", sector: "Renewables", subtitle: "Intraday bidding for wind/solar parks", risk: "High", tvl: 37.6, pnl12m: 18.1, sharpe: 1.55, price: 10.27, description: "Optimizes power market bids for wind/solar parks and shares revenue via tokens. Strategy: weather + grid signals, intraday market data, risk caps.", bullets: ["Signals: wind/solar forecast deltas, price spreads, imbalance fees", "Markets: CH/DE day-ahead & intraday auctions", "Settlement: T+1; window open 08:00–18:00 CET"] },
  { id: "AT-LLM", name: "AlphaTrade LLM", sector: "Equities", subtitle: "Momentum + LLM news parsing", risk: "Medium", tvl: 58.2, pnl12m: 14.8, sharpe: 1.42, price: 9.87, description: "Parses financial news with LLMs and combines signals with momentum filters for developed markets.", bullets: ["Signals: headline sentiment, novelty, momentum", "Universe: large/mid caps in developed markets", "Liquidity: subs/redemptions T+1"] },
];

export default function App() {
  const [route, setRoute] = useState("login"); // login | home | detail | buy | confirm | tracking
  const [user, setUser] = useState(null);
  const [selected, setSelected] = useState(AGENTS[0]);
  const [order, setOrder] = useState(null);

  const login = (name, pass) => {
    if (name.trim() === "Max Mustermann" && pass === "1234") {
      setUser({ name });
      setRoute("home");
    } else {
      alert("Wrong credentials. Use: Max Mustermann / 1234");
    }
  };

  const logout = () => { setUser(null); setRoute("login"); };

  return (
    <div className="min-h-screen">
      <Nav user={user} onLogout={logout} onHome={()=>setRoute("home")} onTracking={()=>setRoute("tracking")} />
      <main className="max-w-6xl mx-auto px-4 py-6">
        {route === "login" && <Login onLogin={login} />}
        {route === "home" && <Home agents={AGENTS} onSelect={(a)=>{setSelected(a); setRoute("detail");}} />}
        {route === "detail" && <Detail agent={selected} onBack={()=>setRoute("home")} onBuy={()=>setRoute("buy")} />}
        {route === "buy" && <Buy agent={selected} onCancel={()=>setRoute("detail")} onConfirm={(o)=>{setOrder(o); setRoute("confirm");}} />}
        {route === "confirm" && <Confirmation order={order} onClose={()=>setRoute("tracking")} />}
        {route === "tracking" && <Tracking order={order} />}
      </main>
      <Footer />
    </div>
  );
}

function Nav({ user, onLogout, onHome, onTracking }) {
  return (
    <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div onClick={onHome} className="cursor-pointer">
          <div className="font-semibold">PostFinance – Agent Marketplace</div>
          <div className="text-xs text-slate-500">Live demo</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <button onClick={onHome} className="px-3 py-1.5 rounded-xl border text-sm">Home</button>
              <button onClick={onTracking} className="px-3 py-1.5 rounded-xl border text-sm">Tracking</button>
              <div className="text-sm text-slate-600">Hi, {user.name}</div>
              <button onClick={onLogout} className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-sm">Log out</button>
            </>
          ) : (<div className="text-sm text-slate-600">Please log in</div>)}
        </div>
      </div>
    </header>
  );
}

function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border p-6 mt-8 shadow-sm">
      <div className="text-lg font-semibold mb-1">Log in</div>
      <div className="text-sm text-slate-600 mb-4">Use <span className="font-mono">Max Mustermann</span> / <span className="font-mono">1234</span></div>
      <div className="space-y-3">
        <div>
          <label className="text-sm text-slate-600">Username</label>
          <input value={name} onChange={(e)=>setName(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2" placeholder="Max Mustermann" />
        </div>
        <div>
          <label className="text-sm text-slate-600">Password</label>
          <input type="password" value={pass} onChange={(e)=>setPass(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2" placeholder="1234" />
        </div>
        <button onClick={()=>onLogin(name, pass)} className="w-full mt-2 px-3 py-2 rounded-xl bg-blue-600 text-white">Log in</button>
      </div>
    </div>
  );
}

function Stat({label, value}){ return (<div><div className="text-xs text-slate-500">{label}</div><div className="font-semibold">{value}</div></div>); }

function Home({ agents, onSelect }) {
  return (
    <div>
      <div className="mb-4">
        <div className="text-2xl font-semibold">Marketplace</div>
        <div className="text-slate-600">Choose an AI Agent (filter: Renewables, Equities)</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {agents.map((a) => (
          <div key={a.id} className="bg-white border rounded-2xl overflow-hidden">
            <div className="aspect-video bg-gradient-to-tr from-emerald-100 to-sky-100" />
            <div className="p-4 space-y-3">
              <div className="text-sm text-slate-500">{a.sector}</div>
              <div className="font-semibold">{a.name}</div>
              <div className="text-sm text-slate-600">{a.subtitle}</div>
              <div className="flex gap-6 pt-1">
                <Stat label="TVL" value={`CHF ${a.tvl}m`} />
                <Stat label="12M P&L" value={`+${a.pnl12m}%`} />
                <Stat label="Sharpe" value={a.sharpe} />
              </div>
              <button onClick={()=>onSelect(a)} className="w-full px-3 py-2 rounded-xl bg-slate-900 text-white">View</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Detail({ agent, onBack, onBuy }){
  return (
    <div className="bg-white border rounded-2xl overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="px-3 py-1.5 rounded-xl border text-sm">&larr; Back</button>
          <div>
            <div className="font-semibold">{agent.name}</div>
            <div className="text-sm text-slate-600">{agent.subtitle}</div>
          </div>
        </div>
        <div className="text-sm text-slate-600">Risk: <span className="font-medium">{agent.risk}</span></div>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-4">
          <div>
            <div className="text-sm text-slate-500 mb-1">Overview</div>
            <p className="text-slate-700">{agent.description}</p>
            <ul className="list-disc ml-5 mt-2 text-slate-700">
              {agent.bullets.map((b,i)=>(<li key={i}>{b}</li>))}
            </ul>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Card><Stat label="TVL" value={`CHF ${agent.tvl}m`} /></Card>
            <Card><Stat label="12M P&L" value={`+${agent.pnl12m}%`} /></Card>
            <Card><Stat label="Sharpe" value={agent.sharpe} /></Card>
          </div>
        </div>
        <div className="space-y-3">
          <Card>
            <div className="text-sm text-slate-500">Token price</div>
            <div className="text-2xl font-semibold">CHF {agent.price.toFixed(2)}</div>
          </Card>
          <button onClick={onBuy} className="w-full px-3 py-2 rounded-xl bg-blue-600 text-white">Buy Agent</button>
        </div>
      </div>
    </div>
  )
}

function Card({children}){ return <div className="border rounded-2xl p-4">{children}</div> }

function Buy({agent, onCancel, onConfirm}){
  const [amount, setAmount] = useState(5000);
  const tokenQty = amount / agent.price;
  const fee = Math.round(amount * 0.005 * 100)/100;
  const total = Math.round((amount + fee) * 100)/100;

  const confirm = () => {
    onConfirm({
      id: "ORD-" + Math.floor(Math.random()*1e6).toString().padStart(6,"0"),
      agentId: agent.id,
      agentName: agent.name,
      amount,
      price: agent.price,
      qty: tokenQty,
      fee,
      total,
      status: "Pending",
      timeline: [
        { t: "Now", s: "Order received" },
        { t: "+5s", s: "KYC/account checks (simulated)" },
        { t: "T+1", s: "Settlement window" },
        { t: "T+1", s: "Tokens credited to custody" },
      ]
    })
  }

  return (
    <div className="max-w-xl mx-auto bg-white border rounded-2xl p-6">
      <div className="text-lg font-semibold">Buy {agent.name}</div>
      <div className="text-sm text-slate-600 mb-4">{agent.subtitle}</div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-slate-600">Amount (CHF)</label>
          <input type="number" value={amount} onChange={(e)=>setAmount(Number(e.target.value))} className="mt-1 w-full border rounded-xl px-3 py-2" />
        </div>
        <div>
          <label className="text-sm text-slate-600">Token price</label>
          <input disabled value={`CHF ${agent.price.toFixed(2)}`} className="mt-1 w-full border rounded-xl px-3 py-2 bg-slate-50" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <Card><Stat label="Estimated qty" value={`${tokenQty.toFixed(2)} tokens`} /></Card>
        <Card><Stat label="Entry fee (0.5%)" value={`CHF ${fee.toFixed(2)}`} /></Card>
      </div>

      <div className="mt-4 p-4 border rounded-2xl bg-slate-50">
        <div className="text-sm text-slate-600">Total cash used today</div>
        <div className="text-xl font-semibold">CHF {total.toFixed(2)}</div>
      </div>

      <div className="flex gap-2 mt-4">
        <button onClick={onCancel} className="px-3 py-2 rounded-xl border">Cancel</button>
        <button onClick={confirm} className="px-3 py-2 rounded-xl bg-slate-900 text-white">Confirm Buy</button>
      </div>

      <p className="text-xs text-slate-500 mt-4">
        I confirm my suitability questionnaire is up to date and accept the Terms & Risk disclosure. Settlement T+1; tokens are credited to custody. Secondary market trading available during the window.
      </p>
    </div>
  )
}

function Confirmation({order, onClose}){
  if(!order) return null;
  return (
    <div className="max-w-xl mx-auto bg-white border rounded-2xl p-6 text-center">
      <div className="text-2xl font-semibold mb-1">Order placed</div>
      <div className="text-sm text-slate-600 mb-4">#{order.id}</div>
      <div className="grid grid-cols-2 gap-4 text-left">
        <Card><Stat label="Agent" value={order.agentName} /></Card>
        <Card><Stat label="Amount" value={`CHF ${order.amount.toFixed(2)}`} /></Card>
        <Card><Stat label="Est. qty" value={`${order.qty.toFixed(2)} tokens`} /></Card>
        <Card><Stat label="Fee" value={`CHF ${order.fee.toFixed(2)}`} /></Card>
        <Card><Stat label="Total" value={`CHF ${order.total.toFixed(2)}`} /></Card>
        <Card><Stat label="Status" value={order.status} /></Card>
      </div>
      <button onClick={onClose} className="mt-6 px-4 py-2 rounded-xl bg-blue-600 text-white">Go to Tracking</button>
    </div>
  )
}

function Tracking({order}){
  return (
    <div className="bg-white border rounded-2xl p-6">
      <div className="text-lg font-semibold mb-1">Tracking</div>
      <div className="text-sm text-slate-600 mb-4">Latest order and lifecycle</div>

      {!order ? (
        <div className="text-sm text-slate-600">No orders yet. Buy any agent to see status updates.</div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Card><Stat label="Order ID" value={order.id} /></Card>
            <Card><Stat label="Agent" value={order.agentName} /></Card>
            <Card><Stat label="Amount" value={`CHF ${order.amount.toFixed(2)}`} /></Card>
          </div>
          <div className="mt-2">
            <div className="text-sm font-medium mb-2">Lifecycle</div>
            <ol className="list-decimal ml-5 space-y-2">
              {order.timeline.map((x,i)=>(<li key={i} className="text-slate-700">{x.t} — {x.s}</li>))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}

function Footer(){ return (<footer className="text-xs text-center text-slate-500 py-8">© 2025 PostFinance · Demo only · Not investment advice</footer>); }
