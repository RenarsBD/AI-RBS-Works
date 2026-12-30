/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BuildVsBuyAdvisor } from './advisor/BuildVsBuyAdvisor';
import { AIAgentOverlay } from './components/AIAgentOverlay';
import { DelegationLadder } from './delegation/DelegationLadder';
import { HubSpokeBalance } from './hubspoke/HubSpokeBalance';

type AppView = 'home' | 'build-vs-buy' | 'hub-and-spoke' | 'delegation-ladder';

interface DecisionApp {
  id: string;
  question: string;
  name: string;
  description: string;
  route?: string;
  view?: Exclude<AppView, 'home'>;
}

const DECISION_APPS: DecisionApp[] = [
  {
    id: 'app0',
    question: 'Where should we start?',
    name: 'Use-Case Prioritizer',
    description: 'Score AI ideas by value and feasibility.',
  },
  {
    id: 'app1',
    question: 'Should we build or buy?',
    name: 'Build vs Buy Advisor',
    description: 'Compare building, buying and partnering.',
    route: '#build-vs-buy',
    view: 'build-vs-buy',
  },
  {
    id: 'app2',
    question: 'Is this safe to launch?',
    name: 'Risk & Ethics Check',
    description: 'Review bias, privacy and oversight risks.',
  },
  {
    id: 'app3',
    question: 'Are we ready?',
    name: 'Readiness Assessor',
    description: 'Find gaps in data, skills and process.',
  },
  {
    id: 'app4',
    question: 'Is it worth it?',
    name: 'ROI Estimator',
    description: 'Frame costs, benefits and assumptions.',
  },
  {
    id: 'app5',
    question: 'Who stays accountable?',
    name: 'Human-in-the-Loop Map',
    description: 'Decide what AI does and people approve.',
  },
  {
    id: 'app6',
    question: 'Where should ownership sit?',
    name: 'Hub & Spoke Balance',
    description: 'Balance central guardrails with local unit autonomy.',
    route: '#hub-and-spoke',
    view: 'hub-and-spoke',
  },
  {
    id: 'app7',
    question: 'How much authority should AI get?',
    name: 'Delegation Ladder',
    description: 'Map consequence and reversibility to four rungs of AI authority.',
    route: '#delegation-ladder',
    view: 'delegation-ladder',
  },
];

const NAV_LINKS = ['Apps', 'Frameworks', 'About the course'];

const isAdvisorHash = (hash: string) =>
  hash === '#build-vs-buy' ||
  hash === '#explorer' ||
  hash === '#diagnostic' ||
  hash === '#portfolio';

const isHubSpokeHash = (hash: string) => hash === '#hub-and-spoke';

const isDelegationHash = (hash: string) =>
  hash === '#delegation-ladder' ||
  hash === '#sandbox' ||
  hash === '#ladder' ||
  hash === '#examples' ||
  hash === '#decision-rights';

