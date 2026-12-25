import { useState, useId } from "react";
import { ChevronDownIcon } from "@/shared/ui/Icons";
import { useTranslation } from "react-i18next";

interface SettingsInfoProps {
  location: string;
  theme: string;
  layout: string;
  posterSize: string;
  markers: string;
  coordinates: string;
}

export default function SettingsInfo({
  location,
  theme,
  layout,
  posterSize,
  markers,
  coordinates,
}: SettingsInfoProps) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const rows = [
    { label: t("poster.info.location"), value: location },
    { label: t("poster.info.theme"), value: theme },
    { label: t("poster.info.layout"), value: layout },
    { label: t("poster.info.posterSize"), value: posterSize },
    { label: t("poster.info.markers"), value: markers },
    { label: t("poster.info.coordinates"), value: coordinates },
  ];

  return (
    <section className="settings-info-card" data-expanded={expanded} aria-label={t("poster.info.ariaLabel")}>
      <div className="studio-summary-heading">
        <h2 className="settings-info-title">{t("poster.info.title")}</h2>
        <button className="studio-summary-toggle" type="button" aria-label={t("poster.info.title")} aria-expanded={expanded} aria-controls={detailsId} onClick={() => setExpanded(v => !v)}><ChevronDownIcon /></button>
      </div>
      <dl id={detailsId} className="settings-info-list">
        {rows.map((row) => (
          <div key={row.label} className="settings-info-row">
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
