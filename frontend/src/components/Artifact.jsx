import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Editor from "@monaco-editor/react";
import JSZip from "jszip";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2,
  Eye,
  Copy,
  Check,
  Download,
  Play,
  Save,
  Sparkles,
  Terminal,
  ChevronRight,
  ChevronDown,
  X,
  PanelRightOpen,
  PanelRightClose,
  Folder,
  FileCode2,
  FileText,
  RefreshCw,
  Menu,
} from "lucide-react";

const detectLanguage = (filename = "") => {
  const extension = filename.split(".").pop()?.toLowerCase();

  const languages = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    java: "java",
    c: "c",
    h: "c",
    cpp: "cpp",
    cc: "cpp",
    cxx: "cpp",
    hpp: "cpp",
    cs: "csharp",
    go: "go",
    rs: "rust",
    kt: "kotlin",
    kts: "kotlin",
    swift: "swift",
    php: "php",
    rb: "ruby",
    dart: "dart",
    sql: "sql",
    html: "html",
    htm: "html",
    css: "css",
    scss: "scss",
    sass: "scss",
    json: "json",
    xml: "xml",
    yaml: "yaml",
    yml: "yaml",
    md: "markdown",
    sh: "shell",
    bash: "shell",
    ps1: "powershell",
    vue: "html",
    svelte: "html",
  };

  return languages[extension] || "plaintext";
};

