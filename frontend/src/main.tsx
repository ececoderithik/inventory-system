import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import { useEffect } from 'react';
import App from './App';
import { store } from './app/store';
import { useApplyTheme } from './hooks/useApplyTheme';
import './index.css';

function RootApp() {
  useApplyTheme();

  useEffect(() => {
    // #region agent log
    fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H1',location:'src/main.tsx:16',message:'App mounted and CSS import path executed',data:{path:window.location.pathname,href:window.location.href},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    const probePadding = document.createElement('div');
    probePadding.className = 'p-6';
    probePadding.style.position = 'absolute';
    probePadding.style.visibility = 'hidden';
    document.body.appendChild(probePadding);
    const paddingTop = window.getComputedStyle(probePadding).paddingTop;
    probePadding.remove();

    // #region agent log
    fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H2',location:'src/main.tsx:28',message:'Computed style check for p-6 utility',data:{paddingTop},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    const probeText = document.createElement('div');
    probeText.className = 'text-2xl font-bold';
    probeText.style.position = 'absolute';
    probeText.style.visibility = 'hidden';
    probeText.textContent = 'tailwind-probe';
    document.body.appendChild(probeText);
    const fontSize = window.getComputedStyle(probeText).fontSize;
    const fontWeight = window.getComputedStyle(probeText).fontWeight;
    probeText.remove();

    // #region agent log
    fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H3',location:'src/main.tsx:42',message:'Computed style check for text/font utilities',data:{fontSize,fontWeight},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    const stylesheetCount = Array.from(document.styleSheets).length;
    const inlineSheetCount = Array.from(document.styleSheets).filter((sheet) => !sheet.href).length;
    const bodyClass = document.body.className;
    const rootClass = document.documentElement.className;

    // #region agent log
    fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H4',location:'src/main.tsx:53',message:'Stylesheet and theme class snapshot',data:{stylesheetCount,inlineSheetCount,bodyClass,rootClass},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    let cssRuleCount = 0;
    let hasP6Rule = false;
    let hasText2xlRule = false;
    let cssReadError = '';
    try {
      const rules = Array.from(document.styleSheets)
        .flatMap((sheet) => Array.from(sheet.cssRules ?? []));
      cssRuleCount = rules.length;
      hasP6Rule = rules.some((rule) => (rule as CSSStyleRule).selectorText === '.p-6');
      hasText2xlRule = rules.some((rule) => (rule as CSSStyleRule).selectorText === '.text-2xl');
    } catch (error) {
      cssReadError = error instanceof Error ? error.message : 'unknown';
    }

    // #region agent log
    fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H5',location:'src/main.tsx:72',message:'CSSOM rule lookup for tailwind utility selectors',data:{cssRuleCount,hasP6Rule,hasText2xlRule,cssReadError},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    fetch(`/src/index.css?debug=${Date.now()}`)
      .then((res) => res.text())
      .then((cssText) => {
        const hasTailwindDirective = cssText.includes('@tailwind');
        const hasUtilityRule = cssText.includes('.p-6');
        const sample = cssText.slice(0, 180);
        // #region agent log
        fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H6',location:'src/main.tsx:84',message:'Fetched served CSS text from Vite',data:{hasTailwindDirective,hasUtilityRule,sample},timestamp:Date.now()})}).catch(()=>{});
        // #endregion
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'css-fetch-failed';
        // #region agent log
        fetch('http://127.0.0.1:7475/ingest/d4505943-d365-4e7a-9210-f9685038b2da',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'f8f549'},body:JSON.stringify({sessionId:'f8f549',runId:'run-tailwind-debug',hypothesisId:'H6',location:'src/main.tsx:92',message:'Failed to fetch served CSS text from Vite',data:{message},timestamp:Date.now()})}).catch(()=>{});
        // #endregion
      });
  }, []);

  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position="top-right" />
        <RootApp />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
);
