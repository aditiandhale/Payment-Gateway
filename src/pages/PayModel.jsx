import { useState } from "react";
import { money } from "../storage";

const METHODS = ["UPI", "Card", "Net banking"];
const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank"];
const label = "flex min-w-0 flex-col gap-1 text-sm text-muted"; // min-w-0 stops sideways overflow

const PayModel = ({ plan, amount, onClose, onPaid }) => {
  const [m, setM] = useState("UPI");
  const [f, setF] = useState({
    upi: "",
    card: "",
    exp: "",
    cvv: "",
    bank: BANKS[0],
  });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });


  const validate = () => {
    if (m === "UPI" && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(f.upi))
      return "Enter a valid UPI ID, like name@bank.";
    if (m === "Card") {
      if (f.card.replace(/\s/g, "").length !== 16)
        return "Card number must be 16 digits.";
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp))
        return "Expiry must look like 08/28.";
      if (!/^\d{3}$/.test(f.cvv)) return "CVV must be 3 digits.";
    }
    return "";
  };

  const submit = (e) => {
    e.preventDefault();
    const v = validate();
    setErr(v);
    if (v) return;
    setBusy(true);
    setTimeout(() => onPaid(m), 1400); // simulated gateway response
  };

  return (
    <div
      className="fixed inset-0 z-10 flex items-end justify-center bg-black/60 sm:items-center"
      onClick={() => !busy && onClose()}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="flex max-h-[92vh] w-full max-w-md flex-col gap-2.5 overflow-y-auto overflow-x-hidden rounded-t-3xl bg-card p-5 sm:rounded-3xl"
      >
        <h2 className="text-xl font-bold">Pay {money(amount)}</h2>
        <p className="text-muted">{plan.label} of lock time</p>

        <div className="flex gap-1.5">
          {METHODS.map((x) => (
            <button
              type="button"
              key={x}
              onClick={() => {
                setM(x);
                setErr("");
              }}
              className={`min-w-0 flex-1 whitespace-nowrap rounded-xl border border-line px-1 py-2 text-sm ${
                m === x ? "bg-ink text-paper" : "text-ink"
              }`}
            >
              {x}
            </button>
          ))}
        </div>

        {m === "UPI" && (
          <label className={label}>
            UPI ID
            <input
              className="field"
              value={f.upi}
              onChange={set("upi")}
              placeholder="name@bank"
              autoComplete="off"
            />
          </label>
        )}
        {m === "Card" && (
          <>
            <label className={label}>
              Card number
              <input
                className="field"
                inputMode="numeric"
                value={f.card}
                onChange={set("card")}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className={label}>
                Expiry
                <input
                  className="field"
                  value={f.exp}
                  onChange={set("exp")}
                  placeholder="MM/YY"
                  maxLength={5}
                />
              </label>
              <label className={label}>
                CVV
                <input
                  className="field"
                  type="password"
                  inputMode="numeric"
                  value={f.cvv}
                  onChange={set("cvv")}
                  maxLength={3}
                />
              </label>
            </div>
          </>
        )}
        {m === "Net banking" && (
          <label className={label}>
            Bank
            <select className="field" value={f.bank} onChange={set("bank")}>
              {BANKS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        )}

        {err && (
          <p role="alert" className="text-sm text-stop">
            {err}
          </p>
        )}
        <button className="btn btn-big !bg-go !text-white" disabled={busy}>
          {busy ? "Processing…" : `Pay ${money(amount)}`}
        </button>
        <button
          type="button"
          className="text-muted underline"
          disabled={busy}
          onClick={onClose}
        >
          Cancel
        </button>
        <p className="text-xs text-muted">Demo gateway: no real money moves.</p>
      </form>
    </div>
  );
};

export default PayModel;
