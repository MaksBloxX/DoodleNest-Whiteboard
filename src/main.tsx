import { createRoot } from "react-dom/client";
import { useEffect, useLayoutEffect, useRef } from "react";
import "./fonts";
import "./style.css";
import { init } from "./startup";
import { Toast, Tooltips } from "./ui";
import { Header, Sidebar, NotesPanel } from "./Chrome";
import { Viewport } from "./Viewport";
import { set, useApp } from "./store";
import { Dialogs } from "./Dialogs";
import { Menus } from "./Menus";
import { useCommands } from "./commands";
import { localized, observeLanguage, useLanguage } from "./i18n";
import "./panels.css";
import "./library/library.css";
import "./icons/icons.css";
function App() {
  useCommands();
  const sidebar = useApp((s) => s.sidebar),
    notes = useApp((s) => s.notes),
    focus = useApp((s) => s.focus);
  const name = useApp((s) => s.book.name),
    language = useLanguage(),
    appRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const root = appRef.current;
    if (!root) return;
    return observeLanguage(root, language);
  }, [language]);
  useEffect(() => {
    document.title = localized(`${name} — DoodleNest Whiteboard`, language);
  }, [name, language]);
  return (
    <div ref={appRef} className={"app" + (focus ? " focus" : "")}>
      <Header />
      <div className="layout">
        {(sidebar || notes) && (
          <button
            className="drawer-veil"
            aria-label="Close sidebar"
            onClick={() => set({ sidebar: false, notes: false })}
          />
        )}
        {sidebar && <Sidebar />}
        <Viewport />
        {notes && <NotesPanel />}
      </div>
      <Menus />
      <Dialogs />
      <Toast />
      <Tooltips />
    </div>
  );
}
init().then(() => createRoot(document.getElementById("root")!).render(<App />));
