"use client";

import type { ReactNode } from "react";
import { ExternalLink, Info } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FILE_RULES, MAX_FILES_PER_WORKSPACE, MAX_ZIP_TOTAL_BYTES } from "@/config/files";
import {
  MAX_TARGET_QUALITY,
  MIN_TARGET_EDGE,
  MIN_TARGET_KB,
  MIN_TARGET_QUALITY,
  PRESET_QUALITY,
} from "@/config/image";
import { MAX_MERGE_TOTAL_BYTES, MIN_MERGE_FILES } from "@/config/merge";
import {
  MAX_VISUAL_PAGES,
  MIN_IMAGE_BYTES,
  MIN_IMAGE_SAVING,
  PDF_LEVELS,
} from "@/config/pdf";
import { SUPPORT } from "@/config/support";
import { useLanguage } from "@/hooks/use-language";
import { MAX_RECORDS } from "@/lib/storage/history";

// Angka batas dan nilai di panduan ini dibaca langsung dari file config,
// jadi panduan tidak bisa menyimpang dari perilaku aplikasi.
const MB = 1024 * 1024;
const SECTION_IDS = [
  "intro",
  "privacy",
  "image",
  "pdf",
  "merge",
  "limits",
  "faq",
  "support",
] as const;

function GuideSection({
  id,
  title,
  children,
}: {
  id: (typeof SECTION_IDS)[number];
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={`guide-${id}`} aria-labelledby={`guide-${id}-title`} className="scroll-mt-6">
      <Card className="p-5 sm:p-6">
        <h2 id={`guide-${id}-title`} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <div className="mt-4 space-y-4">{children}</div>
      </Card>
    </section>
  );
}

function SubTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-sm font-semibold">{children}</h3>;
}

