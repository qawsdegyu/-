import { EXAM_UNITS, ONLINE_EXAMS } from '../../data/siteData';
import { Ext } from '../kit';

/** امتحانات جو أكاديمي: كل الوحدات، أو وحدة واحدة */
export function ExamList({ unit }: { unit?: number }) {
  const units = ([1, 2, 3] as const).filter((u) => !unit || u === unit);
  return (
    <>
      {units.map((u) => (
        <div key={u}>
          {!unit && <h3>{EXAM_UNITS[u]}</h3>}
          <ul>
            {ONLINE_EXAMS.filter((e) => e.unit === u).map((e) => (
              <li key={e.id}>
                <Ext href={e.url}>
                  {e.title}: {e.topic}
                </Ext>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
