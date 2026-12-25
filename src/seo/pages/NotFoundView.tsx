import { Shell } from './Shell';
import type { PageCtx } from './types';

export function NotFoundView({ ctx }: { ctx: PageCtx }) {
  return (
    <Shell
      ctx={ctx}
      crumb="صفحة غير موجودة"
      h1="الصفحة غير موجودة"
      answer="ربما تغيّر الرابط أو كُتب بشكل غير صحيح. ابدأ من الصفحة الرئيسية أو من دليل المادة."
      toc={false}
    >
      <div className="doc-actions">
        <a href={ctx.root} className="btn btn-gold">
          الصفحة الرئيسية
        </a>
        <a href={`${ctx.root}financial-literacy/`} className="btn btn-ivory">
          دليل الثقافة المالية
        </a>
      </div>
    </Shell>
  );
}
