import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

export default function FormField({
  label,
  name,
  as = "input",
  type = "text",
  error,
  hint,
  prefix,
  isOptional = false,
  className = "",
  children,
  ...inputProps
}) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPasswordField = as === "input" && type === "password";
  const inputType = isPasswordField && isPasswordVisible ? "text" : type;
  const describedBy = [hint && !error && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  const sharedProps = {
    id: inputId,
    name,
    className: "form-field__input",
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy,
    ...inputProps,
  };

  const controlClassName = [
    "form-field__control",
    prefix && "form-field__control--prefixed",
    isPasswordField && "form-field__control--toggle",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`form-field ${className}`.trim()}>
      <label className="form-field__label" htmlFor={inputId}>
        {label}
        {isOptional && <span className="form-field__optional">(optional)</span>}
      </label>
      <div className={controlClassName}>
        {prefix && (
          <span className="form-field__prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        {as === "select" && <select {...sharedProps}>{children}</select>}
        {as === "textarea" && <textarea {...sharedProps} />}
        {as === "input" && <input type={inputType} {...sharedProps} />}
        {isPasswordField && (
          <button
            type="button"
            className="form-field__toggle"
            onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            aria-pressed={isPasswordVisible}
          >
            {isPasswordVisible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={hintId} className="form-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="form-field__error">
          {error}
        </p>
      )}
    </div>
  );
}
