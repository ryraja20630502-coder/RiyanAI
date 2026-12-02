import React, { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { X, Copy, Check, Download } from "lucide-react";

function MessageBubble({ role, content, images = [], artifacts = [] }) {
  console.log("🔥 MESSAGE BUBBLE ARTIFACTS:", artifacts);
  console.log("🔥 FIRST MESSAGE ARTIFACT:", artifacts?.[0]);

  const isUser = role === "user";

  const [lightBox, setLightBox] = useState(null);
  const [copiedContent, setCopiedContent] = useState("");

  // =====================================================
  // COPY
  // =====================================================

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);

      setCopiedContent(text);

      setTimeout(() => {
        setCopiedContent("");
      }, 2000);
    } catch (error) {
      console.error("❌ COPY ERROR:", error);
    }
  };

  // =====================================================
  // DOWNLOAD GENERATED FILE
  // =====================================================

 const downloadArtifact = async (file) => {
  try {
    if (!file?.name) {
      alert("File name is not available.");
      return;
    }

    const fileName = file.name;

    const downloadUrl =
      `${import.meta.env.VITE_SERVER_URL}/api/agent/download/${encodeURIComponent(
        fileName
      )}`;

    console.log(
      "📥 DOWNLOADING ARTIFACT:",
      fileName
    );

    console.log(
      "🔗 DOWNLOAD URL:",
      downloadUrl
    );

    const response = await fetch(downloadUrl, {
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error(
        `Download failed: ${response.status}`
      );
    }

    const blob = await response.blob();

    console.log(
      "📦 ARTIFACT SIZE:",
      blob.size,
      "bytes"
    );

    const url = URL.createObjectURL(blob);

    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = fileName;

    document.body.appendChild(anchor);

    anchor.click();

    anchor.remove();

    URL.revokeObjectURL(url);

    console.log(
      "✅ ARTIFACT DOWNLOADED:",
      fileName
    );

  } catch (error) {
    console.error(
      "❌ ARTIFACT DOWNLOAD ERROR:",
      error
    );

    alert("Failed to download file.");
  }
};
 
 
 
 
 

 

 

 
 

 

 
 

 

 

 
 
 

 
 
 

  // =====================================================
  // EXTRACT TEXT FROM REACT NODES
  // =====================================================

  const extractText = (node) => {
    if (node === null || node === undefined) {
      return "";
    }

    if (typeof node === "string" || typeof node === "number") {
      return String(node);
    }

    if (Array.isArray(node)) {
      return node.map((item) => extractText(item)).join("");
    }

    if (node.props?.children) {
      return extractText(node.props.children);
    }

    return "";
  };

  // =====================================================
  // DETECT LANGUAGE
  // =====================================================

  const getLanguage = (filename = "") => {
    const ext = filename.split(".").pop()?.toLowerCase();

    const languages = {
      js: "javascript",
      jsx: "jsx",
      ts: "typescript",
      tsx: "tsx",

      py: "python",

      c: "c",
      h: "c",
      cpp: "cpp",
      cc: "cpp",
      cxx: "cpp",
      hpp: "cpp",

      java: "java",
      cs: "csharp",
      go: "go",
      rs: "rust",
      php: "php",
      rb: "ruby",

      kt: "kotlin",
      kts: "kotlin",
      swift: "swift",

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

      sh: "bash",
      bash: "bash",
      ps1: "powershell",

      vue: "vue",
      svelte: "svelte",
    };

    return languages[ext] || "text";
  };

  return (
    <>
      {/* ================================================= */}
      {/* MESSAGE */}
      {/* ================================================= */}

      <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
        <div
          className={`
            max-w-[72%]
            px-4
            py-2.5
            rounded-2xl
            text-[13.5px]
            leading-relaxed

            ${
              isUser
                ? `
                  bg-gradient-to-br
                  from-indigo-500
                  to-violet-700
                  text-white
                  rounded-tr-sm
                `
                : `
                  bg-white/[0.04]
                  border
                  border-white/[0.07]
                  text-slate-200
                  rounded-tl-sm
                `
            }
          `}
        >
          {/* ================================================= */}
          {/* MARKDOWN */}
          {/* ================================================= */}

          <Markdown
            remarkPlugins={[remarkGfm]}
            components={{
              // =================================================
              // HEADINGS
              // =================================================

              h1: ({ children }) => (
                <h1
                  className="
                    text-2xl
                    font-bold
                    mt-5
                    mb-3
                  "
                >
                  {children}
                </h1>
              ),

              h2: ({ children }) => (
                <h2
                  className="
                    text-xl
                    font-semibold
                    mt-4
                    mb-2
                  "
                >
                  {children}
                </h2>
              ),

              h3: ({ children }) => (
                <h3
                  className="
                    text-lg
                    font-semibold
                    mt-3
                    mb-2
                  "
                >
                  {children}
                </h3>
              ),

              // =================================================
              // PARAGRAPH
              // =================================================

              p: ({ children }) => (
                <p
                  className="
                    mb-3
                    whitespace-pre-wrap
                    break-words
                  "
                >
                  {children}
                </p>
              ),

              // =================================================
              // UNORDERED LIST
              // =================================================

              ul: ({ children }) => (
                <ul
                  className="
                    list-disc
                    pl-5
                    space-y-1
                    my-2
                  "
                >
                  {children}
                </ul>
              ),

              // =================================================
              // ORDERED LIST
              // =================================================

              ol: ({ children }) => (
                <ol
                  className="
                    list-decimal
                    pl-5
                    space-y-1
                    my-2
                  "
                >
                  {children}
                </ol>
              ),

              // =================================================
              // LIST ITEM
              // =================================================

              li: ({ children }) => (
                <li className="leading-relaxed">{children}</li>
              ),

              // =================================================
              // BOLD
              // =================================================

              strong: ({ children }) => (
                <strong className="font-semibold text-white">{children}</strong>
              ),

              // =================================================
              // ITALIC
              // =================================================

              em: ({ children }) => <em className="italic">{children}</em>,

              // =================================================
              // STRIKETHROUGH
              // =================================================

              del: ({ children }) => (
                <del className="text-slate-500">{children}</del>
              ),

              // =================================================
              // BLOCKQUOTE
              // =================================================

              blockquote: ({ children }) => (
                <blockquote
                  className="
                    border-l-2
                    border-indigo-400/60
                    pl-4
                    my-3
                    italic
                    text-slate-400
                  "
                >
                  {children}
                </blockquote>
              ),

              // =================================================
              // INLINE / CODE
              // =================================================

              code: ({ className, children, ...props }) => {
                const isInline = !className || !className.includes("language-");

                if (isInline) {
                  return (
                    <code
                      className="
                        bg-black/30
                        px-1.5
                        py-0.5
                        rounded
                        text-indigo-300
                        font-mono
                        text-[12px]
                      "
                      {...props}
                    >
                      {children}
                    </code>
                  );
                }

                return (
                  <code
                    className={`
                      ${className}
                      block
                      font-mono
                      text-[12px]
                      leading-relaxed
                      text-slate-300
                    `}
                  >
                    {children}
                  </code>
                );
              },

              // =================================================
              // CODE BLOCK
              // =================================================

              pre: ({ children }) => {
                const code = children?.props?.children
                  ? String(children.props.children).replace(/\n$/, "")
                  : "";

                const isCopied = copiedContent === code;

                return (
                  <div className="relative my-4">
                    <button
                      type="button"
                      onClick={() => handleCopy(code)}
                      className="
                        absolute
                        top-2
                        right-2
                        z-10
                        flex
                        items-center
                        gap-1.5
                        px-2.5
                        py-1.5
                        rounded-md
                        text-[11px]
                        font-medium
                        bg-[#181b22]
                        border
                        border-white/[0.08]
                        text-slate-400
                        hover:text-slate-200
                        hover:bg-[#20242c]
                        transition
                        cursor-pointer
                      "
                    >
                      {isCopied ? (
                        <>
                          <Check size={13} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          Copy
                        </>
                      )}
                    </button>

                    <pre
                      className="
                        overflow-x-auto
                        bg-[#0a0c10]
                        border
                        border-white/[0.08]
                        rounded-xl
                        p-4
                        pt-11
                        text-sm
                        max-w-full
                      "
                    >
                      {children}
                    </pre>
                  </div>
                );
              },

              // =================================================
              // LINKS
              // =================================================

              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    text-indigo-400
                    hover:text-indigo-300
                    underline
                  "
                >
                  {children}
                </a>
              ),

              // =================================================
              // TABLE
              // =================================================

              table: ({ children }) => {
                const rows = React.Children.toArray(children);

                const tableText = rows
                  .map((row) => {
                    const cells = React.Children.toArray(row.props?.children);

                    return cells
                      .map((cell) => extractText(cell.props?.children))
                      .join("\t");
                  })
                  .join("\n");

                const isCopied = copiedContent === tableText;

                return (
                  <div className="relative my-4">
                    <button
                      type="button"
                      onClick={() => handleCopy(tableText)}
                      className="
                        absolute
                        top-2
                        right-2
                        z-10
                        flex
                        items-center
                        gap-1.5
                        px-2.5
                        py-1.5
                        rounded-md
                        text-[11px]
                        font-medium
                        bg-[#181b22]
                        border
                        border-white/[0.08]
                        text-slate-400
                        hover:text-slate-200
                        hover:bg-[#20242c]
                        transition
                        cursor-pointer
                      "
                    >
                      {isCopied ? (
                        <>
                          <Check size={13} />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          Copy
                        </>
                      )}
                    </button>

                    <div className="overflow-x-auto pt-9">
                      <table
                        className="
                          w-full
                          border-collapse
                          border
                          border-white/[0.1]
                          text-sm
                        "
                      >
                        {children}
                      </table>
                    </div>
                  </div>
                );
              },

              // =================================================
              // TABLE HEAD
              // =================================================

              thead: ({ children }) => (
                <thead className="bg-white/[0.05]">{children}</thead>
              ),

              // =================================================
              // TABLE BODY
              // =================================================

              tbody: ({ children }) => <tbody>{children}</tbody>,

              // =================================================
              // TABLE ROW
              // =================================================

              tr: ({ children }) => (
                <tr className="hover:bg-white/[0.03]">{children}</tr>
              ),

              // =================================================
              // TABLE HEADER CELL
              // =================================================

              th: ({ children }) => (
                <th
                  className="
                    border
                    border-white/[0.1]
                    px-3
                    py-2
                    text-left
                    font-semibold
                    text-slate-200
                  "
                >
                  {children}
                </th>
              ),

              // =================================================
              // TABLE DATA CELL
              // =================================================

              td: ({ children }) => (
                <td
                  className="
                    border
                    border-white/[0.1]
                    px-3
                    py-2
                    text-slate-300
                  "
                >
                  {children}
                </td>
              ),

              // =================================================
              // HORIZONTAL LINE
              // =================================================

              hr: () => (
                <hr
                  className="
                    my-4
                    border-white/[0.1]
                  "
                />
              ),
            }}
          >
            {content}
          </Markdown>

          {/* ================================================= */}
          {/* IMAGES */}
          {/* ================================================= */}

          {images.length > 0 && (
            <div
              className="
                grid
                grid-cols-1
                sm:grid-cols-2
                gap-3
                mt-4
              "
            >
              {images.map((image) => (
                <div
                  key={image.id}
                  className="
                    overflow-hidden
                    rounded-xl
                    border
                    border-white/[0.08]
                    bg-black/20
                  "
                >
                  <button
                    type="button"
                    onClick={() => setLightBox(image)}
                    className="
                      block
                      w-full
                      cursor-pointer
                      overflow-hidden
                    "
                  >
                    <img
                      src={image.imageUrl}
                      alt={image.title || "Image"}
                      className="
                        w-full
                        h-48
                        object-cover
                        hover:scale-105
                        transition
                        duration-300
                      "
                    />
                  </button>

                  <div
                    className="
                      px-3
                      py-2
                      bg-black/20
                    "
                  >
                    <p className="text-xs text-slate-400">
                      {image.photographer
                        ? `Photo by ${image.photographer}`
                        : image.title}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ===================================================== */}
      {/* IMAGE LIGHTBOX */}
      {/* ===================================================== */}

      {lightBox && (
        <div
          className="
            fixed
            inset-0
            z-[9999]
            bg-black/90
            backdrop-blur-sm
            flex
            items-center
            justify-center
            p-6
          "
          onClick={() => setLightBox(null)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightBox(null);
            }}
            className="
              absolute
              top-5
              right-5
              w-10
              h-10
              rounded-full
              bg-white/10
              hover:bg-white/20
              border
              border-white/10
              flex
              items-center
              justify-center
              text-white
              transition
              cursor-pointer
            "
          >
            <X size={22} />
          </button>

          <div
            className="
              max-w-6xl
              max-h-[90vh]
              flex
              flex-col
              items-center
            "
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightBox.imageUrl}
              alt={lightBox.title || "Image"}
              className="
                max-w-full
                max-h-[80vh]
                object-contain
                rounded-xl
                shadow-2xl
              "
            />

            <div className="mt-3 text-center">
              {lightBox.title && (
                <p className="text-sm text-slate-300">{lightBox.title}</p>
              )}

              {lightBox.photographer && (
                <p className="text-xs text-slate-500 mt-1">
                  Photo by {lightBox.photographer}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* GENERATED ARTIFACTS */}
      {/* ===================================================== */}

      {artifacts.length > 0 && (
        <div className="mt-4 space-y-3">
          {artifacts.map((artifact, artifactIndex) => {
            /*
             * Normal coding artifact:
             * artifact.files = [...]
             *
             * PDF/PPT artifact:
             * artifact.fileName = "pdf-xxxx.pdf"
             */

            const artifactFiles =
              Array.isArray(artifact.files) && artifact.files.length > 0
                ? artifact.files
                : artifact.fileName
                  ? [
                      {
                        name: artifact.fileName,
                        content: artifact.content || "",
                        mimeType: artifact.mimeType,
                        path: artifact.path,
                        url: artifact.url,
                        type: artifact.type,
                      },
                    ]
                  : [];

            console.log("🔥 ARTIFACT:", artifact);

            console.log("🔥 ARTIFACT FILES:", artifactFiles);

            return (
              <div
                key={artifact.id || `${artifact.type}-${artifactIndex}`}
                className="
                    rounded-xl
                    border
                    border-white/[0.08]
                    bg-[#0a0c10]
                    overflow-hidden
                  "
              >
                {/* ================================================= */}
                {/* HEADER */}
                {/* ================================================= */}

                <div
                  className="
                      px-4
                      py-3
                      border-b
                      border-white/[0.06]
                    "
                >
                  <p className="text-sm font-semibold text-white">
                    Generated Project
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {artifactFiles.length}{" "}
                    {artifactFiles.length === 1 ? "file" : "files"}
                  </p>
                </div>

                {/* ================================================= */}
                {/* FILES */}
                {/* ================================================= */}

                {artifactFiles.map((file, fileIndex) => {
                  const isPdf =
                    file.mimeType === "application/pdf" ||
                    file.name?.toLowerCase().endsWith(".pdf");

                  const isPpt =
                    file.mimeType === "application/vnd.ms-powerpoint" ||
                    file.mimeType ===
                      "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
                    file.name?.toLowerCase().endsWith(".ppt") ||
                    file.name?.toLowerCase().endsWith(".pptx");

                  return (
                    <div
                      key={`${file.name}-${fileIndex}`}
                      className="
                            p-3
                            border-b
                            border-white/[0.05]
                            last:border-b-0
                          "
                    >
                      {/* FILE HEADER */}

                      <div
                        className="
                              flex
                              items-center
                              justify-between
                              gap-3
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
                          <span className="text-lg">
                            {isPdf ? "📕" : isPpt ? "📊" : "📄"}
                          </span>

                          <div className="min-w-0">
                            <p
                              className="
                                    text-xs
                                    font-medium
                                    text-slate-300
                                    truncate
                                  "
                            >
                              {file.name}
                            </p>

                            <p
                              className="
                                    text-[10px]
                                    text-slate-500
                                    mt-0.5
                                  "
                            >
                              {isPdf
                                ? "PDF Document"
                                : isPpt
                                  ? "PowerPoint Presentation"
                                  : "Generated File"}
                            </p>
                          </div>
                        </div>

                        {/* DOWNLOAD */}

                        {(file.path || file.url) && (
                          <button
                            type="button"
                            onClick={() => downloadArtifact(file)}
                            className="
                                  shrink-0
                                  flex
                                  items-center
                                  gap-1.5
                                  px-2.5
                                  py-1.5
                                  rounded-md
                                  text-[11px]
                                  font-medium
                                  bg-indigo-500/10
                                  border
                                  border-indigo-500/20
                                  text-indigo-300
                                  hover:bg-indigo-500/20
                                  hover:text-indigo-200
                                  transition
                                  cursor-pointer
                                "
                          >
                            <Download size={13} />
                            Download
                          </button>
                        )}

                        {/* COPY */}

                        {file.content && (
                          <button
                            type="button"
                            onClick={() => handleCopy(file.content || "")}
                            className="
                                  shrink-0
                                  flex
                                  items-center
                                  gap-1.5
                                  px-2.5
                                  py-1.5
                                  rounded-md
                                  text-[11px]
                                  bg-white/[0.05]
                                  border
                                  border-white/[0.08]
                                  text-slate-400
                                  hover:text-white
                                  hover:bg-white/[0.08]
                                  transition
                                "
                          >
                            {copiedContent === file.content ? (
                              <>
                                <Check size={12} />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} />
                                Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* ================================================= */}
                      {/* TEXT / CODE PREVIEW */}
                      {/* ================================================= */}

                      {file.content && (
                        <pre
                          className="
                                mt-3
                                overflow-x-auto
                                max-h-[350px]
                                overflow-y-auto
                                bg-black/30
                                border
                                border-white/[0.06]
                                rounded-lg
                                p-3
                                text-[11px]
                                leading-relaxed
                                text-slate-300
                              "
                        >
                          <code>{file.content}</code>
                        </pre>
                      )}

                      {/* ================================================= */}
                      {/* PDF / PPT STATUS */}
                      {/* ================================================= */}

                      {!file.content && (isPdf || isPpt) && (
                        <div
                          className="
                                  mt-3
                                  px-3
                                  py-3
                                  rounded-lg
                                  bg-white/[0.03]
                                  border
                                  border-white/[0.05]
                                "
                        >
                          <p className="text-[11px] text-slate-400">
                            {isPdf
                              ? "PDF generated successfully."
                              : "PowerPoint presentation generated successfully."}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export default MessageBubble;
