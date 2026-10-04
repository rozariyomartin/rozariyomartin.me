"use client";

import PacketTrace from "./PacketTrace";
import NmeaPlot from "./NmeaPlot";
import FieldDecoupling from "./FieldDecoupling";
import SignalFrame from "./SignalFrame";
import ZeroWidth from "./ZeroWidth";
import RotatingWheels from "./RotatingWheels";
import s from "./Artefact.module.css";

/**
 * Routes each writeup to the visual that explains its actual mechanism.
 * Where a bespoke diagram would be decoration rather than explanation, the
 * fallback renders the raw evidence instead — which is more honest and,
 * in practice, more interesting.
 */

type Kind =
  | "icmp"
  | "nmea"
  | "sstv"
  | "rgb"
  | "gf"
  | "ssti"
  | "reverse"
  | "sig"
  | "zw"
  | "wheels";

function Sstv() {
  return (
    <div className={s.chain}>
      {[
        ["help.eml", "headers and narrative — the email is a pointer, not the payload"],
        ["capture.pcap", "export HTTP objects to recover what was transferred"],
        ["status", "an SSTV transmission disguised as a status image"],
        ["QSSTV / RX-SSTV", "decode the transmission to leetspeak"],
        ["avatar.jpeg", "steghide, unlocked with the passphrase from the last stage"],
      ].map(([a, b], i) => (
        <div key={i} className={s.link}>
          <span className={`mono ${s.linkKey}`}>{a}</span>
          <span className={s.linkVal}>{b}</span>
        </div>
      ))}
    </div>
  );
}

function Ssti() {
  return (
    <div className={s.chain}>
      <div className={s.code}>
        <span className="mono s.codeLabel">payload</span>
        <code className={s.codeBody}>
          {"{{ ''._class.mro[1].subclasses()[122]"}
          <br />
          {"   .__init__.__globals__['builtins']['import_']('os')"}{" "}
          {"\n   .popen('ls').read() }}"}
        </code>
      </div>
      <div className={s.chainSteps}>
        {[
          "gobuster surfaces /page — unlinked, so nobody indexed it",
          "The page renders input through a template engine",
          "mro()[1] walks from a string to the object graph",
          "subclasses()[122] reaches a code-execution primitive",
          "popen runs it; the flag is sitting in a text file",
        ].map((t, i) => (
          <div key={i} className={s.chainStep}>
            <span className={`mono ${s.chainNum}`}>{String(i + 1).padStart(2, "0")}</span>
            <span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Reverse() {
  return (
    <div className={s.chain}>
      <div className={s.bytes}>
        {[
          { b: "FF", label: "JPEG end of image", hot: false },
          { b: "FF", label: "JPEG end of image", hot: false },
          { b: "D9", label: "end marker at offset 0", hot: true },
          { b: "…", label: "the rest of the file, reversed", hot: false },
        ].map((x, i) => (
          <span key={i} className={s.byte} data-hot={x.hot}>
            <span className="mono">{x.b}</span>
            <span className={s.byteLabel}>{x.label}</span>
          </span>
        ))}
      </div>
      <div className={s.note}>
        <p>
          A terminator at the very first byte is the tell. Reverse the whole
          file and a valid image appears — then look for a second{" "}
          <span className="mono">FFD9</span>, because there should only ever
          be one.
        </p>
      </div>
    </div>
  );
}

function Signal() {
  return (
    <div className={s.chain}>
      {[
        ["Capture", "Flipper Zero .sub declares Protocol: RAW at 433.92 MHz"],
        ["Decode", "RAW_Data is space-separated 8-bit binary, not timing data"],
        ["Read", "Binary decodes to an obfuscated Windows batch script"],
        ["Deobfuscate", "%var:~42,1% builds the commands one character at a time"],
        ["Decrypt", "A hex ciphertext and a plaintext key phrase fall out"],
      ].map(([k, v], i) => (
        <div key={i} className={s.link}>
          <span className={`mono ${s.linkKey}`}>{k}</span>
          <span className={s.linkVal}>{v}</span>
        </div>
      ))}
    </div>
  );
}

export default function Artefact({ kind }: { kind: Kind }) {
  switch (kind) {
    case "icmp":
      return <PacketTrace />;
    case "nmea":
      return <NmeaPlot />;
    case "gf":
      return <FieldDecoupling />;
    case "rgb":
      return <SignalFrame />;
    case "sstv":
      return <Sstv />;
    case "ssti":
      return <Ssti />;
    case "reverse":
      return <Reverse />;
    case "sig":
      return <Signal />;
    case "zw":
      return <ZeroWidth />;
    case "wheels":
      return <RotatingWheels />;
    default:
      return null;
  }
}
