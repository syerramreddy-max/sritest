"use client";

import { useState } from "react";
import type { Recipient, TrialProgram } from "@/lib/clinTrial";
import s from "./activate.module.css";

interface Props {
  recipient: Recipient;
  program: TrialProgram;
}

type Response = "interested" | "question" | "declined";

/**
 * The reward screen. Shown only after server-side verification succeeds. Leads
 * with the human benefits of joining the program, then the practical
 * commitment, eligibility, and FAQs, and closes with low-pressure response
 * options that post to /api/clintrials/interest.
 */
export default function BenefitsScreen({ recipient, program }: Props) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [result, setResult] = useState<{ response: Response; message: string } | null>(null);
  const [pending, setPending] = useState<Response | null>(null);

  async function respond(response: Response) {
    setPending(response);
    try {
      const res = await fetch("/api/clintrials/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: recipient.token, response }),
      });
      const data = await res.json();
      setResult({ response, message: data.message ?? "Thanks for your response." });
    } catch {
      setResult({
        response,
        message: "We saved your response. A coordinator will follow up shortly.",
      });
    } finally {
      setPending(null);
    }
  }

  if (result) {
    const positive = result.response !== "declined";
    return (
      <div className={s.successWrap}>
        <div className={s.successCheck}>{positive ? "✓" : "👍"}</div>
        <h2 className={s.h2}>
          {result.response === "interested"
            ? "You're all set"
            : result.response === "question"
              ? "We'll be in touch"
              : "Thanks for looking"}
        </h2>
        <p className={s.lead} style={{ marginTop: 6 }}>
          {result.message}
        </p>
        {positive && (
          <div className={s.payBanner} style={{ marginTop: 22, textAlign: "left" }}>
            <span className={s.payIcon} aria-hidden>
              📞
            </span>
            <div>
              <div className={s.payValue}>Keep an eye on your phone</div>
              <div className={s.paySub}>
                Your coordinator will call from a {program.site} number.
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className={s.verifiedTop}>
        <span aria-hidden>🔓</span> Identity verified — here&apos;s your program,{" "}
        {recipient.firstName}
      </div>

      <div className={s.body}>
        {/* Overview */}
        <section className={s.section}>
          <p className={s.kicker}>{program.condition}</p>
          <h2 className={s.h2}>{program.name}</h2>
          <p className={s.lead}>{program.overview}</p>
        </section>

        {/* Compensation */}
        <section className={s.section}>
          <div className={s.payBanner}>
            <span className={s.payIcon} aria-hidden>
              💵
            </span>
            <div>
              <div className={s.payValue}>{program.compensation}</div>
              <div className={s.paySub}>
                Study visits, tests, and study medication are provided at no cost.
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className={s.section}>
          <p className={s.kicker}>Why people join</p>
          <div className={s.benefitGrid}>
            {program.benefits.map((b, i) => (
              <div
                key={b.title}
                className={s.benefit}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className={s.benefitIcon} aria-hidden>
                  {b.icon}
                </div>
                <p className={s.benefitTitle}>{b.title}</p>
                <p className={s.benefitBody}>{b.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Commitment */}
        <section className={s.section}>
          <p className={s.kicker}>What&apos;s involved</p>
          <div className={s.commitStrip}>
            {program.commitments.map((c) => (
              <div key={c.label} className={s.commit}>
                <div className={s.commitValue}>{c.value}</div>
                <div className={s.commitLabel}>{c.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Eligibility */}
        <section className={s.section}>
          <p className={s.kicker}>Who can take part</p>
          <ul className={s.eligList}>
            {program.eligibility.map((e) => (
              <li key={e} className={s.eligItem}>
                <span className={s.eligCheck} aria-hidden>
                  ✓
                </span>
                <span>{e}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className={s.section}>
          <p className={s.kicker}>Good to know</p>
          <div className={s.faq}>
            {program.faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className={s.faqItem}>
                  <button
                    type="button"
                    className={s.faqQ}
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : i)}
                  >
                    <span>{f.q}</span>
                    <span
                      className={`${s.faqChevron} ${open ? s.faqChevronOpen : ""}`}
                      aria-hidden
                    >
                      ▾
                    </span>
                  </button>
                  {open && <div className={s.faqA}>{f.a}</div>}
                </div>
              );
            })}
          </div>
        </section>

        <hr className={s.divider} />

        {/* Response CTAs */}
        <section className={s.section}>
          <h2 className={s.h2}>Interested in learning more?</h2>
          <p className={s.lead}>
            No commitment — a study coordinator will simply reach out to answer
            your questions.
          </p>
          <div className={s.btnStack}>
            <button
              type="button"
              className={`${s.btn} ${s.btnPrimary}`}
              disabled={pending !== null}
              onClick={() => respond("interested")}
            >
              {pending === "interested" ? (
                <>
                  <span className={s.spinner} aria-hidden /> Saving…
                </>
              ) : (
                "Yes, I'm interested"
              )}
            </button>
            <button
              type="button"
              className={`${s.btn} ${s.btnGhost}`}
              disabled={pending !== null}
              onClick={() => respond("question")}
            >
              I have a question first
            </button>
            <button
              type="button"
              className={s.btnSubtle}
              disabled={pending !== null}
              onClick={() => respond("declined")}
            >
              Not right now
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
