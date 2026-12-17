'use client';

import { useState } from 'react';

export interface FaqAccordionItem {
  id: string;
  question: string;
  answer: React.ReactNode;
  badge?: string;
}

interface FaqAccordionProps {
  items: FaqAccordionItem[];
  defaultOpenId?: string | null;
  surface?: 'card' | 'background';
}

export default function FaqAccordion({
  items,
  defaultOpenId = null,
  surface = 'card',
}: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const baseBg = surface === 'card' ? 'bg-card' : 'bg-background';

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const triggerId = `faq-trigger-${item.id}`;

        return (
          <div
            key={item.id}
            className={`rounded-[24px] border transition-colors duration-150 ${
              isOpen
                ? 'border-primary/35 bg-muted/40'
                : `border-border ${baseBg} hover:border-foreground/20`
            }`}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 p-6 text-left"
            >
              <span className="text-[18px] font-medium leading-[1.4] tracking-[-0.04em] text-foreground">
                {item.question}
              </span>

              <div className="flex shrink-0 items-center gap-3">
                {item.badge && (
                  <span className="hidden rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground sm:inline-block">
                    {item.badge}
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 ${
                    isOpen
                      ? 'border-primary/40 bg-primary/15 text-primary'
                      : 'border-border bg-muted/70 text-foreground'
                  }`}
                >
                  <span
                    className={`absolute h-[1.5px] w-3 rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      isOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                  <span
                    className={`absolute h-3 w-[1.5px] rounded-full bg-current transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                      isOpen ? 'scale-y-0 rotate-90' : 'scale-y-100 rotate-0'
                    }`}
                  />
                </span>
              </div>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-6 pb-6 pt-0 text-[16px] font-normal leading-[1.4] tracking-[-0.02em] text-muted-foreground [text-wrap:pretty]">
                  {item.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
