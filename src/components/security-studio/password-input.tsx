"use client";

import { useState, useMemo } from "react";
import { Eye, EyeOff, Sparkles, Copy, Check, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  showStrength?: boolean;
  generateButton?: boolean;
  confirmMatch?: string; // if provided, show match indicator
  autoComplete?: string;
};

function scorePassword(pw: string): { score: number; label: string; color: string; bar: string } {
  if (!pw) return { score: 0, label: "Empty", color: "text-muted-foreground", bar: "bg-muted" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (pw.length >= 16) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length >= 20) score++;

  if (score <= 2) return { score: 1, label: "Weak", color: "text-red-600", bar: "bg-red-500" };
  if (score <= 4) return { score: 2, label: "Fair", color: "text-amber-600", bar: "bg-amber-500" };
  if (score <= 6) return { score: 3, label: "Strong", color: "text-emerald-600", bar: "bg-emerald-500" };
  return { score: 4, label: "Excellent", color: "text-emerald-700", bar: "bg-emerald-600" };
}

function generateStrongPassword(length = 18): string {
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const symbols = "!@#$%^&*-_=+";
  const all = lower + upper + digits + symbols;
  // Guarantee one of each
  const must = [
    lower[Math.floor(Math.random() * lower.length)],
    upper[Math.floor(Math.random() * upper.length)],
    digits[Math.floor(Math.random() * digits.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ];
  const rest: string[] = [];
  for (let i = 0; i < length - must.length; i++) {
    rest.push(all[Math.floor(Math.random() * all.length)]);
  }
  const arr = [...must, ...rest];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

export function PasswordInput({
  value, onChange, placeholder = "Enter password",
  disabled, showStrength = true, generateButton = true,
  confirmMatch, autoComplete = "new-password",
}: Props) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const strength = useMemo(() => scorePassword(value), [value]);
  const matchOk = confirmMatch === undefined || value === confirmMatch;
  const matchDiff = confirmMatch !== undefined && confirmMatch.length > 0 && !matchOk;

  const copyToClipboard = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* ignore */ }
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          spellCheck={false}
          className={cn(
            "h-10 pr-20 font-mono text-sm",
            matchDiff && "border-destructive focus:border-destructive focus:ring-destructive/20"
          )}
        />
        <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
  <TooltipProvider delay={300}>
    {value && (
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={copyToClipboard}
              disabled={disabled}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
              aria-label="Copy password"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          }
        />
        <TooltipContent side="top">
          {copied ? "Copied!" : "Copy"}
        </TooltipContent>
      </Tooltip>
    )}

    {generateButton && (
      <Tooltip>
        <TooltipTrigger
          render={
            <button
              type="button"
              onClick={() => onChange(generateStrongPassword())}
              disabled={disabled}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:opacity-40"
              aria-label="Generate password"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </button>
          }
        />
        <TooltipContent side="top">Generate strong password</TooltipContent>
      </Tooltip>
    )}
  </TooltipProvider>

  <button
    type="button"
    onClick={() => setVisible((v) => !v)}
    disabled={disabled}
    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
    aria-label={visible ? "Hide password" : "Show password"}
    tabIndex={-1}
  >
    {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
  </button>
</div>

      </div>

      {showStrength && value && (
        <div className="flex items-center gap-2">
          <div className="flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className={cn("h-1 rounded-full transition-all duration-300", strength.bar)}
              style={{ width: `${(strength.score / 4) * 100}%` }}
            />
          </div>
          <span className={cn("shrink-0 text-[10px] font-semibold", strength.color)}>
            {strength.label}
          </span>
        </div>
      )}

      {matchDiff && (
        <p className="flex items-center gap-1 text-[10px] font-medium text-destructive">
          <AlertCircle className="h-3 w-3" /> Passwords don&apos;t match
        </p>
      )}
    </div>
  );
}