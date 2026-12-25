import { SOCIAL_CHANNELS } from '../../data/siteData';
import { CHANNEL_URL, KIND_LABEL, VIDEOS, clock, watchUrl, type Video } from '../../data/videos';
import { Ext } from '../kit';
import { UNITS, lessonsOf, type UnitMeta } from '../lessonIndex';
import { GUIDE_CRUMB, Shell } from './Shell';
import type { PageCtx } from './types';

export const VIDEOS_META = {
  title: 'فيديوهات الثقافة المالية توجيهي 2009 | مختار ياسين',
  description:
    'فيديوهات شرح الثقافة المالية للصف الثاني عشر مع الأستاذ مختار ياسين مجاناً على يوتيوب، مرتبة بحسب الدرس: حصص كاملة، ملخصات، حل أوراق عمل ومراجعات.',
  h1: 'فيديوهات شرح الثقافة المالية مع الأستاذ مختار ياسين',
  answer:
    'هذه حصص الأستاذ مختار ياسين المجانية على يوتيوب لجيل 2009، مرتبة بحسب الوحدة والدرس. ابدأ بالملخص إذا كنت تراجع، وبالشرح الكامل إذا كان الدرس جديداً عليك. وتُضاف الحصص الجديدة إلى الصفحة عند نشرها.',
};

const day = (iso: string) => new Intl.DateTimeFormat('ar-JO-u-nu-latn', { dateStyle: 'medium', timeZone: 'Asia/Amman' }).format(new Date(iso));

function VideoItem({ video }: { video: Video }) {
  return (
    <li className="video-item">
      <Ext href={watchUrl(video.id)}>
        <img
          src={`https://i.ytimg.com/vi/${video.id}/mqdefault.jpg`}
          alt={`صورة فيديو ${video.title}`}
          width={320}
          height={180}
          loading="lazy"
          decoding="async"
        />
      </Ext>
      <div>
        <Ext href={watchUrl(video.id)}>{video.title}</Ext>
        <p>
          {[KIND_LABEL[video.kind], video.duration && clock(video.duration), day(video.published)].filter(Boolean).join('، ')}
        </p>
        <p>{video.description}</p>
      </div>
    </li>
  );
}

export function VideosView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const general = VIDEOS.filter((v) => v.lessons.length === 0);
  const hasVideo = (u: UnitMeta) => lessonsOf(u.no).some((l) => VIDEOS.some((v) => v.lessons.includes(l.key)));
  const written = UNITS.filter((u) => !hasVideo(u));
  const whatsapp = SOCIAL_CHANNELS.find((c) => c.id === 'whatsapp')!;
  return (
    <Shell ctx={ctx} parents={[GUIDE_CRUMB]} crumb="فيديوهات الدروس" h1={VIDEOS_META.h1} answer={VIDEOS_META.answer}>
      {general.length > 0 && (
        <section>
          <h2>التأسيس والمقدمة</h2>
          <ul className="video-list">
            {general.map((v) => (
              <VideoItem key={v.id} video={v} />
            ))}
          </ul>
        </section>
      )}
      {UNITS.filter(hasVideo).map((u) => {
        const keys = lessonsOf(u.no).map((l) => l.key);
        const reviews = VIDEOS.filter((v) => v.lessons.length > 1 && v.lessons.some((k) => keys.includes(k)));
        const lessons = lessonsOf(u.no)
          .map((l) => ({ l, videos: VIDEOS.filter((v) => v.lessons.length === 1 && v.lessons[0] === l.key) }))
          .filter((x) => x.videos.length > 0);
        const missing = lessonsOf(u.no).filter((l) => !lessons.some((x) => x.l.key === l.key));
        return (
          <section key={u.no}>
            <h2>
              فيديوهات {u.ordinal}: {u.name}
            </h2>
            {lessons.map(({ l, videos }) => (
              <div key={l.slug}>
                <h3 className="doc-unit">{l.name}</h3>
                <ul className="video-list">
                  {videos.map((v) => (
                    <VideoItem key={v.id} video={v} />
                  ))}
                </ul>
                <p>
                  الشرح المكتوب: <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
                </p>
              </div>
            ))}
            {reviews.length > 0 && (
              <div>
                <h3 className="doc-unit">مراجعات {u.ordinal}</h3>
                <ul className="video-list">
                  {reviews.map((v) => (
                    <VideoItem key={v.id} video={v} />
                  ))}
                </ul>
              </div>
            )}
            {missing.length > 0 && (
              <p>
                دروس شرحها هنا مكتوب:{' '}
                {missing.map((l, i) => (
                  <span key={l.slug}>
                    {i > 0 && '، '}
                    <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
                  </span>
                ))}
                .
              </p>
            )}
          </section>
        );
      })}
      {written.length > 0 && (
        <section>
          <h2>وحدات شرحها مكتوب حتى الآن</h2>
          <p>لا توجد هنا فيديوهات لهذه الوحدات بعد. اقرأ شرحها المكتوب، وتُضاف الحصص إلى الصفحة عند نشرها:</p>
          <ul>
            {written.map((u) => (
              <li key={u.no}>
                <strong>{u.ordinal}:</strong>{' '}
                {lessonsOf(u.no).map((l, i) => (
                  <span key={l.slug}>
                    {i > 0 && '، '}
                    <a href={`${root}lessons/${l.slug}/`}>{l.name}</a>
                  </span>
                ))}
                .
              </li>
            ))}
          </ul>
        </section>
      )}
      <h2>أين أتابع الحصص الجديدة؟</h2>
      <p>
        على <Ext href={CHANNEL_URL}>قناة الأستاذ مختار ياسين على يوتيوب</Ext>، وفي{' '}
        <Ext href={whatsapp.url}>مجموعة واتساب جيل 2009</Ext>. أما الدورات الكاملة فتجدها في صفحة{' '}
        <a href={`${root}joacademy/`}>دورات جو أكاديمي</a>.
      </p>
    </Shell>
  );
}
