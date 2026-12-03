// Výběr „z čeho hrát“ – jen z témat, která se do hry smí dostat.
import { SUBJECTS } from '../data';
import type { SubjectId, Topic } from '../types';

export type Scope = 'all' | SubjectId | `topic:${string}`;

export function topicsIn(scope: Scope, topics: Topic[]): Topic[] {
  if (scope === 'all') return topics;
  if (scope.startsWith('topic:')) return topics.filter((t) => t.id === scope.slice(6));
  return topics.filter((t) => t.subject === scope);
}

export function ScopePicker({
  value,
  onChange,
  topics,
  allLabel = 'Mix ze všeho, co už umím',
}: {
  value: Scope;
  onChange: (scope: Scope) => void;
  topics: Topic[];
  allLabel?: string;
}) {
  const subjects = (Object.keys(SUBJECTS) as SubjectId[]).filter((id) => topics.some((t) => t.subject === id));
  return (
    <label className="block text-left">
      <span className="label">Z čeho hrát</span>
      <select className="input mt-1" value={value} onChange={(e) => onChange(e.target.value as Scope)}>
        <option value="all">{allLabel}</option>
        {subjects.map((id) => (
          <option key={id} value={id}>
            {SUBJECTS[id].name}
          </option>
        ))}
        {subjects.map((id) => (
          <optgroup key={id} label={`${SUBJECTS[id].short} – jedno téma`}>
            {topics
              .filter((t) => t.subject === id)
              .map((t) => (
                <option key={t.id} value={`topic:${t.id}`}>
                  {t.title}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
