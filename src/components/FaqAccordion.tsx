import { ChevronDown, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { useSiteData } from '../context/SiteDataContext';
import {
  FAQ_ITEMS_BY_LANG,
  FAQ_TOPICS_BY_LANG,
  type FaqTopic,
  type Language,
  UI_COPY,
} from '../i18n/translations';

interface FaqAccordionProps {
  lang: Language;
}

export function FaqAccordion({ lang }: FaqAccordionProps) {
  const [activeTopic, setActiveTopic] = useState<FaqTopic>('all');
  const [openId, setOpenId] = useState<string | null>('material-load');
  const { buildWhatsappUrl } = useSiteData();

  const t = UI_COPY[lang].faq;
  const topics = FAQ_TOPICS_BY_LANG[lang];
  const items = FAQ_ITEMS_BY_LANG[lang];

  const visibleItems =
    activeTopic === 'all'
      ? items
      : items.filter((item) => item.topic === activeTopic);

  const handleTopicChange = (topic: FaqTopic) => {
    setActiveTopic(topic);
    const nextList =
      topic === 'all' ? items : items.filter((item) => item.topic === topic);
    if (nextList.length > 0 && !nextList.some((item) => item.id === openId)) {
      setOpenId(nextList[0].id);
    }
  };

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-t border-white/10 bg-[#070709] py-16 text-[#F5F3EE] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Editorial Header & Topic Filter */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <p className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                {t.kicker}
              </p>
              <h1
                className="font-editorial mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {t.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                {t.subtitle}
              </p>

              {/* Topic Filter Tabs */}
              <div
                role="tablist"
                aria-label={t.kicker}
                className="mt-6 flex flex-wrap gap-2"
              >
                {topics.map((topic) => {
                  const isActive = activeTopic === topic.key;
                  return (
                    <button
                      key={topic.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleTopicChange(topic.key)}
                      className={`min-h-10 rounded-lg border px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                        isActive
                          ? 'border-amber-400 bg-amber-400 text-black'
                          : 'border-white/10 bg-[#101015] text-zinc-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      {topic.label}
                    </button>
                  );
                })}
              </div>

              {/* Direct Question Fallback */}
              <div className="mt-8 border-t border-white/10 pt-6">
                <p className="text-sm font-semibold text-zinc-200">
                  {t.customQuestion}
                </p>
                <a
                  href={buildWhatsappUrl(lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-bold text-amber-400 transition-colors hover:text-amber-300"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.askWa}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Accordion List */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#101015]">
              {visibleItems.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const buttonId = `faq-button-${item.id}`;

                return (
                  <div key={item.id} className="bg-[#101015]">
                    <h3>
                      <button
                        id={buttonId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="flex min-h-16 w-full items-center justify-between gap-4 px-5 py-5 text-start transition-colors hover:bg-white/[0.03] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-400 sm:px-7"
                      >
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-3">
                          <span className="font-mono-nums text-xs font-bold text-amber-400">
                            {item.number}.
                          </span>
                          <div>
                            <span className="block font-display text-base font-bold text-white sm:text-lg">
                              {item.question}
                            </span>
                            <span className="mt-0.5 block text-xs font-medium text-zinc-400">
                              {item.topicLabel}
                            </span>
                          </div>
                        </div>

                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-amber-400' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        className="border-t border-white/10 bg-[#0B0B0F] px-5 py-5 text-sm leading-relaxed text-zinc-300 sm:px-7 sm:ps-14 sm:text-base"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
