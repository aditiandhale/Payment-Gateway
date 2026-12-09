import { useState } from "react";
import FakeQR from "../FakeQR";

const ScanPage = ({ onScan }) => {
  const [scanning, setScanning] = useState(false);

  const scan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      onScan();
    }, 1200);
  };

  return (
    <div className="mx-auto grid max-w-[440px] gap-3.5">
      <section className="pt-3">
        <h1 className="my-1 text-[clamp(1.6rem,4.5vw,2.4rem)] font-bold leading-tight">
          Scan the Qr code on the lock
        </h1>
        <p className="text-muted">
          Demo: tap scan to pretend your phone read the code.
        </p>
      </section>

      <div className="relative mx-auto w-[220px] overflow-hidden rounded-[18px] border-[3px] border-brass bg-white p-4 leading-[0]">
        <FakeQR />
        {scanning && (
          <i className="absolute inset-x-0 top-0 h-1 animate-sweep bg-go shadow-[0_0_12px_var(--go)]" />
        )}
      </div>

      <p className="text-center text-muted">
        {scanning ? "Scanning…" : "Point your camera at the code on the lock"}
      </p>

      <button
        className="btn btn-big !mt-0 !bg-go !text-white"
        onClick={scan}
        disabled={scanning}
      >
        {scanning ? "Scanning..." : "Scan QR Code"}
      </button>
    </div>
  );
};

export default ScanPage;
