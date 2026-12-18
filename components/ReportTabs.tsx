'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import perspectives from '@/data/perspectives.json';
import type { Report } from '@/lib/schema';

type Key = 'tcm' | 'ayurveda' | 'oralHealth';

export function ReportTabs({ report }: { report: Report }) {
  return (
    <Tabs defaultValue="tcm">
      <TabsList aria-label="Perspectives">
        {perspectives.map((p) => (
          <TabsTrigger key={p.id} value={p.id}>{p.label}</TabsTrigger>
        ))}
      </TabsList>
      {perspectives.map((p) => {
        const sec = report[p.id as Key];
        return (
          <TabsContent key={p.id} value={p.id} className="card space-y-4">
            <p className="text-sm italic text-ink/60">{p.intro}</p>
            <div>
              <h3 className="font-semibold text-brand">Observations</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{sec.observations.map((o, i) => <li key={i}>{o}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-semibold text-brand">Educational interpretation</h3>
              <p className="mt-1 text-sm">{sec.interpretation}</p>
            </div>
            <div>
              <h3 className="font-semibold text-brand">General wellness suggestions</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{sec.suggestions.map((o, i) => <li key={i}>{o}</li>)}</ul>
            </div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
