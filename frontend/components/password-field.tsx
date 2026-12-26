"use client";

import { useState } from "react";
import { Eye, EyeOff, Info } from "lucide-react";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
};

export function PasswordField({ id, label, value, onChange, error, autoComplete }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="field-control password-control">
        <input
          id={id}
          className={error ? "field-input has-error" : "field-input"}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          autoComplete={autoComplete}
        />
        <button className="password-toggle" type="button" onClick={() => setVisible((state) => !state)} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible}>
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {error ? <span className="field-error"><Info size={12} aria-hidden="true" /> {error}</span> : null}
    </div>
  );
}
