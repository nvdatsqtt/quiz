import TheoryAiPanel from "@/components/TheoryAiPanel";

export default function TheoryChatPane({
    aiPanelWidth, handleStartTheoryAiResize, setAiPanelWidth, setAiPanelOpen, subject,
    activeStage, activeTopicData, username, fullName, isAdmin, openEditorWithData, onSaveTheoryOverride,
    setSaveNotice, setSaveError
}) {
  return (
    <aside
      style={{ "--theory-ai-w": `${aiPanelWidth}px` }}
      className="absolute lg:relative inset-y-0 right-0 z-30 w-full sm:w-[380px] lg:w-[var(--theory-ai-w)] shrink-0 shadow-2xl lg:shadow-none"
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Kéo để thay đổi độ rộng cột Hỏi AI"
        title="Kéo để thay đổi độ rộng (nhấp đúp đặt lại mặc định)"
        onPointerDown={handleStartTheoryAiResize}
        onDoubleClick={() => {
          setAiPanelWidth(400);
          try {
            window.localStorage.setItem("theory_ai_panel_width_v1", "400");
          } catch {}
        }}
        className="hidden lg:flex absolute -left-2 top-0 bottom-0 w-3 z-20 cursor-col-resize items-center justify-center group"
      >
        <span className="h-14 w-1 rounded-full bg-slate-300/80 group-hover:bg-indigo-500 transition-colors" />
      </div>
      <TheoryAiPanel
        onClose={() => setAiPanelOpen(false)}
        subject={subject}
        chapter={activeStage.chapter}
        topicData={activeTopicData}
        username={username}
        fullName={fullName}
        isAdmin={isAdmin}
        onApplySuggestion={(nextData, summary) =>
          openEditorWithData(nextData, summary || "")
        }
        onSaveDirectly={
          isAdmin && onSaveTheoryOverride
            ? async (nextData) => {
                await onSaveTheoryOverride({
                  chapter: activeStage.chapter,
                  topic: activeTopicData.topic,
                  inheritsFrom: String(nextData?.inheritsFrom ?? "").trim(),
                  contextIntro: String(nextData?.contextIntro ?? "").trim(),
                  corePrinciples: Array.isArray(nextData?.corePrinciples)
                    ? nextData.corePrinciples
                    : [],
                  quickFormulas: String(nextData?.quickFormulas ?? "").trim(),
                  examTraps: Array.isArray(nextData?.examTraps)
                    ? nextData.examTraps
                    : [],
                });
                setSaveNotice("Đã áp dụng bản vá AI và lưu lâu dài lên cơ sở dữ liệu.");
                setSaveError("");
              }
            : null
        }
      />
    </aside>
  );
}
