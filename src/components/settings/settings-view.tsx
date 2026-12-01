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
import { usePreferences } from "@/hooks/use-preferences";
import { useTheme } from "@/hooks/use-theme";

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
  const { preferences, update, reset } = usePreferences();
  const { records, clear: clearHistory } = useHistory();
  const { image, pdf } = preferences;

  return (
    <div className="max-w-2xl space-y-6">
      <Section title="Appearance">
        <SegmentedControl
          label="Theme"
          value={theme}
          options={THEME_OPTIONS}
          onChange={setTheme}
        />
      </Section>

      <Section
        title="Image preferences"
        description="Starting values for the Image Compressor page. You can still change them there for each batch."
      >
        <SliderField
          label="Default quality"
          value={image.quality}
          onChange={(quality) => update({ image: { ...image, quality } })}
        />
        <SelectField
          label="Default output format"
          value={image.outputFormat}
          options={IMAGE_FORMAT_OPTIONS}
          onChange={(outputFormat) => update({ image: { ...image, outputFormat } })}
        />
        <SelectField
          label="Default resize"
          value={image.resize}
          options={IMAGE_RESIZE_OPTIONS}
          onChange={(resize) => update({ image: { ...image, resize } })}
        />
      </Section>

      <Section
        title="PDF preferences"
        description="Starting values for the PDF Compressor page. You can still change them there for each batch."
      >
        <div className="space-y-2">
          <p className="text-sm font-medium">Default compression mode</p>
          <SegmentedControl
            label="Default compression mode"
            value={pdf.mode}
            options={PDF_MODE_OPTIONS}
            onChange={(mode) => update({ pdf: { ...pdf, mode } })}
          />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">Default compression level</p>
          <SegmentedControl
            label="Default compression level"
            value={pdf.level}
            options={PDF_LEVEL_OPTIONS}
            onChange={(level) => update({ pdf: { ...pdf, level } })}
          />
        </div>
        <SelectField
          label="Default resolution for Visual compression"
          value={pdf.visualDpi}
          options={PDF_DPI_OPTIONS}
          onChange={(visualDpi) => update({ pdf: { ...pdf, visualDpi } })}
        />
      </Section>

      <Section title="Storage" description="Everything below is stored only in this browser.">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Processing history</p>
            <p className="text-sm text-muted-foreground">
              {records.length} record{records.length === 1 ? "" : "s"}
            </p>
          </div>
          <ConfirmButton
            label="Clear history"
            confirmLabel="Yes, clear history"
            onConfirm={clearHistory}
            disabled={records.length === 0}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
          <div>
            <p className="text-sm font-medium">Preferences</p>
            <p className="text-sm text-muted-foreground">Reset every setting to its default.</p>
          </div>
          <ConfirmButton
            label="Clear preferences"
            confirmLabel="Yes, reset preferences"
            onConfirm={reset}
          />
        </div>
      </Section>

      <Section title="Privacy">
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Local processing.</span>{" "}
            Privy runs in your browser. It has no server that receives your
            files, and it has no accounts or analytics.
          </p>
          <p>
            <span className="font-medium text-foreground">Temporary memory.</span>{" "}
            Selected files stay in your browser&apos;s memory and are released when you
            remove them or close the tab. Image previews use temporary local
            links that are revoked when the file is removed.
          </p>
          <p>
            <span className="font-medium text-foreground">What is stored.</span>{" "}
            Only your settings and a history of file names, formats, sizes and
            dates. File contents and previews are never stored.
          </p>
          <p>
            <span className="font-medium text-foreground">Current status.</span>{" "}
            Image and PDF compression run in your browser, in background
            workers. The PDF Merger is added in a later phase and will follow
            the same rules.
          </p>
        </div>
      </Section>

      <Section title="About Privy">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Name</dt>
          <dd>{SITE.name}</dd>
          <dt className="text-muted-foreground">Tagline</dt>
          <dd>{SITE.tagline}</dd>
          <dt className="text-muted-foreground">Version</dt>
          <dd>{SITE.version} · {SITE.phase}</dd>
          <dt className="text-muted-foreground">Built with</dt>
          <dd>Next.js, React, TypeScript, Tailwind CSS</dd>
        </dl>
      </Section>
    </div>
  );
}
