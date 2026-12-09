import { useEffect, useState } from "react";
import { PLANS, OVER_SECONDS, price, money, fmt, when } from "../storage";
import PayModel from "./PayModel.jsx";

// Padlock: the shackle lifts when open
const LockIcon = ({ open, red }) => {
  const c = red ? "stop" : open ? "go" : "ink";
  const stroke = { go: "stroke-go", stop: "stroke-stop", ink: "stroke-ink" }[c];
  const fill = { go: "fill-go", stop: "fill-stop", ink: "fill-ink" }[c];
  return (
    <svg viewBox="0 0 80 96" className="mx-auto w-[72px]" aria-hidden="true">
      <path
        d="M22 44V28a18 18 0 0 1 36 0v16"
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        className={`origin-[22px_44px] transition-transform duration-500 ${
          open ? "-translate-y-3.5 -rotate-[28deg]" : ""
        } ${stroke}`}
      />
      <rect x="8" y="42" width="64" height="48" rx="10" className={fill} />
      <circle cx="40" cy="62" r="6" fill="#fff" />
      <rect x="37" y="64" width="6" height="14" rx="3" fill="#fff" />
    </svg>
  );
};

// the four plan buttons (first page and "Add more time")
const Plans = ({ lock, prefix = "", onPick }) => {
  return (
    <div className="mt-3.5 grid grid-cols-2 gap-2.5">
      {PLANS.map((p) => (
        <button key={p.mins} className="plan" onClick={() => onPick(p)}>
          <b>
            {prefix}
            {p.label}
          </b>
          <span className="text-lg font-bold text-brass">
            {money(price(lock, p))}
          </span>
        </button>
      ))}
    </div>
  );
};

const LockPage = ({ lock, store, onBack }) => {
  const s = store.sessions[lock.id]; // session of THIS lock (undefined if none)
  const [now, setNow] = useState(Date.now());
  const [pay, setPay] = useState(null); // { plan, extend }

  // 1) Clock ticks every second
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // 2) Which screen?
  const left = s ? Math.max(0, s.endAt - now) : 0;
  const active = left > 0;
  const timeOver = !!s && !active;
  const sinceEnd = s ? now - s.endAt : 0;
  const secsBack = Math.max(
    0,
    Math.ceil((OVER_SECONDS * 1000 - sinceEnd) / 1000),
  );

  // 3) Time ended - force lock to shut
  useEffect(() => {
    if (timeOver && !s.locked) store.setLocked(lock.id, true);
  }, [timeOver]);

  // 4) 10 s after the end - delete the sessions, back to the scan page
  useEffect(() => {
    if (timeOver && sinceEnd >= OVER_SECONDS * 1000) {
      store.clear(lock.id);
      onBack();
    }
  }, [now]);

  const toggle = () => {
    if (Date.now() >= s.endAt) return; // never open after time is over
    store.setLocked(lock.id, !s.locked);
  };

  const onPaid = (method) => {
    if (pay.extend) store.addTime(lock, pay.plan, method);
    else store.start(lock, pay.plan, method);
    setPay(null);
  };

  const pct = s ? Math.min(100, (left / (s.mins * 60000)) * 100) : 0;
  const row = "flex justify-between gap-3 border-b border-line py-2.5 text-sm";
  const big =
    "text-[clamp(2.6rem,14vw,3.8rem)] font-bold leading-[1.1] [font-variant-numeric:tabular-nums]";

  return (
    <div className="mx-auto grid max-w-[440px] gap-3">
      <button
        className="text-left text-sm text-muted underline"
        onClick={onBack}
      >
        ← Back to scan page
      </button>
      <p className="text-center text-muted">{lock.name}</p>

      {/* SCREEN 1: no session -> choose plan and pay */}
      {!s && (
        <div className="card">
          <h2 className="text-xl font-bold">How long do you need it?</h2>
          <p className="text-muted">
            {money(lock.rate)} per hour. Lock and unlock as often as you want
            during your time.
          </p>
          <Plans
            lock={lock}
            onPick={(plan) => setPay({ plan, extend: false })}
          />
        </div>
      )}

      {/* SCREEN 2: paid, time left -> the form */}
      {active && (
        <div className="card text-center">
          <LockIcon open={!s.locked} />
          <div className="my-1 font-semibold text-muted">
            {s.locked ? "Locked" : "Unlocked"}
          </div>
          <div role="timer" className={big + " text-brass"}>
            {fmt(left)}
          </div>
          <div className="mb-1.5 mt-3 h-2 overflow-hidden rounded-full bg-line">
            <i
              className="block h-full bg-brass transition-[width] duration-1000 ease-linear"
              style={{ width: pct + "%" }}
            />
          </div>
          <p className="text-muted">Time left · ends {when(s.endAt)}</p>
          <button
            className={`btn btn-big text-white ${
              s.locked ? "!bg-go" : "!bg-stop"
            }`}
            onClick={toggle}
          >
            {s.locked ? "Unlock" : "Lock"}
          </button>
          <dl className="mt-4 border-t border-line text-left">
            <div className={row}>
              <dt className="text-muted">Session ID</dt>
              <dd className="break-all text-right font-semibold">{s.id}</dd>
            </div>
            <div className={row}>
              <dt className="text-muted">Amount paid</dt>
              <dd className="font-semibold">{money(s.amount)}</dd>
            </div>
            <div className={row}>
              <dt className="text-muted">Payment</dt>
              <dd className="break-all text-right font-semibold">
                {s.method} · {s.payId}
              </dd>
            </div>
            <div className={row}>
              <dt className="text-muted">Started</dt>
              <dd className="font-semibold">{when(s.startAt)}</dd>
            </div>
          </dl>
          <details className="mt-3.5 text-left">
            <summary className="cursor-pointer font-semibold">
              Add more time
            </summary>
            <Plans
              lock={lock}
              prefix="+"
              onPick={(plan) => setPay({ plan, extend: true })}
            />
          </details>
        </div>
      )}

      {/* SCREEN 3: time over -> only the timer */}
      {timeOver && (
        <div className="card text-center">
          <LockIcon open={false} red />
          <div className="my-1 font-semibold text-muted">Time over</div>
          <div className={big + " text-stop"}>{fmt(0)}</div>
          <p className="mt-2 text-muted">
            Session {s.id} ended. This lock can’t be opened until you pay again.
            Back to the scan page in {secsBack}s.
          </p>
        </div>
      )}

      {pay && (
        <PayModel
          plan={pay.plan}
          amount={price(lock, pay.plan)}
          onClose={() => setPay(null)}
          onPaid={onPaid}
        />
      )}
    </div>
  );
};

export default LockPage;
