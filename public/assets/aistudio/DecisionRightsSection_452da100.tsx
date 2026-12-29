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
    headerBg: '#103B3D',
    headerText: '#EFF4F5',
    letterBg: '#103B3D',
    letterText: '#EFF4F5',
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
    headerBg: '#155C5B',
    headerText: '#EFF4F5',
    letterBg: '#155C5B',
    letterText: '#EFF4F5',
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
    headerBg: '#167B76',
    headerText: '#EFF4F5',
    letterBg: '#167B76',
    letterText: '#EFF4F5',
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
        <h2 className="text-2xl font-semibold text-[#EFF4F5] tracking-tight">
          Quick Reference: Decision Rights Frameworks
        </h2>
        <p className="text-sm text-[#9DB0B4] mt-1 max-w-[70ch]">
          Once a decision has its rung on the delegation ladder, use one of these three frameworks to clarify who does the work, who contributes, and who owns the final call.
        </p>

        {/* Quick Rule of Thumb — styled to match the Inspecting callout */}
        <div className="mt-4 rounded-xl border border-[#243237] bg-[#11191C] px-5 sm:px-6 py-4">
          <p className="font-display text-sm sm:text-[15px] leading-relaxed">
            <span className="font-semibold text-[#FBBF24] mr-2">
              Quick Rule of Thumb:
            </span>
            <span className="font-medium text-[#FEF3C7]">
              Use RACI to manage ongoing tasks, DACI to get a project decision across the finish line, and RAPID when multiple teams, legal/compliance vetoes, and high risk are involved.
            </span>
          </p>
        </div>
      </div>

      {/* Three-column balanced comparison grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {FRAMEWORKS.map((fw) => (
          <article
            key={fw.id}
            className="rounded-xl border border-[#223035] bg-[#11191C] overflow-hidden flex flex-col"
          >
            {/* Colored header strip matching the ladder palette */}
            <div
              className="px-5 py-4 border-b border-[#223035]"
              style={{
                backgroundColor: fw.headerBg,
                color: fw.headerText,
              }}
            >
              <h3 className="font-display font-bold text-xl leading-tight tracking-tight">
                <span className="font-mono text-sm font-medium opacity-80 tabular-nums mr-2">
                  {fw.number}
                </span>
                {fw.title}
              </h3>
              <p className="text-xs opacity-90 mt-1 leading-snug">
                {fw.bestFor}
              </p>
            </div>

            {/* Roles definition list */}
            <div className="p-5 space-y-3 flex-1">
              {fw.roles.map((role) => (
                <div key={role.letter} className="flex items-start gap-3">
                  <span
                    className="font-mono font-medium text-xs w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 tabular-nums"
                    style={{
                      backgroundColor: fw.letterBg,
                      color: fw.letterText,
                    }}
                  >
                    {role.letter}
                  </span>
                  <p className="text-sm text-[#C1CFD2] leading-snug">
                    <span className="font-semibold text-[#EFF4F5]">{role.name}:</span>{' '}
                    {role.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Use Case Example block */}
            <div className="px-5 py-4 border-t border-[#1F2D32] bg-[#0E1518] space-y-2.5">
              <div>
                <span className="block font-mono text-[11px] text-[#82979C]">
                  Use Case Example
                </span>
                <h4 className="font-display font-semibold text-sm text-[#EFF4F5] mt-0.5 leading-snug">
                  {fw.exampleTitle}
                </h4>
              </div>

              <dl className="space-y-2">
                {fw.exampleRows.map((row) => (
                  <div key={`${fw.id}-${row.letter}`} className="flex items-start gap-2.5 text-xs leading-relaxed">
                    <dt className="font-mono font-medium text-[#1FCAC2] w-4 shrink-0">
                      {row.letter}:
                    </dt>
                    <dd className="text-[#B4C4C7]">{row.detail}</dd>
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