const resolveViewFromHash = (hash: string): AppView => {
  if (isAdvisorHash(hash)) return 'build-vs-buy';
  if (isHubSpokeHash(hash)) return 'hub-and-spoke';
  if (isDelegationHash(hash)) return 'delegation-ladder';
  return 'home';
};

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(() =>
    typeof window !== 'undefined' ? resolveViewFromHash(window.location.hash) : 'home',
  );

  useEffect(() => {
    const handleHashChange = () => {
      setActiveView(resolveViewFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openApp = (view: Exclude<AppView, 'home'>, route: string) => {
    window.location.hash = route.replace(/^#/, '');
    setActiveView(view);
  };

  const backToHome = () => {
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="page-gradient pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src="/water-web.svg"
          alt=""
          className="h-full w-full select-none object-cover object-top"
        />
      </div>

      {activeView === 'build-vs-buy' ? (
        <BuildVsBuyAdvisor onBack={backToHome} />
      ) : activeView === 'hub-and-spoke' ? (
        <HubSpokeBalance onBack={backToHome} />
      ) : activeView === 'delegation-ladder' ? (
        <DelegationLadder onBack={backToHome} />
      ) : (
        <div className="relative min-h-screen overflow-x-clip px-6 py-8">
          <div className="relative z-10 mx-auto flex max-w-[1120px] flex-col gap-10">
            <header className="water-text-shadow flex flex-wrap items-center justify-between gap-x-7 gap-y-3">
              <a
                href="#"
                className="shrink-0 whitespace-nowrap py-2 font-display text-[20px] font-bold leading-none text-white no-underline hover:underline"
              >
                <span className="text-accent" aria-hidden="true">
                  ◆
                </span>{' '}
                AI Leader Apps
              </a>

              <nav
                aria-label="Primary"
                className="flex flex-wrap items-center gap-x-7 gap-y-1"
              >
                {NAV_LINKS.map((label) => (
                  <a
                    key={label}
                    href="#"
                    className="shrink-0 whitespace-nowrap py-2 text-[16px] font-normal text-white no-underline hover:underline"
                  >
                    {label}
                  </a>
                ))}
              </nav>
            </header>

            <main className="flex flex-col gap-10">
              <section
                aria-labelledby="hero-heading"
                className="relative flex flex-col items-center gap-[22px] py-7 text-center"
              >
                <div
                  aria-hidden="true"
                  className="hero-glow pointer-events-none absolute left-1/2 top-1/2 z-0 h-[135%] w-[min(980px,130%)] -translate-x-1/2 -translate-y-1/2"
                />

                <p className="water-text-shadow relative z-10 text-[16px] font-semibold text-accent">
                  Become an AI Transformation Leader
                </p>

                <h1
                  id="hero-heading"
                  className="water-text-shadow relative z-10 max-w-[820px] font-display text-[clamp(36px,6vw,58px)] font-bold leading-[1.1] tracking-[-0.02em] text-white [text-wrap:balance]"
                >
                  What AI decision are <span className="text-accent">you facing?</span>
                </h1>

                <p className="water-text-shadow relative z-10 max-w-[640px] text-[19px] font-normal leading-[1.45] text-white/95">
                  Pick a question and jump to the app that helps you decide.
                </p>

                <div className="relative z-10 mt-1 flex max-w-[760px] flex-wrap items-center justify-center gap-[10px]">
                  {DECISION_APPS.map((app) => (
                    <a
                      key={app.id}
                      href={`#${app.id}`}
                      className="question-chip inline-flex min-h-[44px] max-w-full items-center justify-center rounded-full px-[18px] py-2 text-center text-[15px] font-semibold leading-snug text-ink no-underline hover:underline"
                    >
                      {app.question}
                    </a>
                  ))}
                </div>
              </section>

              <section aria-label="AI decision-framework apps">
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
                  {DECISION_APPS.map((app) => (
                    <article
                      key={app.id}
                      id={app.id}
                      className="app-card flex scroll-mt-6 flex-col gap-3 rounded-[22px] p-[26px]"
                    >
                      <p className="text-[14px] font-semibold leading-snug text-accent-deep">
                        {app.question}
                      </p>
                      <h2 className="font-display text-[23px] font-bold leading-[1.2] tracking-[-0.01em] text-ink">
                        {app.route && app.view ? (
                          <a
                            href={app.route}
                            onClick={(e) => {
                              e.preventDefault();
                              openApp(app.view!, app.route!);
                            }}
                            className="text-ink no-underline transition-colors hover:text-[#077A7F] hover:underline"
                          >
                            {app.name}
                          </a>
                        ) : (
                          <a
                            href="#"
                            className="text-ink no-underline transition-colors hover:text-[#077A7F] hover:underline"
                          >
                            {app.name}
                          </a>
                        )}
                      </h2>
                      <p className="text-[16px] font-normal leading-[1.5] text-ink-muted">
                        {app.description}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            </main>
          </div>
        </div>
      )}
      <AIAgentOverlay />
    </>
  );
}
