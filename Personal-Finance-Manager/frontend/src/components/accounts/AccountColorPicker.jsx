import { Check } from "lucide-react";
import { ACCOUNT_COLORS } from "../../constants/finance.js";

export default function AccountColorPicker({ value, onChange, error }) {
  return (
    <fieldset className="account-color-picker">
      <legend className="form-field__label">Card color</legend>
      <div className="account-color-picker__options">
        {ACCOUNT_COLORS.map((color) => (
          <label key={color.value} className="account-color-picker__option">
            <input
              type="radio"
              name="color"
              value={color.value}
              checked={value === color.value}
              onChange={onChange}
              className="visually-hidden"
            />
            <span className={`account-color-picker__swatch account-card--${color.value}`} aria-hidden="true">
              <Check />
            </span>
            <span className="visually-hidden">{color.label}</span>
          </label>
        ))}
      </div>
      {error && <p className="form-field__error">{error}</p>}
    </fieldset>
  );
}
