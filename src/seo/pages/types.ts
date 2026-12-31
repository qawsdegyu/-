import type { ReactNode } from 'react';
import type { QA } from '../lessons';
import type { Node, Schema } from '../schema';

export interface PageCtx {
  /** المسار النسبي لجذر الموقع، مثل ../ أو ../../ */
  root: string;
  /** رابط الموقع المنشور بلا شرطة أخيرة، وفارغ قبل النشر */
  site: string;
  path: string;
  updated: string;
  updatedLabel: string;
  reviewedLabel: string;
  /** هل الملف موجود في public؟ */
  has: (file: string) => boolean;
}

export interface PageMeta {
  published: string;
  modified: string;
  reviewedOn: string;
}

/** اسم الصفحة ومسارها في مسار التنقل */
export type Crumb = [name: string, path: string];

export interface PageDef {
  path: string;
  /** اسم مختصر للقوائم و llms.txt */
  label: string;
  title: string;
  description: string;
  type: 'website' | 'article' | 'profile';
  schemaType?: 'ProfilePage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  /** نص الصورة المصغرة عند المشاركة */
  share: string;
  /** الصفحات الأعلى منها، دون الرئيسية ودون الصفحة نفسها */
  parents?: Crumb[];
  lang?: 'en';
  /** ملف تفاعلي من src/tools، والصفحة تبقى مقروءة كاملة بدونه */
  script?: string;
  faq?: QA[];
  /** موضوع الصفحة في البيانات المنظمة، وبدونه يكون المادة نفسها */
  topics?: string[];
  /** تُكمل React تشغيلها في المتصفح. باقي الصفحات HTML ثابت */
  hydrate?: boolean;
  view: (ctx: PageCtx) => ReactNode;
  /** عقد إضافية في البيانات المنظمة */
  nodes?: (s: Schema, meta: PageMeta) => Node[];
}
