"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnareusLink } from "@/components/AnareusLink";
import { HudFrame } from "@/components/hud/HudFrame";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { cs, products } from "@/lib/content";
import { ctaClass, ghostClass } from "@/lib/cta";

const quiz = cs.quiz;
const LETTERS = ["A", "B", "C"];
const SPEC_KEYS = ["length", "weight", "capacity", "power"] as const;

type Answers = Record<string, string>;
type Product = (typeof products)[number];

function recommend(answers: Answers): { picks: Product[]; youth: boolean; fallback: keyof typeof quiz.fallback | null } {
  if (answers.age === "youth") {
    return { picks: products.filter((product) => product.youth), youth: true, fallback: null };
  }
  const picks = products.filter(
    (product) => !product.youth && product.kind === answers.kind && product.drive === answers.drive,
  );
  if (picks.length) return { picks, youth: false, fallback: null };
  return { picks: [], youth: false, fallback: answers.drive === "electric" ? "electric" : "generic" };
}

export function Quiz() {
  const [answers, setAnswers] = useState<Answers>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const touched = useRef(false);
  const step = quiz.questions.findIndex((question) => !answers[question.id]);
  const done = step === -1;
  const question = done ? null : quiz.questions[step];

  useEffect(() => {
    if (touched.current) heading.current?.focus({ preventScroll: true });
  }, [step]);

  const answer = (id: string, value: string) => {
    touched.current = true;
    setAnswers((current) => ({ ...current, [id]: value }));
  };

  const back = () => {
    touched.current = true;
    const target = done ? quiz.questions.length - 1 : step - 1;
    if (target < 0) return;
    setAnswers((current) => {
      const next = { ...current };
      for (const item of quiz.questions.slice(target)) delete next[item.id];
      return next;
    });
  };

  const restart = () => {
    touched.current = true;
    setAnswers({});
  };

  const chosen = quiz.questions
    .filter((item) => answers[item.id])
    .map((item) => item.options.find((option) => option.id === answers[item.id])?.label ?? "");
  const result = done ? recommend(answers) : null;
  const [primary, ...alternatives] = result?.picks ?? [];
  const fallback = result?.fallback ? quiz.fallback[result.fallback] : null;
  const progress = done ? quiz.questions.length : step;

  return (
    <section id={quiz.id} className="scroll-mt-28 border-t border-line py-24 md:py-32">
      <SectionHeading index={quiz.index} code={quiz.code} title={quiz.title} lead={quiz.lead} />
      <div className="mx-auto mt-14 grid max-w-[1680px] gap-6 px-5 md:px-10 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <p className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            {done ? quiz.result : `${quiz.step} ${step + 1} ${quiz.of} ${quiz.questions.length}`}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-1.5" aria-hidden>
            {quiz.questions.map((item, index) => (
              <span
                key={item.id}
                className={`h-1 transition-colors duration-300 ${index < progress ? "bg-signal" : index === progress ? "bg-text/40" : "bg-line"}`}
              />
            ))}
          </div>
          {chosen.length ? (
            <ul className="mt-6 flex flex-wrap gap-2">
              {chosen.map((label) => (
                <li key={label} className="border border-line px-2.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-text uppercase">
                  {label}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="hidden lg:block">
            <Controls progress={progress} done={done} onBack={back} onRestart={restart} />
          </div>
        </aside>

        <div className="lg:col-span-8" aria-live="polite">
          {question ? (
            <div key={question.id} className="quiz-step">
              <h3
                ref={heading}
                tabIndex={-1}
                className="font-display text-[clamp(1.6rem,3vw,2.5rem)] leading-tight tracking-tight text-text uppercase outline-none"
              >
                {question.prompt}
              </h3>
              <div className={`mt-6 grid gap-3 ${question.options.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2"}`}>
                {question.options.map((option, index) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => answer(question.id, option.id)}
                    className="group text-left outline-none"
                  >
                    <HudFrame reveal className="h-full p-1.5">
                      <span className="flex h-full min-h-[148px] flex-col bg-panel p-5 transition-colors duration-200 group-hover:bg-[#23272a]">
                        <span className="font-mono text-[11px] tracking-[0.2em] text-muted transition-colors group-hover:text-signal">
                          {LETTERS[index]}
                        </span>
                        <span className="mt-3 font-display text-xl tracking-tight text-text uppercase">{option.label}</span>
                        <span className="mt-2 text-sm leading-relaxed text-muted">{option.hint}</span>
                      </span>
                    </HudFrame>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {done && primary ? (
            <div className="quiz-step">
              <h3 ref={heading} tabIndex={-1} className="sr-only outline-none">
                {quiz.result}: {primary.name}
              </h3>
              <AnareusLink href={primary.url} campaign={quiz.campaign} className="group block outline-none">
                <HudFrame hoverSignal className="p-1.5">
                  <article className="grid bg-panel md:grid-cols-2">
                    <div className="product-field relative aspect-[16/10] md:aspect-auto md:min-h-[300px]">
                      <span className="absolute top-3 left-3 z-10 bg-signal px-2 py-1 font-mono text-[10px] tracking-[0.18em] text-black uppercase">
                        {quiz.result}
                      </span>
                      <Image
                        src={primary.image}
                        alt={primary.name}
                        fill
                        sizes="(max-width: 767px) 90vw, 560px"
                        className="object-contain p-[8%] transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex flex-col p-6 md:p-8">
                      <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">{primary.tag}</p>
                      <p className="mt-2 font-display text-[clamp(1.5rem,2.6vw,2.2rem)] leading-tight tracking-tight text-text uppercase">
                        {primary.name}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-text">{primary.desc}</p>
                      {result?.youth ? <p className="mt-3 text-sm leading-relaxed text-muted">{quiz.youthNote}</p> : null}
                      <dl className="mt-6 grid grid-cols-4 border-t border-line pt-4">
                        {SPEC_KEYS.map((key) => (
                          <div key={key} className="min-w-0 pr-2">
                            <dt className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">{cs.news.specs[key]}</dt>
                            <dd className="mt-1 font-mono text-[11px] leading-snug text-text">{primary.specs[key]}</dd>
                          </div>
                        ))}
                      </dl>
                      <span className={`${ctaClass} mt-7 self-start`}>
                        {quiz.cta} →
                      </span>
                    </div>
                  </article>
                </HudFrame>
              </AnareusLink>
              {alternatives.length ? (
                <div className="mt-6">
                  <p className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">{quiz.alt}</p>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {alternatives.map((product) => (
                      <li key={product.slug}>
                        <AnareusLink
                          href={product.url}
                          campaign={quiz.campaign}
                          className="group flex min-h-11 items-center justify-between gap-3 border border-line bg-panel px-4 py-3 hover:border-signal"
                        >
                          <span className="font-display text-base tracking-tight text-text uppercase">{product.name}</span>
                          <span aria-hidden className="font-mono text-muted transition-colors group-hover:text-signal">
                            →
                          </span>
                        </AnareusLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {done && fallback ? (
            <div className="quiz-step">
              <HudFrame className="p-1.5">
                <div className="bg-panel p-6 md:p-8">
                  <h3
                    ref={heading}
                    tabIndex={-1}
                    className="font-display text-[clamp(1.5rem,2.6vw,2.2rem)] leading-tight tracking-tight text-text uppercase outline-none"
                  >
                    {fallback.title}
                  </h3>
                  <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-text">{fallback.text}</p>
                  <AnareusLink href={cs.links.catalog} campaign={quiz.campaign} className={`${ctaClass} mt-7`}>
                    {fallback.cta} →
                  </AnareusLink>
                </div>
              </HudFrame>
            </div>
          ) : null}
          <div className="lg:hidden">
            <Controls progress={progress} done={done} onBack={back} onRestart={restart} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Controls({
  progress,
  done,
  onBack,
  onRestart,
}: {
  progress: number;
  done: boolean;
  onBack: () => void;
  onRestart: () => void;
}) {
  if (progress === 0) return null;
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button type="button" onClick={onBack} className={ghostClass}>
        ← {quiz.back}
      </button>
      {done ? (
        <button type="button" onClick={onRestart} className={ghostClass}>
          ↻ {quiz.restart}
        </button>
      ) : null}
    </div>
  );
}