function Text({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function Steps({ items }: { items: readonly string[] }) {
  return (
    <ol className="space-y-2.5">
      {items.map((item, index) => (
        <li key={item} className="flex items-start gap-3 text-sm">
          <span
            className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-surface text-xs font-medium"
            aria-hidden="true"
          >
            {index + 1}
          </span>
          <span className="text-muted-foreground">{item}</span>
        </li>
      ))}
    </ol>
  );
}

function Labeled({ items }: { items: readonly { label: string; text: string }[] }) {
  return (
    <dl className="space-y-3 text-sm">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="font-medium">{item.label}</dt>
          <dd className="mt-0.5 text-muted-foreground">{item.text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-control bg-surface p-3 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2.5 rounded-control border p-4">
      <SubTitle>{title}</SubTitle>
      {children}
    </div>
  );
}

// Tombol yang membuka situs lain di tab baru.
function ExternalButton({
  href,
  variant,
  children,
}: {
  href: string;
  variant: "primary" | "secondary";
  children: ReactNode;
}) {
  const { t } = useLanguage();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonStyles(variant, "md", "w-fit")}
    >
      {children}
      <ExternalLink className="size-4" aria-hidden="true" />
      <span className="sr-only">{t.guide.support.newTab}</span>
    </a>
  );
}

export function GuideView() {
  const { t } = useLanguage();
  const g = t.guide;

  const percent = (value: number) => Math.round(value * 100);
  const level = (key: keyof typeof PDF_LEVELS) => ({
    quality: percent(PDF_LEVELS[key].quality),
    edge: PDF_LEVELS[key].maxImageEdge,
  });

  return (
    <div className="max-w-3xl space-y-6">
      <nav aria-label={g.jumpTo} className="flex flex-wrap gap-2">
        {SECTION_IDS.map((id) => (
          <a
            key={id}
            href={`#guide-${id}`}
            className="rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            {g.sections[id]}
          </a>
        ))}
      </nav>

      <GuideSection id="intro" title={g.intro.title}>
        <Text>{g.intro.body}</Text>
        <SubTitle>{g.intro.stepsTitle}</SubTitle>
        <Steps items={g.intro.steps} />
        <Note>{g.intro.quickDrop}</Note>
      </GuideSection>

      <GuideSection id="privacy" title={g.privacy.title}>
        <Labeled items={g.privacy.items(MAX_RECORDS)} />
        <Note>{g.privacy.reminder}</Note>
      </GuideSection>

      <GuideSection id="image" title={g.image.title}>
        <Text>{g.image.intro}</Text>
        <SubTitle>{g.image.settingsTitle}</SubTitle>
        <Labeled
          items={g.image.settings(
            {
              balanced: PRESET_QUALITY.balanced,
              high: PRESET_QUALITY.high,
              smallest: PRESET_QUALITY.smallest,
            },
            {
              minKb: MIN_TARGET_KB,
              minQuality: percent(MIN_TARGET_QUALITY),
              maxQuality: percent(MAX_TARGET_QUALITY),
            },
          )}
        />
        <Panel title={g.image.shrinkTitle}>
          <Bullets
            items={g.image.shrinkPoints(percent(MIN_TARGET_QUALITY), MIN_TARGET_EDGE)}
          />
        </Panel>
        <SubTitle>{g.image.resultsTitle}</SubTitle>
        <Bullets items={g.image.results} />
      </GuideSection>

      <GuideSection id="pdf" title={g.pdf.title}>
        <Text>{g.pdf.intro}</Text>
        <SubTitle>{g.pdf.modesTitle}</SubTitle>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel title={g.pdf.preserveTitle}>
            <Text>{g.pdf.preserveSummary}</Text>
            <Bullets
              items={g.pdf.preservePoints(
                Math.round(MIN_IMAGE_BYTES / 1024),
                percent(MIN_IMAGE_SAVING),
              )}
            />
          </Panel>
          <Panel title={g.pdf.visualTitle}>
            <Text>{g.pdf.visualSummary}</Text>
            <Bullets items={g.pdf.visualPoints(MAX_VISUAL_PAGES)} />
          </Panel>
        </div>
        <SubTitle>{g.pdf.levelTitle}</SubTitle>
        <Text>{g.pdf.levelText(level("low"), level("medium"), level("high"))}</Text>
        <Panel title={g.pdf.metadataTitle}>
          <Bullets items={g.pdf.metadataPoints} />
        </Panel>
        <Note>{g.pdf.safety}</Note>
        <SubTitle>{g.pdf.resultsTitle}</SubTitle>
        <Bullets items={g.pdf.results} />
      </GuideSection>

      <GuideSection id="merge" title={g.merge.title}>
        <Text>{g.merge.intro}</Text>
        <Steps items={g.merge.steps(MIN_MERGE_FILES)} />
        <SubTitle>{g.merge.pointsTitle}</SubTitle>
        <Bullets items={g.merge.points(MAX_MERGE_TOTAL_BYTES / MB)} />
      </GuideSection>

      <GuideSection id="limits" title={g.limits.title}>
        <dl className="divide-y rounded-control border text-sm">
          {g.limits
            .rows({
              imageMb: FILE_RULES.image.maxBytes / MB,
              pdfMb: FILE_RULES.pdf.maxBytes / MB,
              files: MAX_FILES_PER_WORKSPACE,
              mergeMb: MAX_MERGE_TOTAL_BYTES / MB,
              mergeMin: MIN_MERGE_FILES,
              zipMb: MAX_ZIP_TOTAL_BYTES / MB,
              visualPages: MAX_VISUAL_PAGES,
              minTargetKb: MIN_TARGET_KB,
              history: MAX_RECORDS,
            })
            .map((row) => (
              <div key={row.label} className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 px-4 py-2.5">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="font-medium">{row.value}</dd>
              </div>
            ))}
        </dl>
        <Text>{g.limits.note}</Text>
      </GuideSection>

      <GuideSection id="faq" title={g.faq.title}>
        <div className="divide-y rounded-control border">
          {g.faq.items.map((item) => (
            <details key={item.q} className="group px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium">{item.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </GuideSection>

      <GuideSection id="support" title={g.support.title}>
        <Text>{g.support.intro}</Text>
        <dl className="text-sm">
          <dt className="text-muted-foreground">{g.support.ownerLabel}</dt>
          <dd className="mt-0.5 font-medium">{SUPPORT.ownerName}</dd>
        </dl>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel title={g.support.donateTitle}>
            <Text>{g.support.donateText}</Text>
            <ExternalButton href={SUPPORT.donateUrl} variant="primary">
              {g.support.donateButton}
            </ExternalButton>
          </Panel>
          <Panel title={g.support.feedbackTitle}>
            <Text>{g.support.feedbackText}</Text>
            {SUPPORT.feedbackUrl ? (
              <ExternalButton href={SUPPORT.feedbackUrl} variant="secondary">
                {g.support.feedbackButton}
              </ExternalButton>
            ) : (
              <p className="text-sm font-medium">{g.support.feedbackSoon}</p>
            )}
            <p className="text-xs text-muted-foreground">{g.support.feedbackPrivacy}</p>
          </Panel>
        </div>
        <Note>{g.support.externalNote}</Note>
      </GuideSection>
    </div>
  );
}
