import { MessageCircle } from 'lucide-react';
import {
  JO_COURSES_COUNT,
  JO_UPDATED,
  METHODOLOGY_PILLARS,
  SCHOOLS,
  SOCIAL_CHANNELS,
  TEACHER_INFO,
} from '../../data/siteData';
import { OFFICIAL } from '../../data/official';
import { Ext, Table } from '../kit';
import { LESSON_INDEX } from '../lessonIndex';
import type { QA } from '../lessons';
import { Faq, Shell } from './Shell';
import type { PageCtx } from './types';

export const ABOUT = {
  title: 'عن الأستاذ مختار ياسين: خبرته ومدارسه في الأردن ومصدر الأرقام',
  description: `الأستاذ مختار ياسين معلم الثقافة المالية والمحاسبة للتوجيهي في الأردن: خبرة ${TEACHER_INFO.experienceYears} عاماً، ومدارسه الحالية، ودوراته على جو أكاديمي، ومصدر كل رقم مذكور عنه في هذا الموقع.`,
  h1: 'من هو الأستاذ مختار ياسين؟',
  answer: `مختار ياسين معلم أردني يدرّس الثقافة المالية والمحاسبة لطلبة التوجيهي منذ ${TEACHER_INFO.experienceYears} عاماً، على منصة جو أكاديمي وفي ثلاث مدارس خاصة: سكاي الوطنية وألفا الدولية والشوف الدولية. وله حصص مجانية على يوتيوب، وفي هذا الموقع شرح الدروس وأسئلتها مجاناً.`,
  faq: [
    {
      q: 'ماذا يدرّس الأستاذ مختار ياسين؟',
      a: 'يدرّس الثقافة المالية للصف الثاني عشر لطلبة حقل الأعمال وطلبة حقل اللغات والقانون، ومادة المحاسبة، ودورات التكميلي لجيل 2008.',
    },
    {
      q: 'هل هذا هو الموقع الرسمي للأستاذ مختار ياسين؟',
      a: 'نعم، هذا موقع الأستاذ مختار ياسين، والشرح فيه مجاني. أما الدورات المدفوعة فالتسجيل والدفع لها على منصة جو أكاديمي نفسها.',
    },
    {
      q: 'كيف يُكتب اسم مختار ياسين بالإنجليزية؟',
      a: 'يُكتب Mukhtar Yassin، وقد تجده أيضاً Mukhtar Yassen أو Mukhtar Yaseen.',
    },
  ] as QA[],
};

export function AboutView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const cv = 'السيرة الذاتية للأستاذ';
  const profile = <Ext href={TEACHER_INFO.joAcademyProfile}>صفحته على جو أكاديمي</Ext>;
  return (
    <Shell ctx={ctx} crumb="عن الأستاذ" h1={ABOUT.h1} answer={ABOUT.answer}>
      <h2>معلومات الأستاذ ومصدر كل معلومة</h2>
      <Table
        caption="الأستاذ مختار ياسين في أرقام"
        head={['المعلومة', 'التفاصيل', 'المصدر']}
        rows={[
          ['المواد', 'الثقافة المالية والمحاسبة للتوجيهي', cv],
          ['الخبرة', `${TEACHER_INFO.experienceYears} عاماً في المراكز الثقافية والمدارس الخاصة وجو أكاديمي`, cv],
          ['المدارس الحالية', SCHOOLS.map((s) => s.name).join('، '), cv],
          ['أوائل المملكة', 'أكثر من 100 طالب وطالبة', cv],
          ['العلامات الكاملة', 'أكثر من 2,000 علامة كاملة في الثقافة المالية', cv],
          ['الدورات', <span data-live="">{JO_COURSES_COUNT} دورة على جو أكاديمي</span>, profile],
          ['المتابعون', <span data-live="">{TEACHER_INFO.joAcademyFollowers} متابع على جو أكاديمي</span>, profile],
        ]}
      />
      <p>
        أرقام جو أكاديمي تُحدَّث تلقائياً من صفحة الأستاذ هناك، وآخر تغيير فيها كان في{' '}
        <time dateTime={JO_UPDATED.iso}>{JO_UPDATED.label}</time>. أما سنوات الخبرة ونتائج الطلبة فمن السيرة الذاتية
        للأستاذ.
      </p>

      <h2>كيف يشرح الأستاذ المادة؟</h2>
      <ul>
        {METHODOLOGY_PILLARS.map((p) => (
          <li key={p.number}>
            <strong>{p.title}:</strong> {p.description}
          </li>
        ))}
      </ul>

      <h2>أين تدرس مع الأستاذ؟</h2>
      <ul className="doc-cards">
        <li>
          <a href={`${root}financial-literacy/#lessons`}>شرح الدروس على هذا الموقع</a>
          <span>{LESSON_INDEX.length} درساً مشروحاً مع ملخص وأسئلة، مجاناً وبدون تسجيل.</span>
        </li>
        <li>
          <a href={`${root}courses/`}>دورات جو أكاديمي</a>
          <span>دورة تأسيسية مجانية، ودورات مسجلة وتفاعلية وتكميلي، مع أسعارها.</span>
        </li>
        <li>
          <a href={`${root}videos/`}>فيديوهات يوتيوب</a>
          <span>حصص وملخصات مجانية مرتبة بحسب الدرس.</span>
        </li>
      </ul>

      <h2>من أين محتوى هذا الموقع؟</h2>
      <ul>
        <li>
          <strong>الشرح والملخصات:</strong> مبنية على كتاب الطالب للثقافة المالية، الطبعة الثانية 2026، من المركز الوطني
          لتطوير المناهج: <Ext href={OFFICIAL.semester1}>الفصل الأول (PDF)</Ext>،{' '}
          <Ext href={OFFICIAL.semester2}>الفصل الثاني (PDF)</Ext>.
        </li>
        <li>
          <strong>الأسئلة:</strong> أسئلة تدريبية أُعدت لهذا الموقع على دروس الكتاب، وليست أسئلة وزارية.
        </li>
        <li>
          <strong>أسعار الدورات:</strong> قد تتغير، والمعتمد هو السعر الظاهر على جو أكاديمي وقت التسجيل.
        </li>
        <li>
          <strong>وجدت خطأ؟</strong> أرسل رابط الصفحة من <a href={`${root}contact/`}>صفحة التواصل</a> حتى يُصحَّح.
        </li>
      </ul>

      <Faq items={ABOUT.faq} />
    </Shell>
  );
}

