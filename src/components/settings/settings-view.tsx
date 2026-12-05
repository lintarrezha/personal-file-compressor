"use client";

import type { ReactNode } from "react";
import { ConfirmButton } from "@/components/common/confirm-button";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { SliderField } from "@/components/ui/slider-field";
import {
  IMAGE_FORMAT_OPTIONS,
  IMAGE_RESIZE_OPTIONS,
  PDF_DPI_OPTIONS,
  PDF_LEVEL_OPTIONS,
  PDF_MODE_OPTIONS,
  THEME_OPTIONS,
} from "@/config/preferences";
import { SITE } from "@/config/site";
import { useHistory } from "@/hooks/use-history";
import { useLanguage } from "@/hooks/use-language";
import { usePreferences } from "@/hooks/use-preferences";
import { useTheme } from "@/hooks/use-theme";
import { LANGUAGES, localizeOptions } from "@/i18n";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-base font-semibold">{title}</h2>
      {description ? (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      ) : null}
      <div className="mt-5 space-y-5">{children}</div>
    </Card>
  );
}

export function SettingsView() {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { preferences, update, reset } = usePreferences();
  const { records, clear: clearHistory } = useHistory();
  const { image, pdf } = preferences;
  const s = t.settings;

  // Label pilihan mengikuti bahasa aktif.
  const languageOptions = LANGUAGES.map((code) => ({
    value: code,
    label: t.language[code],
  }));

  return (
    <div className="max-w-2xl space-y-6">
      <Section title={s.appearance.title}>
        <div className="space-y-2">
          <p className="text-sm font-medium">{s.appearance.theme}</p>
          <SegmentedControl
            label={s.appearance.theme}
            value={theme}
            options={localizeOptions(THEME_OPTIONS, t.options.theme)}
            onChange={setTheme}
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">{s.appearance.language}</p>
          <SegmentedControl
            label={s.appearance.language}
            value={language}
            options={languageOptions}
            onChange={setLanguage}
          />
        </div>
      </Section>

      <Section title={s.image.title} description={s.image.description}>
        <SliderField
          label={s.image.quality}
          value={image.quality}
          onChange={(quality) => update({ image: { ...image, quality } })}
        />
        <SelectField
          label={s.image.outputFormat}
          value={image.outputFormat}
          options={localizeOptions(IMAGE_FORMAT_OPTIONS, t.options.imageFormat)}
          onChange={(outputFormat) => update({ image: { ...image, outputFormat } })}
        />
        <SelectField
          label={s.image.resize}
          value={image.resize}
          options={localizeOptions(IMAGE_RESIZE_OPTIONS, t.options.imageResize)}
          onChange={(resize) => update({ image: { ...image, resize } })}
        />
      </Section>

      <Section title={s.pdf.title} description={s.pdf.description}>
        <div className="space-y-2">
          <p className="text-sm font-medium">{s.pdf.mode}</p>
          <SegmentedControl
            label={s.pdf.mode}
            value={pdf.mode}
            options={localizeOptions(PDF_MODE_OPTIONS, t.options.pdfMode)}
            onChange={(mode) => update({ pdf: { ...pdf, mode } })}
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">{s.pdf.level}</p>
          <SegmentedControl
            label={s.pdf.level}
            value={pdf.level}
            options={localizeOptions(PDF_LEVEL_OPTIONS, t.options.pdfLevel)}
            onChange={(level) => update({ pdf: { ...pdf, level } })}
          />
        </div>
        <SelectField
          label={s.pdf.visualDpi}
          value={pdf.visualDpi}
          options={localizeOptions(PDF_DPI_OPTIONS, t.options.pdfDpi)}
          onChange={(visualDpi) => update({ pdf: { ...pdf, visualDpi } })}
        />
      </Section>

      <Section title={s.storage.title} description={s.storage.description}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{s.storage.history}</p>
            <p className="text-sm text-muted-foreground">
              {s.storage.records(records.length)}
            </p>
          </div>
          <ConfirmButton
            label={s.storage.clearHistory}
            confirmLabel={s.storage.confirmClearHistory}
            onConfirm={clearHistory}
            disabled={records.length === 0}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <div>
            <p className="text-sm font-medium">{s.storage.preferences}</p>
            <p className="text-sm text-muted-foreground">{s.storage.preferencesHint}</p>
          </div>
          <ConfirmButton
            label={s.storage.clearPreferences}
            confirmLabel={s.storage.confirmClearPreferences}
            onConfirm={reset}
          />
        </div>
      </Section>

      <Section title={s.privacy.title}>
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">{s.privacy.localLabel}</span>{" "}
            {s.privacy.local}
          </p>
          <p>
            <span className="font-medium text-foreground">{s.privacy.memoryLabel}</span>{" "}
            {s.privacy.memory}
          </p>
          <p>
            <span className="font-medium text-foreground">{s.privacy.storedLabel}</span>{" "}
            {s.privacy.stored}
          </p>
          <p>
            <span className="font-medium text-foreground">{s.privacy.statusLabel}</span>{" "}
            {s.privacy.status}
          </p>
        </div>
      </Section>

      <Section title={s.about.title}>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">{s.about.name}</dt>
          <dd>{SITE.name}</dd>
          <dt className="text-muted-foreground">{s.about.tagline}</dt>
          <dd>{s.about.taglineValue}</dd>
          <dt className="text-muted-foreground">{s.about.version}</dt>
          <dd>{SITE.version}</dd>
          <dt className="text-muted-foreground">{s.about.builtWith}</dt>
          <dd>{s.about.builtWithValue}</dd>
        </dl>
      </Section>
    </div>
  );
}
