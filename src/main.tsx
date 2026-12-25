import { StrictMode, startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// في النسخة المنشورة تكون الصفحة مكتوبة مسبقاً في HTML، وفي التطوير تكون فارغة
// startTransition تقسم التشغيل إلى دفعات صغيرة فلا تتجمد الصفحة على الهواتف البطيئة
if (root.firstElementChild) startTransition(() => void hydrateRoot(root, app));
else createRoot(root).render(app);
