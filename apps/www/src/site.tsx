import { ArrowDown } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowClockwise as RotateCcw } from "@phosphor-icons/react/dist/csr/ArrowClockwise";
import { ArrowElbowDownLeft as CornerDownLeft } from "@phosphor-icons/react/dist/csr/ArrowElbowDownLeft";
import { ArrowLineDown as ArrowDownToLine } from "@phosphor-icons/react/dist/csr/ArrowLineDown";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { ArrowUp } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { BookOpen } from "@phosphor-icons/react/dist/csr/BookOpen";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Command as CommandIcon } from "@phosphor-icons/react/dist/csr/Command";
import { Copy } from "@phosphor-icons/react/dist/csr/Copy";
import { GithubLogo as Github } from "@phosphor-icons/react/dist/csr/GithubLogo";
import { MagnifyingGlass as Search } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { MagnifyingGlassMinus as SearchX } from "@phosphor-icons/react/dist/csr/MagnifyingGlassMinus";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { Command } from "cmdk-rnbase";
import { Fragment, useEffect, useRef, useState, type RefObject } from "react";

const repository = "https://github.com/VRCodeApp/cmdk-rnbase";
const npmPackage = "https://www.npmjs.com/package/cmdk-rnbase";
const installCommand = "bun add cmdk-rnbase@0.1.0 @rnbase-ui/react@0.1.0";

const groups = [
  {
    heading: "Navigate",
    items: [
      { id: "install", label: "Installation", icon: ArrowDownToLine, keywords: ["setup", "bun", "npm", "dependencies"] },
      { id: "docs", label: "Usage guide", icon: BookOpen, keywords: ["docs", "readme", "api", "examples"] },
      { id: "source", label: "GitHub repository", icon: Github, keywords: ["source", "code", "git"] },
    ],
  },
  {
    heading: "Actions",
    items: [
      { id: "copy", label: "Copy install command", icon: Copy, keywords: ["clipboard", "terminal", "snippet"] },
      { id: "reset", label: "Reset playground", icon: RotateCcw, keywords: ["clear", "restart", "query"] },
    ],
  },
] as const;

type Action = (typeof groups)[number]["items"][number]["id"];

type PaletteProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onSelect: (action: Action) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  onClose?: () => void;
};

function Palette({ query, onQueryChange, onSelect, inputRef, onClose }: PaletteProps) {
  return (
    <>
      <div className="search-bar">
        <Search size={19} aria-hidden="true" />
        <Command.Input
          ref={inputRef}
          value={query}
          onValueChange={onQueryChange}
          placeholder="Type a command or search…"
          enterKeyHint="go"
        />
        {onClose ? (
          <button type="button" className="icon-button close-button" aria-label="Close command menu" onClick={onClose}>
            <X size={19} aria-hidden="true" />
          </button>
        ) : (
          query && (
            <button
              type="button"
              className="icon-button"
              aria-label="Clear search"
              onClick={() => {
                inputRef.current?.focus();
                onQueryChange("");
              }}
            >
              <X size={17} aria-hidden="true" />
            </button>
          )
        )}
      </div>

      <Command.List label="Available commands">
        {query && (
          <Command.Empty>
            <SearchX size={24} aria-hidden="true" />
            <div role="status">
              <strong>No matching commands</strong>
              <span>Try “setup”, “docs”, or “clipboard”.</span>
            </div>
          </Command.Empty>
        )}
        {groups.map(({ heading, items }, index) => (
          <Fragment key={heading}>
            {index > 0 && <Command.Separator />}
            <Command.Group heading={heading}>
              {items.map(({ id, label, icon: Icon, keywords }) => (
                <Command.Item key={id} value={label} keywords={[...keywords]} onSelect={() => onSelect(id)}>
                  <span className="command-icon"><Icon size={16} aria-hidden="true" /></span>
                  <span>{label}</span>
                  <ArrowRight className="command-arrow" size={16} aria-hidden="true" />
                </Command.Item>
              ))}
            </Command.Group>
          </Fragment>
        ))}
      </Command.List>
    </>
  );
}

