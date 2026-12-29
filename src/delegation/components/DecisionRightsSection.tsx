interface FrameworkRole {
  letter: string;
  name: string;
  description: string;
}

interface FrameworkExampleRow {
  letter: string;
  detail: string;
}

interface FrameworkSpec {
  id: string;
  number: string;
  title: string;
  bestFor: string;
  headerBg: string;
  headerText: string;
  letterBg: string;
  letterText: string;
  roles: FrameworkRole[];
  exampleTitle: string;
  exampleRows: FrameworkExampleRow[];
}

const FRAMEWORKS: FrameworkSpec[] = [
  {
    id: 'raci',
    number: '01.',
    title: 'RACI',
    bestFor: 'Best for Execution & Ongoing Workflows',
    headerBg: '#064E54',
    headerText: '#FFFFFF',
    letterBg: '#064E54',
    letterText: '#FFFFFF',
    roles: [
      {
        letter: 'R',
        name: 'Responsible',
        description: 'Does the actual work.',
      },
      {
        letter: 'A',
        name: 'Accountable',
        description: 'Single owner who signs off on the final outcome.',
      },
      {
        letter: 'C',
        name: 'Consulted',
        description: 'Two-way communication; provides expertise before work finishes.',
      },
      {
        letter: 'I',
        name: 'Informed',
        description: 'One-way communication; kept updated on results.',
      },
    ],
    exampleTitle: 'Monthly Cloud Cost & FinOps Review',
    exampleRows: [
      {
        letter: 'R',
        detail: 'Cloud Engineer (pulls usage reports and flags idle resources).',
      },
      {
        letter: 'A',
        detail: 'Head of IT Infrastructure (owns the monthly budget and final cost target).',
      },
      {
        letter: 'C',
        detail: 'Engineering Leads (explain why specific servers are still needed).',
      },
      {
        letter: 'I',
        detail: 'Finance Director (receives the final monthly savings report).',
      },
    ],
  },
  {
    id: 'daci',
    number: '02.',
    title: 'DACI',
    bestFor: 'Best for Driving a Specific Decision to Closure',
    headerBg: '#077A7F',
    headerText: '#FFFFFF',
    letterBg: '#077A7F',
    letterText: '#FFFFFF',
    roles: [
      {
        letter: 'D',
        name: 'Driver',
        description:
          'Coordinates the process, gathers facts, and keeps the decision on schedule—does not make the final call.',
      },
      {
        letter: 'A',
        name: 'Approver',
        description: 'The single person who says "yes" or "no."',
      },
      {
        letter: 'C',
        name: 'Contributor',
        description: 'Provides data, perspectives, or technical input.',
      },
      {
        letter: 'I',
        name: 'Informed',
        description: 'Notified once the decision is made.',
      },
    ],
    exampleTitle: 'Choosing a New AI Vendor',
    exampleRows: [
      {
        letter: 'D',
        detail: 'IT Project Manager (runs the RFP, schedules demos, compiles the scorecard).',
      },
      {
        letter: 'A',
        detail: 'CTO / Head of AI (makes the final vendor selection).',
      },
      {
        letter: 'C',
        detail: 'Security Lead, Legal Counsel, Data Scientists (evaluate risks, contracts, and accuracy).',
      },
      {
        letter: 'I',
        detail: 'Business Unit Managers (notified of the chosen vendor and rollout timeline).',
      },
    ],
  },
  {
    id: 'rapid',
    number: '03.',
    title: 'RAPID',
    bestFor: 'Best for High-Stakes & Regulated Decisions',
    headerBg: '#0E9F9E',
    headerText: '#FFFFFF',
    letterBg: '#0E9F9E',
    letterText: '#FFFFFF',
    roles: [
      {
        letter: 'R',
        name: 'Recommend',
        description: 'Gathers data and proposes a course of action.',
      },
      {
        letter: 'A',
        name: 'Agree',
        description:
          'Holds a formal veto over a narrow domain (e.g., legal/compliance) without owning the whole business decision.',
      },
      {
        letter: 'P',
        name: 'Perform',
        description: 'Executes the decision once it is made.',
      },
      {
        letter: 'I',
        name: 'Input',
        description: 'Consulted for facts/expertise; no veto power.',
      },
      {
        letter: 'D',
        name: 'Decide',
        description: 'The single executive who owns the final decision and breaks ties.',
      },
    ],
    exampleTitle: 'Launching an AI Credit Approval Model in a Bank',
    exampleRows: [
      {
        letter: 'R',
        detail: 'Product Manager / AI Lead (proposes the model rules and deployment plan).',
      },
      {
        letter: 'A',
        detail: 'Chief Compliance Officer (can veto deployment if fair-lending laws are violated).',
      },
      {
        letter: 'P',
        detail: 'Underwriting Operations Analysts (use the model in daily workflows once live).',
      },
      {
        letter: 'I',
        detail: 'Data Science & IT Security (provide accuracy, drift, and security test results).',
      },
      {
        letter: 'D',
        detail: 'Head of Credit & Underwriting Operations (single accountable owner who authorizes go-live).',
      },
    ],
  },
];

