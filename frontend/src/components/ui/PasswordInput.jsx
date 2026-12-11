import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({
  register,
  name,
  placeholder,
  autoComplete,
  leftIcon = null,
  inputClassName = "input pr-10",
  toggleClassName = "text-slate-400 hover:text-slate-600",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2">
          {leftIcon}
        </span>
      )}
      <input
        className={inputClassName}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        {...register(name)}
      />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setVisible((v) => !v)}
        className={`absolute right-3.5 top-1/2 z-10 -translate-y-1/2 transition-colors ${toggleClassName}`}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}
