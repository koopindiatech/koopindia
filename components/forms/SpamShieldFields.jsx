"use client";

import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from "react";
import { ShieldCheck } from "lucide-react";
import {
  validateLeadSubmission,
  recordSuccessfulSubmission,
  EnquiryBlockedError,
} from "@/lib/spamGuard";

const emptySubscribe = () => () => {};
const useIsClient = () => useSyncExternalStore(emptySubscribe, () => true, () => false);

const makeMathPair = () => ({
  a: 2 + Math.floor(Math.random() * 7),
  b: 1 + Math.floor(Math.random() * 8),
});

export function useSpamShield({ requireMath = false } = {}) {
  const isClient = useIsClient();
  const [hpValue, setHpValue] = useState("");
  const [mathPair, setMathPair] = useState(makeMathPair);
  const [mathInput, setMathInput] = useState("");
  const openedAtRef = useRef(0);

  useEffect(() => {
    openedAtRef.current = Date.now();
  }, []);

  const resetShield = useCallback(() => {
    setHpValue("");
    setMathInput("");
    setMathPair(makeMathPair());
    openedAtRef.current = Date.now();
  }, []);

  const verifyBeforeSubmit = useCallback(
    (payload = {}, options = {}) => {
      const openedAt = openedAtRef.current;

      // 1. Hidden honeypot & sub-human submission speed
      if (String(hpValue).trim().length > 0) {
        return { ok: false, silentDrop: true, reason: "Submission blocked." };
      }
      if (openedAt > 0 && Date.now() - openedAt < (options.minDelayMs ?? 1500)) {
        return { ok: false, silentDrop: true, reason: "Please wait a moment before submitting." };
      }

      // 2. Human Math Check (stops automated form-filler bots that synthesize fake valid phones/emails)
      if (requireMath && isClient) {
        const trimmedAnswer = String(mathInput || "").trim();
        if (!trimmedAnswer) {
          return {
            ok: false,
            silentDrop: false,
            reason: `Please complete the quick security check: ${mathPair.a} + ${mathPair.b} = ?`,
          };
        }
        // Bots filling text/random strings into numeric math boxes get silently dropped
        if (!/^\d+$/.test(trimmedAnswer)) {
          return { ok: false, silentDrop: true, reason: "Invalid verification response." };
        }
        if (parseInt(trimmedAnswer, 10) !== mathPair.a + mathPair.b) {
          return {
            ok: false,
            silentDrop: false,
            reason: `Incorrect verification answer (${mathPair.a} + ${mathPair.b}). Please try again.`,
          };
        }
      }

      return validateLeadSubmission(
        { ...payload, _hp: hpValue, _formOpenedAt: openedAt },
        options
      );
    },
    [hpValue, isClient, mathInput, mathPair, requireMath]
  );

  const attachMeta = useCallback(
    (payload = {}) => ({
      ...payload,
      _hp: hpValue,
      _formOpenedAt: openedAtRef.current,
    }),
    [hpValue]
  );

  return {
    isClient,
    hpValue,
    setHpValue,
    mathPair,
    mathInput,
    setMathInput,
    resetShield,
    verifyBeforeSubmit,
    attachMeta,
    recordSuccess: recordSuccessfulSubmission,
    isBlockedError: (err) => err instanceof EnquiryBlockedError || err?.name === "EnquiryBlockedError",
  };
}

export function HoneypotField({ value, onChange }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-9999px",
        width: "1px",
        height: "1px",
        overflow: "hidden",
        opacity: 0,
        pointerEvents: "none",
      }}
    >
      <label>
        Leave this field empty
        <input
          type="text"
          name="companyWebsiteUrl"
          tabIndex={-1}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}

export function HumanMathCheck({ shield, dark = false, compact = false }) {
  if (!shield.isClient) return null;

  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-lg border ${
        compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-2 text-xs"
      } ${
        dark
          ? "bg-white/5 border-white/15 text-slate-200"
          : "bg-slate-50 border-slate-200 text-slate-700"
      }`}
    >
      <label className="flex items-center gap-1.5 font-semibold select-none">
        <ShieldCheck
          className={`flex-shrink-0 ${compact ? "w-3.5 h-3.5" : "w-4 h-4"} ${
            dark ? "text-orange-400" : "text-emerald-600"
          }`}
        />
        <span>
          Human Check:{" "}
          <strong className={dark ? "text-white" : "text-slate-900"}>
            {shield.mathPair.a} + {shield.mathPair.b} = ?
          </strong>
        </span>
      </label>
      <input
        type="text"
        inputMode="numeric"
        maxLength={3}
        placeholder="Ans"
        required
        value={shield.mathInput}
        onChange={(e) => shield.setMathInput(e.target.value.replace(/[^\d]/g, ""))}
        className={`text-center font-bold rounded-md border outline-none transition ${
          compact ? "w-14 py-1 text-xs" : "w-16 py-1 text-xs"
        } ${
          dark
            ? "bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:border-orange-400"
            : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:ring-1 focus:ring-orange-400/30"
        }`}
        aria-label={`Security check: What is ${shield.mathPair.a} plus ${shield.mathPair.b}`}
      />
    </div>
  );
}
