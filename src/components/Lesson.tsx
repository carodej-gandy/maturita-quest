// Výklad od nuly: bloky pod sebou, tlačítko na otázky až úplně dole.
import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useHotkeys } from '../lib/hooks';
import type { Topic } from '../types';
import { Button, Kbd, Rich } from './ui';

function Block({ icon, title, tone = '', children }: { icon: string; title: string; tone?: string; children: ReactNode }) {
  return (
    <motion.section className={`card p-5 ${tone}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <h2 className="mb-3 flex items-center gap-2 text-lg font-black">
        <span aria-hidden>{icon}</span> {title}
      </h2>
      {children}
    </motion.section>
  );
}

const Paragraphs = ({ items }: { items: string[] }) => (
  <div className="space-y-3 text-[16px] leading-relaxed">
    {items.map((text, i) => (
      <p key={i}>
        <Rich text={text} />
      </p>
    ))}
  </div>
);

const Numbered = ({ items }: { items: string[] }) => (
  <ol className="space-y-2.5">
    {items.map((text, i) => (
      <li key={i} className="flex gap-3 rounded-xl bg-surface-2 p-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-black text-white">{i + 1}</span>
        <span className="leading-relaxed">
          <Rich text={text} />
        </span>
      </li>
    ))}
  </ol>
);

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="rounded-xl bg-surface-2 p-3">
    <p className="label">{label}</p>
    <div className="mt-1 leading-relaxed">{children}</div>
  </div>
);

export function LessonBody({ topic }: { topic: Topic }) {
  const book = topic.book;
  return (
    <div className="space-y-4">
      <p className="rounded-2xl border border-primary/50 bg-primary/10 p-5 text-lg leading-relaxed font-semibold">
        <span className="label mb-1 block">🎯 O co jde</span>
        <Rich text={topic.tldr} />
      </p>

      {topic.why && (
        <Block icon="⭐" title="Proč je to důležité" tone="border-fire/60">
          <p className="leading-relaxed">
            <Rich text={topic.why} />
          </p>
        </Block>
      )}
      {topic.analogy && (
        <Block icon="🧩" title="Představ si to jako…" tone="border-accent/60 bg-accent/5">
          <p className="text-[16px] leading-relaxed">
            <Rich text={topic.analogy} />
          </p>
        </Block>
      )}
      {!!topic.story?.length && (
        <Block icon="📖" title="Příběh od začátku do konce">
          <Paragraphs items={topic.story} />
        </Block>
      )}
      {!!topic.steps?.length && (
        <Block icon="🪜" title="Krok za krokem">
          <Numbered items={topic.steps} />
        </Block>
      )}

      {!!topic.points.length && (
        <Block icon="📌" title="Tohle si zapamatuj">
          <ul className="space-y-2">
            {topic.points.map((point, i) => (
              <li key={i} className="flex gap-3 leading-relaxed">
                <span className="text-accent">▸</span>
                <span>
                  <Rich text={point} />
                </span>
              </li>
            ))}
          </ul>
        </Block>
      )}

      {book && (
        <Block icon="🗂️" title="Karta díla podle šablony k četbě">
          <div className="grid gap-2">
            <Field label="1. Literární forma, druh a žánr">
              <Rich text={book.genre} />
            </Field>
            <Field label="2. Téma, motivy a hlavní myšlenka">
              <Rich text={book.idea} />
              {book.relevance && (
                <p className="mt-1">
                  <strong>Je stále aktuální, protože</strong> <Rich text={book.relevance} />
                </p>
              )}
            </Field>
            <Field label="3. Časoprostor (kdy a kde)">
              <Rich text={book.setting} />
            </Field>
            <Field label="4. Kompoziční výstavba a členění">
              <Rich text={book.composition} />
            </Field>
            <Field label="5. Postavy a jejich vztahy">
              <ul className="space-y-1">
                {book.characters.map((c, i) => (
                  <li key={i}>
                    <Rich text={c} />
                  </li>
                ))}
              </ul>
            </Field>
            <Field label={`6. Stručný děj v ${book.plot.length} bodech`}>
              <ol className="list-decimal space-y-1 pl-5">
                {book.plot.map((p, i) => (
                  <li key={i}>
                    <Rich text={p} />
                  </li>
                ))}
              </ol>
            </Field>
            {book.narrator && (
              <Field label="7. Typ vypravěče">
                <Rich text={book.narrator} />
              </Field>
            )}
            <Field label="8. Jazyk díla">
              <ul className="space-y-1">
                {book.language.map((c, i) => (
                  <li key={i}>
                    <Rich text={c} />
                  </li>
                ))}
              </ul>
            </Field>
            <Field label="9. Autor: zařazení a literární směr">
              <Rich text={book.movement} />
            </Field>
            {book.authorWork && (
              <Field label="9. Autor: charakter tvorby a další díla">
                <Rich text={book.authorWork} />
              </Field>
            )}
            <Field label="9. Současníci a souvislosti">
              <Rich text={book.context} />
            </Field>
          </div>
        </Block>
      )}

      {(topic.extras ?? []).map((extra, index) => (
        <Block key={index} icon="📋" title={extra.title}>
          <table className="w-full border-separate border-spacing-y-1.5 text-[15px]">
            <tbody>
              {extra.rows.map(([a, b], i) => (
                <tr key={i} className="bg-surface-2">
                  <th scope="row" className="rounded-l-lg px-3 py-2 text-left align-top font-mono text-sm font-semibold text-accent">
                    {a}
                  </th>
                  <td className="rounded-r-lg px-3 py-2">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>
      ))}

      {!!topic.glossary?.length && (
        <Block icon="📒" title="Slovníček – lidsky">
          <dl className="space-y-2">
            {topic.glossary.map(([term, meaning], i) => (
              <div key={i} className="rounded-lg bg-surface-2 px-3 py-2">
                <dt className="font-bold text-accent">{term}</dt>
                <dd className="leading-relaxed">
                  <Rich text={meaning} />
                </dd>
              </div>
            ))}
          </dl>
        </Block>
      )}

      {!!topic.committee?.length && (
        <Block icon="🎓" title="Na co se bude ptát komise" tone="border-primary/60">
          <ul className="space-y-3">
            {topic.committee.map((entry, i) => {
              const [question, ...answer] = entry.split('→');
              return (
                <li key={i} className="leading-relaxed">
                  <p className="font-bold">
                    <Rich text={question.trim()} />
                  </p>
                  {answer.length > 0 && (
                    <p className="text-muted">
                      → <Rich text={answer.join('→').trim()} />
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </Block>
      )}

      <div className="rounded-2xl border border-good/50 bg-good/10 p-4">
        <p className="label">💡 K čemu to je / ze života</p>
        <p className="mt-1 leading-relaxed">
          <Rich text={topic.practice} />
        </p>
      </div>
      <div className="rounded-2xl border border-fire/60 bg-fire/10 p-4">
        <p className="label">⚠️ Chyták u maturity</p>
        <p className="mt-1 leading-relaxed">
          <Rich text={topic.trap} />
        </p>
      </div>
      {topic.note && (
        <div className="rounded-2xl border border-line bg-surface-2 p-4">
          <p className="label">📝 Moje poznámka</p>
          <p className="mt-1 whitespace-pre-wrap">{topic.note}</p>
        </div>
      )}
    </div>
  );
}

/** Výklad s tlačítkem na konci. Enter nejdřív roluje, teprve dole pustí dál. */
export function Lesson({ topic, onContinue, continueLabel }: { topic: Topic; onContinue: () => void; continueLabel: string }) {
  const end = useRef<HTMLDivElement>(null);
  const [read, setRead] = useState(0);

  useEffect(() => {
    const main = document.querySelector('main');
    if (!main) return;
    const measure = () => {
      const max = main.scrollHeight - main.clientHeight;
      setRead(max > 4 ? Math.min(1, main.scrollTop / max) : 1);
    };
    measure();
    main.addEventListener('scroll', measure, { passive: true });
    return () => main.removeEventListener('scroll', measure);
  }, [topic.id]);

  const scrollDown = () => {
    const main = document.querySelector('main');
    main?.scrollBy({ top: main.clientHeight * 0.75, behavior: 'smooth' });
  };

  const proceed = () => {
    const button = end.current?.getBoundingClientRect();
    if (button && button.top > window.innerHeight - 40) return scrollDown();
    onContinue();
  };
  useHotkeys({ Enter: proceed });

  return (
    <article className="mx-auto w-full max-w-3xl">
      <LessonBody topic={topic} />
      <div ref={end} className="mt-6 flex justify-center pb-4">
        <Button variant="primary" className="px-8 py-4 text-lg" onClick={onContinue}>
          {continueLabel} <Kbd>Enter</Kbd>
        </Button>
      </div>
      {read < 0.97 && (
        <button type="button" className="chip fixed bottom-4 left-1/2 z-20 -translate-x-1/2 bg-surface shadow-lg" onClick={scrollDown}>
          <ArrowDown size={14} /> Čti dál · {Math.round(read * 100)} %
        </button>
      )}
    </article>
  );
}
