import React from "react";

const MODELS = [
  { value: "gpt", label: "GPT (OpenAI)" },
  { value: "claude", label: "Claude (Anthropic)" },
  { value: "gemini", label: "Gemini (Google)" },
];

export default function ModelDropdown({ value, onChange }) {
  return (
    <div className="model-dropdown-wrap">
      <select
        className="model-dropdown"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {MODELS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>
    </div>
  );
}
