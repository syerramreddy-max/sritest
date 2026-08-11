"use client";

import { FileText, Sparkles } from "lucide-react";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { HighlightedNote, HighlightLegend } from "@/components/HighlightedNote";
import { SETTING_LABELS, SETTING_NOTE_TABS } from "@/lib/mockData";
import { useEncounterStore } from "@/store/encounterStore";

/**
 * Left Pane (~60%): the AI-generated clinical note in a clean reading surface.
 * Tabs are context-aware — they change with the selected care setting.
 */
export function ClinicalNotePane() {
  const encounter = useEncounterStore((s) => s.encounter);
  const setting = useEncounterStore((s) => s.setting);
  const activeNoteTab = useEncounterStore((s) => s.activeNoteTab);
  const setActiveNoteTab = useEncounterStore((s) => s.setActiveNoteTab);

  const tabs = SETTING_NOTE_TABS[setting];
  const note = encounter.clinical_note;

  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3 lg:px-6">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Clinical Note</h2>
          <Badge variant="secondary" className="gap-1 text-[10px]">
            <Sparkles className="h-3 w-3" />
            AI-generated
          </Badge>
        </div>
        <span className="text-xs text-muted-foreground">
          {SETTING_LABELS[setting]} · Encounter {encounter.encounter_id}
        </span>
      </div>

      <Tabs
        value={activeNoteTab}
        onValueChange={setActiveNoteTab}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="overflow-x-auto px-4 pt-3 lg:px-6">
          <TabsList>
            {tabs.map((t) => (
              <TabsTrigger key={t} value={t}>
                {t}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {tabs.map((t) => (
          <TabsContent
            key={t}
            value={t}
            className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 lg:px-6"
          >
            {t === tabs[0] ? (
              <article className="mx-auto max-w-3xl rounded-lg border bg-card p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-muted-foreground">
                    {t}
                  </h3>
                  <HighlightLegend />
                </div>
                <HighlightedNote text={note.text} highlights={note.highlights} />
              </article>
            ) : (
              <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/30 py-16 text-center">
                <FileText className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-muted-foreground">
                  {t}
                </p>
                <p className="max-w-sm text-xs text-muted-foreground/80">
                  No documentation drafted for this section yet. SteerNotes will
                  populate it as the encounter progresses.
                </p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
