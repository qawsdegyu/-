import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Play,
  PlayCircle,
  Search,
} from 'lucide-react';
import {
  EXAM_UNITS,
  ONLINE_EXAMS,
  TEXTBOOKS,
  VIDEO_SUMMARIES,
  WORKSHEETS,
  type VideoSummaryItem,
} from '../data/siteData';

type BagTab = 'worksheets' | 'exams' | 'videos' | 'textbook';

const STORAGE_KEY = 'mukhtar_bag_completed_v1';

interface ElectronicBagProps {
  activeTab: BagTab;
  onChangeTab: (tab: BagTab) => void;
  onSelectVideo: (video: VideoSummaryItem) => void;
}

export function ElectronicBag({
  activeTab,
  onChangeTab,
  onSelectVideo,
}: ElectronicBagProps) {
  const [query, setQuery] = useState('');
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  // القراءة بعد التحميل حتى تطابق الصفحة نسخة HTML الجاهزة
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setCompletedIds(JSON.parse(saved) as string[]);
    } catch {
      // التخزين غير متاح أو تالف: نبدأ من الصفر
    }
  }, []);

  const toggleCompleted = (id: string) => {
    const next = completedIds.includes(id)
      ? completedIds.filter((item) => item !== id)
      : [...completedIds, id];
    setCompletedIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const totalTrackable = WORKSHEETS.length + ONLINE_EXAMS.length + VIDEO_SUMMARIES.length;
  const completionPct = Math.round((completedIds.length / totalTrackable) * 100);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredWorksheets = useMemo(
    () =>
      WORKSHEETS.filter(
        (item) =>
          !normalizedQuery ||
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.subtitle.toLowerCase().includes(normalizedQuery) ||
          item.lessonTag.toLowerCase().includes(normalizedQuery)
      ),
    [normalizedQuery]
  );

  const filteredExams = useMemo(
    () =>
      ONLINE_EXAMS.filter(
        (item) =>
          !normalizedQuery ||
          item.title.toLowerCase().includes(normalizedQuery) ||
          EXAM_UNITS[item.unit].includes(normalizedQuery) ||
          item.topic.toLowerCase().includes(normalizedQuery)
      ),
    [normalizedQuery]
  );

  const filteredVideos = useMemo(
    () =>
      VIDEO_SUMMARIES.filter(
        (item) =>
          !normalizedQuery ||
          item.title.toLowerCase().includes(normalizedQuery) ||
          item.description.toLowerCase().includes(normalizedQuery) ||
          item.lessonTag.toLowerCase().includes(normalizedQuery)
      ),
    [normalizedQuery]
  );

  const tabs: { id: BagTab; label: string; count: number; icon: typeof FileText }[] = [
    { id: 'worksheets', label: 'أوراق العمل', count: filteredWorksheets.length, icon: FileText },
    { id: 'exams', label: 'الامتحانات الإلكترونية', count: filteredExams.length, icon: ClipboardCheck },
    { id: 'videos', label: 'ملخصات الفيديو', count: filteredVideos.length, icon: PlayCircle },
    { id: 'textbook', label: 'الكتاب المدرسي', count: TEXTBOOKS.length, icon: BookOpen },
  ];

  return (
    <section id="bag" className="section bag-studio">
      <div className="container">
        <div className="section-header-editorial">
          <div>
            <span className="eyebrow-gold">منصة المذاكرة الذكية • الثقافة المالية</span>
            <h2 className="section-title">الحقيبة الإلكترونية التفاعلية</h2>
          </div>
          <p className="section-subtitle">
            ابحث بسرعة في أوراق العمل، الامتحانات المحوسبة، ملخصات الفيديو، والكتاب
            المدرسي وتابع نسبة إنجازك
          </p>
        </div>

        <div className="cockpit-header-bar">
          <div>
            <div className="font-display" style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink-900)' }}>
              مؤشر إنجازك <span style={{ whiteSpace: 'nowrap' }}>(توجيهي 2009)</span>
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--ink-500)' }}>
              اضغط على «تحديد كمكتمل» عند إنهاء أي ورقة عمل أو امتحان أو فيديو لتتبع تقدمك
            </div>
          </div>

          <div className="mastery-meter">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.86rem',
                fontWeight: 800,
                marginBottom: '6px',
              }}
            >
              <span style={{ color: 'var(--ink-700)' }}>
                تم إنجاز {completedIds.length} من {totalTrackable} مهمة
              </span>
              <span style={{ color: 'var(--gold-600)' }}>{completionPct}%</span>
            </div>
            <div
              style={{
                height: '8px',
                borderRadius: '999px',
                background: 'var(--parchment)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${completionPct}%`,
                  height: '100%',
                  borderRadius: '999px',
                  background: 'linear-gradient(90deg, var(--gold-500), var(--emerald-600))',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>
        </div>

        <div className="bag-controls">
          <div className="bag-tabs" role="tablist" aria-label="أقسام الحقيبة الإلكترونية">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`bag-tab ${isActive ? 'active' : ''}`}
                  onClick={() => onChangeTab(tab.id)}
                >
                  <Icon size={17} />
                  <span>{tab.label}</span>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      background: isActive ? 'rgba(230, 195, 114, 0.2)' : 'var(--parchment)',
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab !== 'textbook' && (
            <div className="bag-search-box">
              <Search size={17} className="bag-search-icon" />
              <input
                id="bag-search"
                name="bag-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث باسم الدرس (مثل: القيد المزدوج)..."
                className="bag-search-input"
                aria-label="البحث في الحقيبة الإلكترونية"
              />
            </div>
          )}
        </div>

        <div className="cards-grid-2" hidden={activeTab !== 'worksheets'}>
          {filteredWorksheets.length > 0 ? (
            filteredWorksheets.map((ws) => {
              const isDone = completedIds.includes(ws.id);
              return (
                <article
                  key={ws.id}
                  className={`studio-sheet-card ${isDone ? 'completed' : ''}`}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        marginBottom: '14px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="sheet-code">{ws.code}</span>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: 'var(--sapphire-600)',
                            background: 'var(--sapphire-50)',
                            padding: '4px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          {ws.lessonTag}
                        </span>
                      </div>

                      <button
                        type="button"
                        className={`complete-toggle-btn ${isDone ? 'done' : ''}`}
                        onClick={() => toggleCompleted(ws.id)}
                      >
                        {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                        <span>{isDone ? 'تم الإنجاز' : 'تحديد كمكتمل'}</span>
                      </button>
                    </div>

                    <h3
                      className="font-display"
                      style={{ fontSize: '1.16rem', fontWeight: 800, marginBottom: '6px' }}
                    >
                      {ws.title}
                    </h3>
                    <p style={{ fontSize: '0.91rem', color: 'var(--ink-500)' }}>
                      {ws.subtitle}
                    </p>
                  </div>

                  <div className="resource-footer">
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-500)', fontWeight: 600 }}>
                      {ws.unit}
                    </span>
                    <a
                      href={ws.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-obsidian"
                      style={{ padding: '9px 16px', fontSize: '0.86rem', whiteSpace: 'nowrap' }}
                    >
                      <span>فتح ورقة العمل (PDF)</span>
                      <ExternalLink size={15} />
                    </a>
                  </div>
                </article>
              );
            })
          ) : (
            <EmptySearchState onReset={() => setQuery('')} />
          )}
        </div>

        <div className="cards-grid-3" hidden={activeTab !== 'exams'}>
          {filteredExams.length > 0 ? (
            filteredExams.map((exam) => {
              const isDone = completedIds.includes(exam.id);
              return (
                <article
                  key={exam.id}
                  className={`studio-sheet-card ${isDone ? 'completed' : ''}`}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        marginBottom: '14px',
                      }}
                    >
                      <span
                        className="font-editorial"
                        style={{
                          fontSize: '1.8rem',
                          fontWeight: 700,
                          color: 'var(--gold-500)',
                          lineHeight: 1,
                        }}
                      >
                        {exam.number}
                      </span>

                      <button
                        type="button"
                        className={`complete-toggle-btn ${isDone ? 'done' : ''}`}
                        onClick={() => toggleCompleted(exam.id)}
                      >
                        {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                        <span>{isDone ? 'تم الحل' : 'تحديد كمكتمل'}</span>
                      </button>
                    </div>

                    <span className="eyebrow-gold" style={{ fontSize: '0.75rem', marginBottom: '8px' }}>
                      {EXAM_UNITS[exam.unit]} • جو أكاديمي
                    </span>

                    <h3
                      className="font-display"
                      style={{ fontSize: '1.14rem', fontWeight: 800, marginBottom: '6px' }}
                    >
                      {exam.title}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--ink-500)' }}>
                      المحور: <strong style={{ color: 'var(--ink-900)' }}>{exam.topic}</strong> —
                      اختبار محوسب بتصحيح فوري.
                    </p>
                  </div>

                  <a
                    href={exam.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-gold"
                    style={{ width: '100%' }}
                  >
                    <span>ابدأ الامتحان الآن</span>
                    <ExternalLink size={15} />
                  </a>
                </article>
              );
            })
          ) : (
            <EmptySearchState onReset={() => setQuery('')} />
          )}
        </div>

        <div className="cards-grid-2" hidden={activeTab !== 'videos'}>
          {filteredVideos.length > 0 ? (
            filteredVideos.map((vid) => {
              const isDone = completedIds.includes(vid.id);
              return (
                <article
                  key={vid.id}
                  className={`video-card ${isDone ? 'completed' : ''}`}
                >
                  <button
                    type="button"
                    className="video-thumb-btn"
                    onClick={() => onSelectVideo(vid)}
                    aria-label={`تشغيل ${vid.title}`}
                  >
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      loading="lazy"
                      decoding="async"
                      className="video-thumb-img"
                    />
                    <div className="video-play-overlay">
                      <div className="video-play-circle">
                        <Play size={25} fill="#050912" />
                      </div>
                    </div>
                  </button>

                  <div
                    style={{
                      padding: '22px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '16px',
                      flex: 1,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          marginBottom: '10px',
                        }}
                      >
                        <span className="eyebrow-gold" style={{ marginBottom: 0 }}>
                          {vid.lessonTag}
                        </span>
                        <button
                          type="button"
                          className={`complete-toggle-btn ${isDone ? 'done' : ''}`}
                          onClick={() => toggleCompleted(vid.id)}
                        >
                          {isDone ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                          <span>{isDone ? 'تمت المشاهدة' : 'تحديد كمكتمل'}</span>
                        </button>
                      </div>

                      <h3
                        className="font-display"
                        style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '6px' }}
                      >
                        {vid.title}
                      </h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--ink-500)' }}>
                        {vid.description}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-obsidian"
                        style={{ flex: 1 }}
                        onClick={() => onSelectVideo(vid)}
                      >
                        <PlayCircle size={17} />
                        <span>شاهد الملخص هنا</span>
                      </button>
                      <a
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ivory"
                      >
                        <span>يوتيوب</span>
                        <ExternalLink size={15} />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <EmptySearchState onReset={() => setQuery('')} />
          )}
        </div>
        <p className="bag-more" hidden={activeTab !== 'videos'}>
          <a href="./videos/">كل فيديوهات الدروس مرتبة بحسب الوحدة</a>
        </p>

        {TEXTBOOKS.map((book) => (
          <article key={book.grade} className="textbook-showcase" hidden={activeTab !== 'textbook'}>
            <div className="textbook-3d-wrap">
              <div className="textbook-3d-cover">
                <img
                  src={book.cover}
                  alt={`${book.title}، ${book.grade}`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div>
              <span
                className="eyebrow-gold"
                style={{
                  background: 'rgba(230, 195, 114, 0.14)',
                  color: '#E6C372',
                  borderColor: 'rgba(230, 195, 114, 0.35)',
                }}
              >
                {book.grade}
              </span>
              <h3
                className="font-display"
                style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2rem)', fontWeight: 900, marginBottom: '10px' }}
              >
                {book.title}
              </h3>
              <p style={{ color: '#E6C372', fontWeight: 700, fontSize: '0.95rem', marginBottom: '12px' }}>
                {book.publisher}
              </p>
              <p
                style={{
                  color: 'rgba(241, 245, 249, 0.85)',
                  fontSize: '1rem',
                  marginBottom: '26px',
                  maxWidth: '580px',
                }}
              >
                {book.description}
              </p>

              <a
                href={book.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
              >
                <BookOpen size={18} />
                <span>فتح وقراءة كتاب الطالب (PDF)</span>
                <ExternalLink size={16} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function EmptySearchState({ onReset }: { onReset: () => void }) {
  return (
    <div
      style={{
        gridColumn: '1 / -1',
        background: '#ffffff',
        border: '1px solid var(--border-light)',
        borderRadius: '20px',
        padding: '38px 20px',
        textAlign: 'center',
      }}
    >
      <p style={{ fontWeight: 700, color: 'var(--ink-900)', marginBottom: '12px' }}>
        لا توجد عناصر مطابقة لعبارة البحث في هذا القسم.
      </p>
      <button type="button" className="btn btn-ivory" onClick={onReset}>
        عرض كل العناصر
      </button>
    </div>
  );
}
