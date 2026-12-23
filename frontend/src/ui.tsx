import { useState } from "react";
import { SOURCE_NOTE, gradeLabel, type Grade } from "./data";
import { badgeColor, badgeInitial, iconUrl } from "./makerIcons";
import { newPriceText, num } from "./helpers";

export function NumField(props: { label: string; unit: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="field">
      <span>{props.label}</span>
      <span className="inline">
        <input className="form-control"
          inputMode="decimal"
          value={props.value ?? ""}
          onChange={(e) => props.onChange(num(e.target.value))}
          aria-label={props.label}
        />
        <small className="text-nowrap">{props.unit}</small>
      </span>
    </label>
  );
}

export function MakerIcon({ name }: { name: string }) {
  const [failed, setFailed] = useState(false);
  const url = iconUrl(name, import.meta.env.BASE_URL);
  if (url && !failed) return <img className="micon" src={url} alt={name} onError={() => setFailed(true)} />;
  return (
    <span className="micon badge" style={{ background: badgeColor(name) }} role="img" aria-label={name}>
      {badgeInitial(name)}
    </span>
  );
}

export function GradeCard({ g, why }: { g: Grade; why: string[] }) {
  return (
    <li className="card card-body">
      <strong>
        <MakerIcon name={g.maker} />
        {gradeLabel(g)}
      </strong>
      {why.length > 0 && <div className="small text-success">合致: {why.join(" / ")}</div>}
      <div className="specs">
        {g.body}・{g.drive}・定員{g.seats}名・荷室{g.cargo === null ? "—" : `${g.cargo}L`}
        <br />
        {g.fuel}・{g.power}ps{g.torque === null ? "" : `・${g.torque}N・m`}・{g.weight}kg・地上高{g.clearance}mm{g.battery === null ? "" : `・電池${g.battery}kWh`}{g.evRange === null ? "" : `・EV${g.evRange}km`}
        <br />
        {g.length}×{g.width}×{g.height}mm・0-100km/h {g.accel === null ? "—" : `${g.accel}秒`}・{g.kmpl}km/L
        <br />
        新車 {newPriceText(g)}・発売 {g.release}
        <br />
        <span className="small text-body-secondary">{g.sourceNote ?? SOURCE_NOTE[g.source]}</span>
      </div>
    </li>
  );
}
