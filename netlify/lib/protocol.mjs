// The Draft House coordination protocol (bonalti1/IDEAS docs/COORDINATION.md): one kind label,
// one agent label, one priority label, a status label, and the nine-field template.
// The server builds every issue and comment; the browser only supplies the words.
export const PRIORITIES = ['P0', 'P1', 'P2', 'P3'];
export const CHOICES = ['Approve', 'Decline', 'Answer'];

export function instructionIssue(project, agent, { title, text, priority }) {
  const body = [
    '```',
    `Responsible agent:   ${agent.name}`,
    `Objective:           ${title}`,
    `Priority:            ${priority}`,
    `Branch and commit:   ${project.branch} @ ${project.commit.short}`,
    `Acceptance criteria: to be confirmed by ${agent.name}`,
    'Dependencies:        none',
    'Status:              open',
    'Evidence:            (the agent fills this in)',
    'Next agent:          Founder',
    '```',
    '',
    text,
    '',
    'Sent by the founder from Founder Studio.',
  ].join('\n');
  return { title, body, labels: ['task', agent.label, priority, 'status:open'] };
}

export function decisionComment(choice, text) {
  return `Founder (via Founder Studio): ${choice}.${text ? `\n\n${text}` : ''}`;
}

const oneLine = (s) => typeof s === 'string' && !/[\r\n]/.test(s);
export function validateInstruction(b, agents) {
  if (!b || typeof b !== 'object') return 'Missing instruction.';
  if (!agents.some((a) => a.id === b.recipient)) return 'Choose a recipient.';
  if (!PRIORITIES.includes(b.priority)) return 'Choose a priority.';
  if (!oneLine(b.title) || b.title.trim().length < 8 || b.title.length > 90) return 'The title must be one line of 8 to 90 characters.';
  if (typeof b.text !== 'string' || b.text.trim().length < 8 || b.text.length > 4000) return 'The instruction must be 8 to 4,000 characters.';
  if (typeof b.key !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(b.key)) return 'Missing request key.';
  return null;
}
export function validateDecision(b) {
  if (!b || typeof b !== 'object') return 'Missing answer.';
  if (!Number.isInteger(b.issue) || b.issue < 1) return 'Missing issue.';
  if (!CHOICES.includes(b.choice)) return 'Choose Approve, Decline or Answer.';
  if (typeof b.text !== 'string' || b.text.length > 3000) return 'The details must be at most 3,000 characters.';
  if (b.confirmed !== true) return 'Confirm the answer before it is posted.';
  if (typeof b.key !== 'string' || !/^[A-Za-z0-9-]{16,64}$/.test(b.key)) return 'Missing request key.';
  return null;
}
export const normalize = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