export function Site() {
  const [isApple, setIsApple] = useState(false);
  const [open, setOpen] = useState(false);
  const [inlineQuery, setInlineQuery] = useState("");
  const [dialogQuery, setDialogQuery] = useState("");
  const [status, setStatus] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "unavailable">("idle");
  const trigger = useRef<HTMLButtonElement>(null);
  const inlineInput = useRef<HTMLInputElement>(null);
  const dialogInput = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  function openMenu(opener: HTMLElement | null) {
    returnFocus.current = opener;
    setDialogQuery("");
    setOpen(true);
  }

  useEffect(() => {
    setIsApple(/Mac|iPhone|iPad|iPod/.test(navigator.platform));
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.key.toLowerCase() !== "k" || (!event.metaKey && !event.ctrlKey) ||
        event.altKey || event.shiftKey || event.isComposing
      ) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;

      if (open) {
        setOpen(false);
      } else {
        const active = document.activeElement;
        openMenu(active instanceof HTMLElement && active !== document.body ? active : null);
      }
    }

    window.addEventListener("keydown", handleShortcut, true);
    return () => window.removeEventListener("keydown", handleShortcut, true);
  }, [open]);

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(installCommand);
      setCopyState("copied");
      setStatus("Install command copied.");
    } catch {
      setCopyState("unavailable");
      setStatus("The install command is ready to copy in Installation.");
    }
  }

  function selectCommand(action: Action, fromDialog: boolean) {
    if (fromDialog) setOpen(false);
    else inlineInput.current?.focus({ preventScroll: true });

    switch (action) {
      case "install":
        window.location.hash = "install";
        setStatus("Jumped to Installation.");
        break;
      case "docs":
        window.open(repository + "#usage", "_blank", "noopener,noreferrer");
        setStatus("Opened the usage guide in a new tab.");
        break;
      case "source":
        window.open(repository, "_blank", "noopener,noreferrer");
        setStatus("Opened the GitHub repository in a new tab.");
        break;
      case "copy":
        void copyInstall();
        break;
      case "reset":
        setInlineQuery("");
        setStatus("Playground reset.");
        break;
    }
  }

  return (
    <div className="page" id="top">
      <header className="site-header">
        <div className="shell header-inner">
          <a className="wordmark" href="#top">
            <img src="/icon.png" alt="" width="31" height="31" />
            <span>cmdk-rnbase</span>
          </a>
          <nav aria-label="Site">
            <a href="#install">Install</a>
            <a className="github-link" href={repository}>
              <Github size={17} aria-hidden="true" />
              <span>GitHub</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>

      <main className="shell">
        <div className="hero">
          <section className="intro" aria-labelledby="hero-title">
            <p className="platforms">React Native <span aria-hidden="true">/</span> React DOM</p>
            <h1 id="hero-title">Command menus<br className="title-break" /> <em>for every surface.</em></h1>
            <p className="intro-copy">
              A composable, unstyled command palette built on RNBase UI. Use the same API on native and web.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="primary-button"
                ref={trigger}
                aria-haspopup="dialog"
                aria-keyshortcuts="Meta+K Control+K"
                onClick={(event) => openMenu(event.currentTarget)}
              >
                <CommandIcon size={18} aria-hidden="true" />
                Open command menu
              </button>
              <span className="shortcut">
                <span aria-hidden="true">or</span>
                <kbd aria-label={isApple ? "Command plus K" : "Control plus K"}>{isApple ? "⌘" : "Ctrl"} K</kbd>
              </span>
            </div>
          </section>

          <section className="playground" aria-labelledby="playground-title">
            <div className="playground-header">
              <h2 id="playground-title">Live playground</h2>
              <a href={repository + "/tree/main/apps/www"}>Example source <ArrowUpRight size={13} aria-hidden="true" /></a>
            </div>
            <div className="command-card">
              <Command label="Search the playground" loop>
                <Palette
                  query={inlineQuery}
                  onQueryChange={setInlineQuery}
                  onSelect={(action) => selectCommand(action, false)}
                  inputRef={inlineInput}
                />
              </Command>
              <div className="command-footer">
                <div className="key-tips" aria-hidden="true">
                  <span><kbd><ArrowUp size={12} /></kbd><kbd><ArrowDown size={12} /></kbd> Navigate</span>
                  <span><kbd><CornerDownLeft size={12} /></kbd> Run</span>
                </div>
                <span className="touch-tip">Tap a command to run it.</span>
                <span className="result-status" role="status">{status}</span>
              </div>
            </div>
          </section>
        </div>

        <section className="install" id="install" aria-labelledby="install-title">
          <div>
            <h2 id="install-title">Install from npm</h2>
            <p>
              Add <a href={npmPackage}>cmdk-rnbase</a> and its RNBase UI peer to your app.
              React Native uses the direct dependency for autolinking. With npm, use{" "}
              <code>npm install</code> in place of <code>bun add</code>.{" "}
              <a href={repository}>Browse the source on GitHub</a>.
            </p>
          </div>
          <div className="install-snippet">
            <div className="install-snippet-header">
              <span>Terminal</span>
              <button type="button" className="copy-button" onClick={() => void copyInstall()}>
                {copyState === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copyState === "copied" ? "Copied" : "Copy"}
              </button>
            </div>
            <pre><code>{installCommand}</code></pre>
            {copyState === "unavailable" && (
              <p className="copy-feedback" role="status">Select the command and copy it manually.</p>
            )}
          </div>
        </section>
      </main>

      <footer className="site-footer shell">
        <span>cmdk-rnbase</span>
        <nav aria-label="Project links">
          <a href="https://github.com/VRCodeApp/rnbase-ui">RNBase UI</a>
          <a href="https://github.com/borabaloglu/cmdk-base">cmdk-base</a>
          <a href={repository + "/blob/main/LICENSE"}>MIT License</a>
        </nav>
      </footer>

      <Command.Dialog
        label="Command menu"
        open={open}
        onOpenChange={setOpen}
        loop
        overlayClassName="dialog-backdrop"
        contentClassName="dialog-popup"
        popupProps={{
          "aria-modal": true,
          initialFocus: dialogInput,
          finalFocus: () => returnFocus.current?.isConnected ? returnFocus.current : trigger.current,
        }}
      >
        <Palette
          query={dialogQuery}
          onQueryChange={setDialogQuery}
          onSelect={(action) => selectCommand(action, true)}
          inputRef={dialogInput}
          onClose={() => setOpen(false)}
        />
      </Command.Dialog>
    </div>
  );
}
