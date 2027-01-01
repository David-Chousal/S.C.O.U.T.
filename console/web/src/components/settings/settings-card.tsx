import { useId, type ReactNode } from "react";

interface SettingsSectionProps {
  title: string;
  /** What this group is for, or the one fact that applies to all of it. */
  about?: ReactNode;
  /** The section's own key ("Add alert"). */
  action?: ReactNode;
  children: ReactNode;
}

/** One group of settings: its title and purpose on the left, one card of rows on the right
 * (stacked where the page is narrow). Every Settings tab is a stack of these. */
export function SettingsSection({ title, about, action, children }: SettingsSectionProps) {
  const id = useId();
  return (
    <section className="sc-setsection" aria-labelledby={id}>
      <div className="sc-setsection__head">
        <div className="sc-setsection__text">
          <h2 className="sc-setsection__title" id={id}>{title}</h2>
          {about && <p className="sc-help">{about}</p>}
        </div>
        {action}
      </div>
      <div className="sc-setcard">{children}</div>
    </section>
  );
}

interface SettingsRowProps {
  title: string;
  help?: ReactNode;
  /** The control's id: the title becomes its label, and the help gets `<id>-help` for aria-describedby. */
  htmlFor?: string;
  /** A short value or small control that stays beside the title on a phone. */
  inline?: boolean;
  /** The control, or the value when there is nothing to change. */
  children?: ReactNode;
}

/** One setting: what it is on the left, its control on the right (below it on a phone, unless inline). */
export function SettingsRow({ title, help, htmlFor, inline = false, children }: SettingsRowProps) {
  return (
    <div className={inline ? "sc-setrow sc-setrow--inline" : "sc-setrow"}>
      <div className="sc-setrow__text">
        {htmlFor ? <label className="sc-setrow__title" htmlFor={htmlFor}>{title}</label> : <span className="sc-setrow__title">{title}</span>}
        {help && <span className="sc-help" id={htmlFor && `${htmlFor}-help`}>{help}</span>}
      </div>
      {children && <div className="sc-setrow__control">{children}</div>}
    </div>
  );
}

interface SettingsSwitchProps {
  title: string;
  help?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

/** An on/off setting: the switch stays on the title's line at every width. */
export function SettingsSwitch({ title, help, checked, disabled, onChange }: SettingsSwitchProps) {
  const id = useId();
  return (
    <div className="sc-setrow sc-setrow--inline">
      <div className="sc-setrow__text">
        <label className="sc-setrow__title" htmlFor={id}>{title}</label>
        {help && <span className="sc-help" id={`${id}-help`}>{help}</span>}
      </div>
      <span className="sc-switch">
        <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} aria-describedby={help ? `${id}-help` : undefined}
          onChange={(event) => onChange(event.target.checked)} />
      </span>
    </div>
  );
}