function Artifact({ artifacts = [], onSave, onFix, onRun }) {
  const reduxArtifacts = useSelector((state) => state.message?.artifacts);

  /*
   * Props get priority.
   * Redux is used as fallback.
   */
  const projectArtifacts = artifacts?.length ? artifacts : reduxArtifacts || [];

  const [selectedFileIndex, setSelectedFileIndex] = useState(0);

  const [activeTab, setActiveTab] = useState("code");

  const [showTerminal, setShowTerminal] = useState(false);

  const [terminalOutput, setTerminalOutput] = useState("");

  const [copied, setCopied] = useState(false);

  const [collapsed, setCollapsed] = useState(false);

  const [hidden, setHidden] = useState(true);

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (projectArtifacts.length > 0) {
      setHidden(false);
    }
  }, [projectArtifacts.length]);

  const [isSaving, setIsSaving] = useState(false);

  const [isFixing, setIsFixing] = useState(false);

  const [isRunning, setIsRunning] = useState(false);

  const [editedFiles, setEditedFiles] = useState({});

  const [expandedArtifacts, setExpandedArtifacts] = useState({});

  /*
   * Flatten all files.
   */
  const files = useMemo(() => {
    return projectArtifacts.flatMap((artifact, artifactIndex) => {
      // Normal coding/project artifact
      if (Array.isArray(artifact.files) && artifact.files.length > 0) {
        return artifact.files.map((file) => ({
          ...file,
          artifactId: artifact.id ?? artifactIndex,
          artifactType: artifact.type,
        }));
      }

      // Generated PDF / PPT / other single-file artifact
      if (artifact.fileName) {
        return [
          {
            name: artifact.fileName,
            content: artifact.content ?? "",
            artifactId: artifact.id ?? artifactIndex,
            artifactType: artifact.type,
            mimeType: artifact.mimeType,
            path: artifact.path,
          },
        ];
      }

      return [];
    });
  }, [projectArtifacts]);

  const selectedFile = files[selectedFileIndex] || null;

  /*
   * Current code.
   */
  const currentContent = selectedFile
    ? (editedFiles[selectedFile.name] ?? selectedFile.content ?? "")
    : "";

  /*
   * Detect web files.
   */
  const htmlFile = files.find(
    (file) => file.name.toLowerCase() === "index.html",
  );

  const cssFile = files.find((file) => file.name.toLowerCase() === "style.css");

  const jsFile = files.find((file) => file.name.toLowerCase() === "script.js");

  const canPreview = Boolean(htmlFile);

  /*
   * Preview document.
   */
  const previewDoc = useMemo(() => {
    if (!canPreview) return "";

    const html = editedFiles[htmlFile?.name] ?? htmlFile?.content ?? "";

    const css = editedFiles[cssFile?.name] ?? cssFile?.content ?? "";

    const js = editedFiles[jsFile?.name] ?? jsFile?.content ?? "";

    return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<meta
  name="viewport"
  content="width=device-width, initial-scale=1.0"
/>
<style>
${css}
</style>
</head>

<body>

${html}

<script>
${js}
<\/script>

</body>
</html>
`;
  }, [canPreview, htmlFile, cssFile, jsFile, editedFiles]);

  /*
   * Unsaved changes.
   */
  const hasUnsavedChanges = Object.keys(editedFiles).length > 0;

  /*
   * Reset selected file if files change.
   */
  useEffect(() => {
    if (selectedFileIndex >= files.length && files.length > 0) {
      setSelectedFileIndex(0);
    }
  }, [files.length, selectedFileIndex]);

  /*
   * Copy.
   */
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentContent);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  /*
   * Edit code.
   */
  const handleEditorChange = (value) => {
    if (!selectedFile) return;

    setEditedFiles((prev) => ({
      ...prev,
      [selectedFile.name]: value ?? "",
    }));
  };

  /*
   * Download current file.
   */
const downloadFile = async () => {
  if (!selectedFile) return;

  try {
    const fileName = selectedFile.name || "";

    const isPdf = fileName.toLowerCase().endsWith(".pdf");

    const isPpt =
      fileName.toLowerCase().endsWith(".pptx") ||
      fileName.toLowerCase().endsWith(".ppt");

    // ==========================================
    // PDF / PPT → DOWNLOAD ORIGINAL BINARY
    // ==========================================

    if (isPdf || isPpt) {
      const downloadUrl =
        `${import.meta.env.VITE_SERVER_URL}/api/agent/download/${encodeURIComponent(
          fileName
        )}`;

      console.log("📥 DOWNLOAD URL:", downloadUrl);

      const response = await fetch(downloadUrl, {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(
          `Download failed: ${response.status}`
        );
      }

      const blob = await response.blob();

      console.log("📦 DOWNLOADED FILE SIZE:", blob.size);

      const url = URL.createObjectURL(blob);

      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = fileName;

      document.body.appendChild(anchor);

      anchor.click();

      anchor.remove();

      URL.revokeObjectURL(url);

      console.log(
        "✅ BINARY FILE DOWNLOADED:",
        fileName
      );

      return;
    }

    // ==========================================
    // NORMAL TEXT / CODE FILE
    // ==========================================

    const blob = new Blob(
      [currentContent],
      {
        type: "text/plain;charset=utf-8",
      }
    );

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = fileName;

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(url);

  } catch (error) {
    console.error(
      "❌ FILE DOWNLOAD ERROR:",
      error
    );

    alert(
      `Failed to download ${selectedFile?.name || "file"}`
    );
  }
};


















































  /*
   * Download entire project as ZIP.
   */
  const downloadProject = async () => {
    if (!files.length) return;

    const zip = new JSZip();

    files.forEach((file) => {
      const content = editedFiles[file.name] ?? file.content ?? "";

      zip.file(file.name, content);
    });

    const blob = await zip.generateAsync({
      type: "blob",
    });

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");

    anchor.href = url;

    anchor.download = "riyanai-project.zip";

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(url);
  };

  /*
   * Save changes.
   *
   * If parent provides onSave,
   * send edited files there.
   */
  const saveChanges = async () => {
    if (!hasUnsavedChanges) return;

    setIsSaving(true);

    try {
      if (onSave) {
        await onSave({
          artifacts: projectArtifacts,
          editedFiles,
        });
      }

      setEditedFiles({});
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setIsSaving(false);
    }
  };

  /*
   * AI FIX.
   */
  const fixCode = async () => {
    if (!selectedFile) return;

    setIsFixing(true);
    setShowTerminal(true);

    setTerminalOutput("AI is analyzing your code...\n");

    try {
      if (onFix) {
        const result = await onFix({
          fileName: selectedFile.name,

          code: currentContent,

          allFiles: files.map((file) => ({
            name: file.name,
            content: editedFiles[file.name] ?? file.content ?? "",
          })),
        });

        if (result?.code !== undefined) {
          setEditedFiles((prev) => ({
            ...prev,
            [selectedFile.name]: result.code,
          }));
        }

        setTerminalOutput(result?.message || "AI fixed the selected file.");
      } else {
        setTerminalOutput("AI Fix API is not connected yet.");
      }
    } catch (error) {
      console.error("AI fix failed:", error);

      setTerminalOutput("AI Fix failed.");
    } finally {
      setIsFixing(false);
    }
  };

  /*
   * RUN.
   *
   * For HTML projects we can
   * preview locally.
   *
   * For C++/Python/Java/etc.
   * backend execution is required.
   */
  const runCode = async () => {
    setIsRunning(true);
    setShowTerminal(true);

    setTerminalOutput(`> Running ${selectedFile?.name || "project"}...\n`);

    try {
      if (onRun) {
        const result = await onRun({
          fileName: selectedFile?.name,

          code: currentContent,

          files: files.map((file) => ({
            name: file.name,
            content: editedFiles[file.name] ?? file.content ?? "",
          })),
        });

        setTerminalOutput(
          result?.output || result?.message || "Execution completed.",
        );

        return;
      }

      if (canPreview) {
        setActiveTab("preview");

        setTerminalOutput("> Web project loaded in preview.");
      } else {
        setTerminalOutput(
          "> Run API is not connected.\n" +
            "> Connect onRun() to your backend code execution service.",
        );
      }
    } catch (error) {
      console.error("Run failed:", error);

      setTerminalOutput(`Execution failed: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  /*
   * File icon.
   */
  const getFileIcon = (fileName = "") => {
    const name = fileName.toLowerCase();

    if (name.endsWith(".html")) return "🌐";

    if (name.endsWith(".css") || name.endsWith(".scss")) return "🎨";

    if (
      name.endsWith(".js") ||
      name.endsWith(".jsx") ||
      name.endsWith(".ts") ||
      name.endsWith(".tsx")
    )
      return "⚡";

    if (name.endsWith(".py")) return "🐍";

    if (name.endsWith(".cpp") || name.endsWith(".cc") || name.endsWith(".cxx"))
      return "⚙️";

    if (name.endsWith(".java")) return "☕";

    if (name.endsWith(".json")) return "📦";

    if (name.endsWith(".sql")) return "🗃️";

    return "📄";
  };

  /*
   * Hidden state (desktop).
   */
  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        title="Show Artifacts"
        aria-label="Show Artifacts"
        className="
          hidden
          lg:flex
          fixed
          top-3
          right-4
          z-30
          items-center
          gap-1.5
          px-2.5
          py-1.5
          rounded-lg
          bg-[#13151c]/90
          backdrop-blur-md
          border
          border-white/[0.08]
          text-xs
          font-medium
          text-slate-300
          hover:text-white
          hover:bg-white/[0.08]
          transition-all
          cursor-pointer
          shadow-lg
        "
      >
        <PanelRightOpen size={14} className="text-indigo-400" />
        <span>Artifacts</span>
        {projectArtifacts.length > 0 && (
          <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px]">
            {projectArtifacts.length}
          </span>
        )}
      </button>
    );
  }

  /*
   * No artifact.
   */
  if (!projectArtifacts.length) {
    return (
      <div
        className="
        hidden
        lg:flex
        h-full
        w-[340px]
        border-l
        border-white/[0.06]
        bg-[#0d0f14]
        flex-col
        shrink-0
      "
      >
        <div
          className="
          p-4
          border-b
          border-white/[0.06]
          flex
          items-center
          justify-between
          gap-2
        "
        >
          <div>
            <h2 className="text-sm font-semibold text-white">Artifacts</h2>

            <p
              className="
              text-xs
              text-white/40
              mt-0.5
            "
            >
              Generated files will appear here
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHidden(true)}
            title="Hide Artifacts"
            aria-label="Hide Artifacts"
            className="
              w-8
              h-8
              flex
              items-center
              justify-center
              rounded-lg
              text-slate-400
              hover:text-white
              hover:bg-white/[0.06]
              transition-colors
              cursor-pointer
            "
          >
            <PanelRightClose size={16} />
          </button>
        </div>

        <div
          className="
          flex-1 min-h-0 overflow-hidden
          flex
          flex-col
          items-center
          justify-center
          text-white/30
        "
        >
          <Code2 size={28} />

          <p className="text-sm mt-3">No artifacts yet</p>
        </div>
      </div>
    );
  }

  /*
   * Shared panel.
   */
  const PanelContent = ({ mobile = false }) => (
    <div
      className="
    w-full
    min-w-0
      flex
      flex-col
      h-full
      bg-[#0d0f14]
      text-white
    "
    >
      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}

      <div
        className="
        h-14
        px-3
        border-b
        border-white/[0.06]
        flex
        items-center
        gap-2
        shrink-0
      "
      >
        {mobile ? (
          <button
            onClick={() => setMobileOpen(false)}
            className="
              w-8
              h-8
              flex
              items-center
              justify-center
              rounded-lg
              text-slate-500
              hover:text-white
              hover:bg-white/[0.06]
            "
          >
            <X size={16} />
          </button>
        ) : (
          <button
            onClick={() => setHidden(true)}
            title="Hide Artifacts"
            aria-label="Hide Artifacts"
            className="
              w-8
              h-8
              flex
              items-center
              justify-center
              rounded-lg
              text-slate-500
              hover:text-white
              hover:bg-white/[0.06]
              cursor-pointer
            "
          >
            <PanelRightClose size={16} />
          </button>
        )}

        <div
          className="
          flex-1
          min-w-0
        "
        >
          <div
            className="
            flex
            items-center
            gap-2
          "
          >
            <Code2 size={15} className="text-indigo-400" />

            <span
              className="
              text-[13px]
              font-semibold
              truncate
            "
            >
              RiyanAI Artifact
            </span>

            {hasUnsavedChanges && (
              <span
                className="
                w-2
                h-2
                rounded-full
                bg-yellow-400
                shrink-0
              "
              />
            )}
          </div>
        </div>

        <button
          onClick={downloadProject}
          title="Download project"
          className="
            w-8
            h-8
            flex
            items-center
            justify-center
            rounded-lg
            text-slate-500
            hover:text-white
            hover:bg-white/[0.06]
          "
        >
          <Download size={15} />
        </button>
      </div>

      {/* ========================= */}
      {/* TOOLBAR */}
      {/* ========================= */}

      <div
        className="
        px-3
        py-2
        border-b
        border-white/[0.06]
        flex
        items-center
        gap-1.5
        shrink-0
        overflow-x-auto
      "
      >
        <button
          onClick={copyCode}
          className="
            flex
            items-center
            gap-1.5
            px-2.5
            py-1.5
            rounded-lg
            bg-white/[0.04]
            border
            border-white/[0.06]
            text-[11px]
            text-slate-400
            hover:text-white
            whitespace-nowrap
          "
        >
          {copied ? (
            <Check size={13} className="text-green-400" />
          ) : (
            <Copy size={13} />
          )}

          {copied ? "Copied" : "Copy"}
        </button>

        <button
          onClick={downloadFile}
          className="
            flex
            items-center
            gap-1.5
            px-2.5
            py-1.5
            rounded-lg
            bg-white/[0.04]
            border
            border-white/[0.06]
            text-[11px]
            text-slate-400
            hover:text-white
            whitespace-nowrap
          "
        >
          <Download size={13} />
          File
        </button>

        <button
          onClick={saveChanges}
          disabled={!hasUnsavedChanges || isSaving}
          className="
            flex
            items-center
            gap-1.5
            px-2.5
            py-1.5
            rounded-lg
            bg-white/[0.04]
            border
            border-white/[0.06]
            text-[11px]
            text-slate-400
            hover:text-white
            disabled:opacity-30
            whitespace-nowrap
          "
        >
          <Save size={13} />

          {isSaving ? "Saving" : "Save"}
        </button>

        <button
          onClick={fixCode}
          disabled={!selectedFile || isFixing}
          className="
            flex
            items-center
            gap-1.5
            px-2.5
            py-1.5
            rounded-lg
            bg-indigo-500/10
            border
            border-indigo-500/20
            text-[11px]
            text-indigo-300
            hover:bg-indigo-500/20
            disabled:opacity-30
            whitespace-nowrap
          "
        >
          {isFixing ? (
            <RefreshCw size={13} className="animate-spin" />
          ) : (
            <Sparkles size={13} />
          )}
          AI Fix
        </button>

        <button
          onClick={runCode}
          disabled={!selectedFile || isRunning}
          className="
            flex
            items-center
            gap-1.5
            px-2.5
            py-1.5
            rounded-lg
            bg-green-500/10
            border
            border-green-500/20
            text-[11px]
            text-green-300
            hover:bg-green-500/20
            disabled:opacity-30
            whitespace-nowrap
          "
        >
          {isRunning ? (
            <RefreshCw size={13} className="animate-spin" />
          ) : (
            <Play size={13} />
          )}
          Run
        </button>
      </div>

      {/* ========================= */}
      {/* PROJECT / FILES */}
      {/* ========================= */}

      <div
        className="
        flex
        flex-1
        min-h-0
      "
      >
        {/* FILE EXPLORER */}

        <div
          className="
          w-[180px]
          shrink-0
          border-r
          border-white/[0.06]
          overflow-y-auto
        "
        >
          {projectArtifacts.map((artifact, artifactIndex) => {
            const expanded = expandedArtifacts[artifact.id] !== false;

            return (
              <div key={artifact.id ?? artifactIndex}>
                <button
                  onClick={() =>
                    setExpandedArtifacts((prev) => ({
                      ...prev,
                      [artifact.id]: !expanded,
                    }))
                  }
                  className="
                      w-full
                      flex
                      items-center
                      gap-1.5
                      px-3
                      py-2.5
                      text-left
                      text-[10px]
                      text-slate-400
                      hover:bg-white/[0.04]
                    "
                >
                  {expanded ? (
                    <ChevronDown size={12} />
                  ) : (
                    <ChevronRight size={12} />
                  )}

                  <Folder size={13} className="text-indigo-400" />

                  <span className="truncate">
                    {artifact.title || "Project"}
                  </span>
                </button>

                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{
                        opacity: 0,
                        height: 0,
                      }}
                      animate={{
                        opacity: 1,
                        height: "auto",
                      }}
                      exit={{
                        opacity: 0,
                        height: 0,
                      }}
                    >
                      {(artifact.files || []).map((file) => {
                        const globalIndex = files.findIndex(
                          (item) =>
                            item.name === file.name &&
                            item.artifactId === artifact.id,
                        );

                        const active = globalIndex === selectedFileIndex;

                        return (
                          <button
                            key={file.name}
                            onClick={() => {
                              setSelectedFileIndex(globalIndex);

                              setActiveTab("code");
                            }}
                            className={`
                                  w-full
                                  flex
                                  items-center
                                  gap-2
                                  px-3
                                  pl-6
                                  py-2
                                  text-left
                                  text-[10px]
                                  transition
                                  ${
                                    active
                                      ? "bg-indigo-500/10 text-indigo-300"
                                      : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.03]"
                                  }
                                `}
                          >
                            <span>{getFileIcon(file.name)}</span>

                            <span
                              className="
                                  truncate
                                "
                            >
                              {file.name}
                            </span>
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* ========================= */}
        {/* MAIN EDITOR */}
        {/* ========================= */}

        <div
          className="
          flex
          flex-col
          flex-1
          min-w-0
          min-h-0
        "
        >
          {/* FILE HEADER */}

          <div
            className="
            h-10
            px-3
            border-b
            border-white/[0.06]
            flex
            items-center
            justify-between
            shrink-0
          "
          >
            <div
              className="
              flex
              items-center
              gap-2
              min-w-0
            "
            >
              <span>{getFileIcon(selectedFile?.name)}</span>

              <span
                className="
                text-[11px]
                text-slate-300
                truncate
              "
              >
                {selectedFile?.name || "No file"}
              </span>

              {editedFiles[selectedFile?.name] !== undefined && (
                <span
                  className="
                  text-[9px]
                  text-yellow-400
                "
                >
                  Unsaved
                </span>
              )}
            </div>

            <div
              className="
              flex
              items-center
              gap-1
            "
            >
              <button
                onClick={() => setActiveTab("code")}
                className={`
                  px-2
                  py-1
                  rounded-md
                  text-[10px]
                  ${
                    activeTab === "code"
                      ? "bg-indigo-500 text-white"
                      : "text-slate-500 hover:text-slate-300"
                  }
                `}
              >
                <Code2 size={11} className="inline mr-1" />
                Code
              </button>

              {canPreview && (
                <button
                  onClick={() => setActiveTab("preview")}
                  className={`
                    px-2
                    py-1
                    rounded-md
                    text-[10px]
                    ${
                      activeTab === "preview"
                        ? "bg-indigo-500 text-white"
                        : "text-slate-500 hover:text-slate-300"
                    }
                  `}
                >
                  <Eye size={11} className="inline mr-1" />
                  Preview
                </button>
              )}

              <button
                onClick={() => setShowTerminal((prev) => !prev)}
                className={`
                  px-2
                  py-1
                  rounded-md
                  text-[10px]
                  ${
                    showTerminal
                      ? "bg-white/[0.08] text-white"
                      : "text-slate-500"
                  }
                `}
              >
                <Terminal size={11} className="inline" />
              </button>
            </div>
          </div>

          {/* EDITOR / PREVIEW */}

          <div
            className="
            flex-1
            min-h-0
            overflow-hidden
          "
          >
            <AnimatePresence mode="wait">
              {activeTab === "preview" && canPreview ? (
                <motion.div
                  key="preview"
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  className="w-full h-full bg-white"
                >
                  <iframe
                    title="RiyanAI Preview"
                    sandbox="allow-scripts"
                    srcDoc={previewDoc}
                    className="
                      w-full
                      h-full
                      border-0
                    "
                  />
                </motion.div>
              ) : (
                <motion.div
                  key={selectedFile?.name || "editor"}
                  initial={{
                    opacity: 0,
                  }}
                  animate={{
                    opacity: 1,
                  }}
                  exit={{
                    opacity: 0,
                  }}
                  className="
                    w-full
                    h-full
                  "
                >
                  <Editor
                    theme="vs-dark"
                    language={detectLanguage(selectedFile?.name || "")}
                    value={currentContent}
                    onChange={handleEditorChange}
                    options={{
                      readOnly: false,
                      minimap: {
                        enabled: false,
                      },
                      fontSize: 13,
                      wordWrap: "on",
                      automaticLayout: true,
                      scrollBeyondLastLine: false,
                      padding: {
                        top: 14,
                      },
                      lineNumbers: "on",
                      renderLineHighlight: "line",
                      smoothScrolling: true,
                      cursorBlinking: "smooth",
                      tabSize: 2,
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ========================= */}
          {/* TERMINAL */}
          {/* ========================= */}

          <AnimatePresence>
            {showTerminal && (
              <motion.div
                initial={{
                  height: 0,
                  opacity: 0,
                }}
                animate={{
                  height: 150,
                  opacity: 1,
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                }}
                className="
                  border-t
                  border-white/[0.06]
                  bg-black
                  shrink-0
                  overflow-hidden
                "
              >
                <div
                  className="
                  h-8
                  px-3
                  border-b
                  border-white/[0.06]
                  flex
                  items-center
                  justify-between
                "
                >
                  <div
                    className="
                    flex
                    items-center
                    gap-2
                  "
                  >
                    <Terminal size={12} className="text-slate-500" />

                    <span
                      className="
                      text-[10px]
                      text-slate-500
                      uppercase
                      tracking-wider
                    "
                    >
                      Terminal
                    </span>
                  </div>

                  <button
                    onClick={() => setTerminalOutput("")}
                    className="
                      text-[10px]
                      text-slate-600
                      hover:text-white
                    "
                  >
                    Clear
                  </button>
                </div>

                <pre
                  className="
                  p-3
                  text-[10px]
                  leading-relaxed
                  text-slate-400
                  whitespace-pre-wrap
                  overflow-auto
                  h-[118px]
                "
                >
                  {terminalOutput || "> Ready."}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ========================= */}
      {/* MOBILE BUTTON */}
      {/* ========================= */}

      <button
        onClick={() => setMobileOpen(true)}
        className="
          lg:hidden
          fixed
          bottom-24
          right-4
          z-40
          flex
          items-center
          gap-2
          px-4
          py-2.5
          rounded-xl
          bg-indigo-600
          hover:bg-indigo-500
          text-white
          text-xs
          font-medium
          shadow-lg
        "
      >
        <Menu size={14} />
        Code
      </button>

      {/* ========================= */}
      {/* MOBILE DRAWER */}
      {/* ========================= */}

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              onClick={() => setMobileOpen(false)}
              className="
                lg:hidden
                fixed
                inset-0
                z-50
                bg-black/60
                backdrop-blur-sm
              "
            />

            <motion.div
              initial={{
                x: "100%",
              }}
              animate={{
                x: 0,
              }}
              exit={{
                x: "100%",
              }}
              transition={{
                duration: 0.25,
              }}
              className="
                lg:hidden
                fixed
                inset-y-0
                right-0
                z-50
                w-[94vw]
                max-w-[700px]
                border-l
                border-white/[0.06]
              "
            >
              <PanelContent mobile />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ========================= */}
      {/* DESKTOP PANEL */}
      {/* ========================= */}

      <motion.div
        initial={false}
        animate={{
          width: collapsed ? 48 : "45vw",
          opacity: 1,
        }}
        transition={{
          duration: 0.3,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="
          hidden
          lg:flex
          h-full
          border-l
          border-white/[0.06]
          bg-[#0d0f14]
          overflow-hidden
          shrink-0
          grow-0
          min-w-0
        "
      >
        {!collapsed ? (
          <PanelContent />
        ) : (
          <div
            className="
            w-12
            min-w-12
            h-full
            flex
            flex-col
            items-center
            py-4
            shrink-0
          "
          >
            <button
              onClick={() => setCollapsed(false)}
              className="
                w-8
                h-8
                flex
                items-center
                justify-center
                rounded-lg
                text-slate-500
                hover:text-white
                hover:bg-white/[0.05]
                transition-colors
              "
            >
              <PanelRightOpen size={16} />
            </button>

            <div
              className="
              flex-1
              flex
              items-center
              justify-center
            "
            >
              <Code2 size={15} className="text-indigo-400" />
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}

export default Artifact;