export function DecisionRightsSection() {
  return (
    <section id="decision-rights" className="scroll-mt-24">
      <div className="mb-6">
        <div className="water-text-shadow">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[28px]">
            Quick Reference: Decision Rights Frameworks
          </h2>
          <p className="mt-1 max-w-[70ch] text-sm text-white/90">
            Once a decision has its rung on the delegation ladder, use one of these three frameworks to clarify who does the work, who contributes, and who owns the final call.
          </p>
        </div>

        {/* Quick Rule of Thumb callout */}
        <div className="glass-panel mt-4 rounded-[18px] border-l-4 border-l-[#064E54] px-5 py-4 sm:px-6">
          <p className="font-display text-sm leading-relaxed sm:text-[15px]">
            <span className="mr-2 font-bold text-[#064E54]">Quick Rule of Thumb:</span>
            <span className="font-medium text-ink">
              Use RACI to manage ongoing tasks, DACI to get a project decision across the finish line, and RAPID when multiple teams, legal/compliance vetoes, and high risk are involved.
            </span>
          </p>
        </div>
      </div>

      {/* Three-column balanced comparison grid */}
      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
        {FRAMEWORKS.map((fw) => (
          <article
            key={fw.id}
            className="glass-panel flex flex-col overflow-hidden rounded-[22px]"
          >
            {/* Colored header strip matching the ocean ladder palette */}
            <div
              className="px-5 py-4"
              style={{
                backgroundColor: fw.headerBg,
                color: fw.headerText,
              }}
            >
              <h3 className="font-display text-xl font-bold leading-tight tracking-tight">
                <span className="mr-2 font-mono text-sm font-medium tabular-nums opacity-85">
                  {fw.number}
                </span>
                {fw.title}
              </h3>
              <p className="mt-1 text-xs leading-snug opacity-90">{fw.bestFor}</p>
            </div>

            {/* Roles definition list */}
            <div className="flex-1 space-y-3 p-5">
              {fw.roles.map((role) => (
                <div key={role.letter} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: fw.letterBg,
                      color: fw.letterText,
                    }}
                  >
                    {role.letter}
                  </span>
                  <p className="text-sm leading-snug text-ink-muted">
                    <span className="font-bold text-ink">{role.name}:</span> {role.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Use Case Example block */}
            <div className="space-y-2.5 border-t border-[#06343C]/12 bg-white/55 px-5 py-4">
              <div>
                <span className="block font-mono text-[11px] font-semibold text-[#064E54]">
                  Use Case Example
                </span>
                <h4 className="mt-0.5 font-display text-sm font-bold leading-snug text-ink">
                  {fw.exampleTitle}
                </h4>
              </div>

              <dl className="space-y-2">
                {fw.exampleRows.map((row) => (
                  <div
                    key={`${fw.id}-${row.letter}`}
                    className="flex items-start gap-2.5 text-xs leading-relaxed"
                  >
                    <dt className="w-4 shrink-0 font-mono font-semibold text-[#077A7F]">
                      {row.letter}:
                    </dt>
                    <dd className="text-ink-muted">{row.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
