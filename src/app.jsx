import { useState } from "react";
import { LOCKS, OVER_SECONDS, useStore } from "./storage";
import ScanPage from "./pages/ScanPage";
import LockPage from "./pages/LockPage";

const CUR = "timelock_current_v1";
const readCur = () => {
  try {
    return localStorage.getItem(CUR);
  } catch {
    return null;
  }
};

const writeCur = (id) => {
  try {
    id ? localStorage.setItem(CUR, id) : localStorage.removeItem(CUR);
  } catch {}
};

const App = () => {
  const store = useStore();
  const [lockId, setLockIdState] = useState(readCur);
  const setLockId = (id) => {
    writeCur(id);
    setLockIdState(id);
  };
  const lock = LOCKS.find((l) => l.id === lockId);

  const onScan = () => {
    const isBusy = (l) =>
      store.sessions[l.id] && store.sessions[l.id].endAt > Date.now();
    const target = LOCKS.find((l) => !isBusy(l)) || LOCKS[0];
    const s = store.sessions[target.id];
    if (s && Date.now() > s.endAt + OVER_SECONDS * 1000) store.clear(target.id);
    setLockId(target.id);
  };

  return (
    <>
      <header className="mx-auto flex max-w-4xl items-center px-4 py-3.5">
        <span className="flex items-center gap-2 font-bold">
          <span className="h-3.5 w-3.5 rounded-full border-4 border-brass" />
          Payment Gateway
        </span>
      </header>
      <main className="mx-auto max-w-4xl px-4 pb-12 pt-5">
        {lock ? (
          <LockPage lock={lock} store={store} onBack={() => setLockId(null)} />
        ) : (
          <ScanPage onScan={onScan} />
        )}
      </main>
    </>
  );
};

export default App;
