import styles from "./switch.module.css";

type SwitchProps = {
  label: string;
  hint?: string;
  isOn: boolean;
  isDisabled?: boolean;
  onChange: (isOn: boolean) => void;
};

/** Açma kapama düğmesi; satırın tamamına basılır. */
export function Switch({ label, hint, isOn, isDisabled, onChange }: SwitchProps) {
  return (
    <label className={styles.row}>
      <span>
        {label}
        {hint ? <small>{hint}</small> : null}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={isOn}
        disabled={isDisabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
