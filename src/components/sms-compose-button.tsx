"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { buildSmsDeepLinks } from "@/lib/cfg-sms";

function isAppleMobile() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
}

function isAndroid() {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent || "");
}

/** Real <a> click — more reliable than location.assign on mobile browsers. */
function launchUri(href: string) {
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.setAttribute("rel", "noopener");
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  window.setTimeout(() => anchor.remove(), 0);
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Opens native Messages for CFG SMS.
 * Budget Androids (e.g. Philips) often fail if number+body are both in the URI —
 * so Android opens the chat with the number only and copies CFG for paste.
 */
export function SmsComposeButton({
  simNumber,
  body,
  label,
  copyLabel,
  copyNumberLabel,
  copiedLabel,
  pasteHint,
  className = "",
}: {
  simNumber: string;
  body: string;
  label: string;
  copyLabel: string;
  copyNumberLabel: string;
  copiedLabel: string;
  pasteHint: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const links = buildSmsDeepLinks(simNumber, body);

  function flashCopied() {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  async function openSms() {
    if (!links.to) return;

    if (isAppleMobile()) {
      // iOS accepts number + body in the URI.
      launchUri(links.ios);
      return;
    }

    // Android (incl. Philips): open conversation with NUMBER ONLY, CFG already on clipboard.
    const ok = await writeClipboard(body);
    if (ok) {
      flashCopied();
      setHint(pasteHint);
      window.setTimeout(() => setHint(null), 8000);
    }

    // Number-only URIs — do not append ?body= (breaks many OEM SMS apps).
    launchUri(`smsto:${links.to}`);
    window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        launchUri(`sms:${links.to}`);
      }
    }, 500);
  }

  async function copyCfg() {
    const ok = await writeClipboard(body);
    if (ok) flashCopied();
  }

  async function copyNumber() {
    if (!links.to) return;
    const ok = await writeClipboard(links.to);
    if (ok) flashCopied();
  }

  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      {links.to ? (
        <p className="break-all text-[12.5px] text-[var(--text-muted)]">
          TTGO SIM: <span className="font-semibold text-[var(--text)]">{links.to}</span>
        </p>
      ) : null}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button
          type="button"
          variant="primary"
          className="w-full sm:w-auto"
          onClick={openSms}
          disabled={!links.to}
        >
          {label}
        </Button>
        <Button type="button" variant="secondary" className="w-full sm:w-auto" onClick={copyCfg}>
          {copied && !hint ? copiedLabel : copyLabel}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full sm:w-auto"
          onClick={copyNumber}
          disabled={!links.to}
        >
          {copyNumberLabel}
        </Button>
      </div>
      {hint ? <p className="text-[13px] font-medium text-[var(--accent)]">{hint}</p> : null}
      {isAndroid() ? (
        <p className="text-[12px] text-[var(--text-faint)]">{pasteHint}</p>
      ) : null}
    </div>
  );
}