export const CONTACT = {
  title: 'تواصل مع الأستاذ مختار ياسين في عمّان والأردن | واتساب والمنصة',
  description:
    'راسل الأستاذ مختار ياسين عبر واتساب، أو انضم إلى قروب جيل 2009، أو سجّل في دوراته على جو أكاديمي. وهنا حساباته الرسمية، وماذا تكتب في رسالتك حتى يفهم سؤالك.',
  h1: 'كيف تتواصل مع الأستاذ مختار ياسين؟',
  answer:
    'راسل الأستاذ عبر واتساب لأسئلة المادة والتسجيل في المراكز. ولأوراق العمل والتنبيهات انضم إلى قروب جيل 2009، ولدورات جو أكاديمي سجّل من المنصة نفسها.',
  faq: [
    {
      q: 'هل يمكن الاتصال بالأستاذ مختار ياسين هاتفياً؟',
      a: 'التواصل مع الأستاذ عبر واتساب فقط، وزر واتساب موجود في كل صفحات هذا الموقع.',
    },
    {
      q: 'كيف أسجّل في دورات الأستاذ على جو أكاديمي؟',
      a: 'افتح صفحة الدورة على جو أكاديمي، وسجّل الدخول إلى حسابك أو أنشئ حساباً، ثم اختر الشراء. الدورة التأسيسية لجيل 2009 مجانية.',
    },
    {
      q: 'كيف أنضم إلى قروب الواتساب لجيل 2009؟',
      a: 'اضغط زر القروب في أعلى هذه الصفحة، ثم اختر الانضمام داخل واتساب.',
    },
  ] as QA[],
};

export function ContactView({ ctx }: { ctx: PageCtx }) {
  const { root } = ctx;
  const whatsapp = <Ext href={TEACHER_INFO.whatsappDirect}>واتساب الأستاذ</Ext>;
  return (
    <Shell
      ctx={ctx}
      crumb="التواصل"
      h1={CONTACT.h1}
      answer={CONTACT.answer}
      extra={
        <div className="doc-actions">
          <Ext href={TEACHER_INFO.whatsappDirect} className="btn btn-gold">
            <MessageCircle size={18} aria-hidden="true" />
            راسل الأستاذ عبر واتساب
          </Ext>
          <Ext href={TEACHER_INFO.whatsappCommunity} className="btn btn-glass-dark">
            قروب جيل 2009
          </Ext>
        </div>
      }
    >
      <h2>أي طريق يناسب طلبك؟</h2>
      <Table
        caption="طرق التواصل بحسب الطلب"
        head={['ماذا تريد؟', 'أين تذهب؟']}
        rows={[
          ['سؤال في درس أو مسألة', whatsapp],
          ['أوراق العمل وتنبيهات البث المباشر', <Ext href={TEACHER_INFO.whatsappCommunity}>قروب جيل 2009</Ext>],
          ['التسجيل في دورة إلكترونية أو الدفع', <Ext href={TEACHER_INFO.joAcademyProfile}>صفحة الأستاذ على جو أكاديمي</Ext>],
          ['معرفة أسعار الدورات والفرق بينها', <a href={`${root}courses/`}>دورات جو أكاديمي</a>],
          ['التسجيل في مركز', whatsapp],
          ['الإبلاغ عن خطأ في هذا الموقع', <>{whatsapp}، مع رابط الصفحة</>],
        ]}
      />

      <h2>ماذا تكتب في رسالتك؟</h2>
      <p>حتى يفهم الأستاذ طلبك من أول رسالة، اكتب:</p>
      <ol>
        <li>اسمك وجيلك (2009 أو 2008) وحقلك.</li>
        <li>اسم الدرس، أو اسم الدورة التي تسأل عنها.</li>
        <li>صورة واضحة للسؤال مع محاولتك في الحل، حتى لو لم تكتمل.</li>
      </ol>
      <p>
        وقد تجد الجواب الآن قبل أن ترسل: <a href={`${root}financial-literacy/#lessons`}>شرح كل درس</a>،{' '}
        <a href={`${root}questions/`}>أسئلة مع الحل</a>، <a href={`${root}resources/`}>الكتاب وأوراق العمل</a>.
      </p>

      <h2>ما الحسابات الرسمية للأستاذ؟</h2>
      <ul className="doc-cards">
        {SOCIAL_CHANNELS.map((c) => (
          <li key={c.id}>
            <Ext href={c.url}>{c.name}</Ext>
            <span>
              <bdi>{c.handle}</bdi>. {c.description}
            </span>
          </li>
        ))}
      </ul>
      <p className="doc-gap">
        هذه هي الحسابات المرتبطة بهذا الموقع. إذا وصلتك رسالة من حساب آخر باسم الأستاذ، فتأكد منه عبر واتساب قبل أن
        ترسل معلوماتك أو تدفع أي مبلغ. ولمعرفة المزيد عن الأستاذ افتح <a href={`${root}about/`}>صفحة التعريف به</a>.
      </p>

      <Faq items={CONTACT.faq} />
    </Shell>
  );
}
