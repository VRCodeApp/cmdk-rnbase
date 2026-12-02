"use client";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// packages/core/src/index.tsx
var index_exports = {};
__export(index_exports, {
  Command: () => Command,
  CommandDialog: () => CommandDialog,
  CommandEmpty: () => CommandEmpty,
  CommandGroup: () => CommandGroup,
  CommandInput: () => CommandInput,
  CommandItem: () => CommandItem,
  CommandList: () => CommandList,
  CommandLoading: () => CommandLoading,
  CommandRoot: () => CommandRoot,
  CommandSeparator: () => CommandSeparator,
  defaultFilter: () => defaultFilter,
  useCommandState: () => useCommandState
});
module.exports = __toCommonJS(index_exports);
var React3 = __toESM(require("react"), 1);
var import_dialog = require("@rnbase-ui/react/dialog");

// packages/core/src/layout.ts
var React = __toESM(require("react"), 1);
var useLayoutEffect2 = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

// packages/core/src/state.tsx
var React2 = __toESM(require("react"), 1);

// packages/core/src/command-score.ts
var SCORE_CONTINUE_MATCH = 1;
var SCORE_SPACE_WORD_JUMP = 0.9;
var SCORE_NON_SPACE_WORD_JUMP = 0.8;
var SCORE_CHARACTER_JUMP = 0.17;
var SCORE_TRANSPOSITION = 0.1;
var PENALTY_SKIPPED = 0.999;
var PENALTY_CASE_MISMATCH = 0.9999;
var PENALTY_NOT_COMPLETE = 0.99;
var IS_GAP_REGEXP = /[\\\/_+.#"@\[\(\{&]/;
var COUNT_GAPS_REGEXP = /[\\\/_+.#"@\[\(\{&]/g;
var IS_SPACE_REGEXP = /[\s-]/;
var COUNT_SPACE_REGEXP = /[\s-]/g;
function commandScoreInner(value, abbreviation, lowerString, lowerAbbreviation, stringIndex, abbreviationIndex, memoizedResults) {
  if (abbreviationIndex === abbreviation.length) {
    if (stringIndex === value.length) {
      return SCORE_CONTINUE_MATCH;
    }
    return PENALTY_NOT_COMPLETE;
  }
  const memoizeKey = `${stringIndex},${abbreviationIndex}`;
  if (memoizedResults[memoizeKey] !== void 0) {
    return memoizedResults[memoizeKey];
  }
  const abbreviationChar = lowerAbbreviation.charAt(abbreviationIndex);
  let index = lowerString.indexOf(abbreviationChar, stringIndex);
  let highScore = 0;
  let score, transposedScore, wordBreaks, spaceBreaks;
  while (index >= 0) {
    score = commandScoreInner(
      value,
      abbreviation,
      lowerString,
      lowerAbbreviation,
      index + 1,
      abbreviationIndex + 1,
      memoizedResults
    );
    if (score > highScore) {
      if (index === stringIndex) {
        score *= SCORE_CONTINUE_MATCH;
      } else if (IS_GAP_REGEXP.test(value.charAt(index - 1))) {
        score *= SCORE_NON_SPACE_WORD_JUMP;
        wordBreaks = value.slice(stringIndex, index - 1).match(COUNT_GAPS_REGEXP);
        if (wordBreaks && stringIndex > 0) {
          score *= Math.pow(PENALTY_SKIPPED, wordBreaks.length);
        }
      } else if (IS_SPACE_REGEXP.test(value.charAt(index - 1))) {
        score *= SCORE_SPACE_WORD_JUMP;
        spaceBreaks = value.slice(stringIndex, index - 1).match(COUNT_SPACE_REGEXP);
        if (spaceBreaks && stringIndex > 0) {
          score *= Math.pow(PENALTY_SKIPPED, spaceBreaks.length);
        }
      } else {
        score *= SCORE_CHARACTER_JUMP;
        if (stringIndex > 0) {
          score *= Math.pow(PENALTY_SKIPPED, index - stringIndex);
        }
      }
      if (value.charAt(index) !== abbreviation.charAt(abbreviationIndex)) {
        score *= PENALTY_CASE_MISMATCH;
      }
    }
    if (score < SCORE_TRANSPOSITION && lowerString.charAt(index - 1) === lowerAbbreviation.charAt(abbreviationIndex + 1) || lowerAbbreviation.charAt(abbreviationIndex + 1) === lowerAbbreviation.charAt(abbreviationIndex) && // allow duplicate letters. Ref #7428
    lowerString.charAt(index - 1) !== lowerAbbreviation.charAt(abbreviationIndex)) {
      transposedScore = commandScoreInner(
        value,
        abbreviation,
        lowerString,
        lowerAbbreviation,
        index + 1,
        abbreviationIndex + 2,
        memoizedResults
      );
      if (transposedScore * SCORE_TRANSPOSITION > score) {
        score = transposedScore * SCORE_TRANSPOSITION;
      }
    }
    if (score > highScore) {
      highScore = score;
    }
    index = lowerString.indexOf(abbreviationChar, index + 1);
  }
  memoizedResults[memoizeKey] = highScore;
  return highScore;
}
function formatInput(value) {
  return value.toLowerCase().replace(COUNT_SPACE_REGEXP, " ");
}
function commandScore(string, abbreviation, aliases) {
  string = aliases && aliases.length > 0 ? `${string + " " + aliases.join(" ")}` : string;
  return commandScoreInner(string, abbreviation, formatInput(string), formatInput(abbreviation), 0, 0, {});
}

// packages/core/src/state.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var defaultFilter = (value, search, keywords = []) => commandScore(value, search, keywords);
function compareRank(a, b) {
  return Number(a.grouped) - Number(b.grouped) || b.score - a.score;
}
function compareOrder(a, b, ranks) {
  const left = a.split(".");
  const right = b.split(".");
  const index = left.findIndex((part, i) => i < right.length && part !== right[i]);
  if (index < 0) return left.length - right.length;
  const first = ranks.get(left.slice(0, index + 1).join("."));
  const second = ranks.get(right.slice(0, index + 1).join("."));
  return (first && second ? compareRank(first, second) : 0) || Number(left[index]) - Number(right[index]);
}
function rankItems(entries, search, options) {
  const filtering = Boolean(search && options.shouldFilter !== false);
  const filter = options.filter ?? defaultFilter;
  const items = /* @__PURE__ */ new Map();
  const groups = /* @__PURE__ */ new Set();
  const ranks = /* @__PURE__ */ new Map();
  const visible = [];
  for (const entry of entries.values()) {
    const score = filtering ? filter(entry.value, search, entry.keywords) : 1;
    items.set(entry.id, score);
    if (filtering && !entry.forceMount && !(score > 0)) continue;
    visible.push(entry);
    if (entry.group) groups.add(entry.group);
    if (!filtering || !entry.path) continue;
    let path = "";
    for (const segment of entry.path.split(".")) {
      path = path ? path + "." + segment : segment;
      const rank = { score: score > 0 ? score : 0, grouped: Boolean(entry.group) };
      const previous = ranks.get(path);
      if (!previous || compareRank(rank, previous) < 0) ranks.set(path, rank);
    }
  }
  const enabled = visible.filter((entry) => !entry.disabled && entry.path && entry.value);
  enabled.sort((a, b) => compareOrder(a.path, b.path, ranks));
  return { filtering, ranks, enabled, filtered: { count: visible.length, items, groups } };
}
function createStore(initial) {
  let options = initial;
  let search = "";
  let value = initial.defaultValue?.trim() ?? "";
  let { enabled, ...ranked } = rankItems(/* @__PURE__ */ new Map(), search, options);
  let snapshot = { ...ranked, search, value: initial.value?.trim() ?? value };
  const items = /* @__PURE__ */ new Map();
  const listeners = /* @__PURE__ */ new Set();
  let queued = false;
  let mounted = false;
  function publish() {
    const current = options.value?.trim() ?? value;
    const selectedItemId = enabled.find((item) => item.value === current)?.id;
    snapshot = { ...ranked, search, value: current, selectedItemId };
    listeners.forEach((listener) => listener());
  }
  function recompute(reset = false) {
    const hadSelection = snapshot.selectedItemId !== void 0;
    const { enabled: nextEnabled, ...nextRanked } = rankItems(items, search, options);
    enabled = nextEnabled;
    ranked = nextRanked;
    const first = enabled[0]?.value ?? "";
    const invalidSelection = !enabled.some((item) => item.value === value);
    const resetSelection = reset || !value || invalidSelection && (hadSelection || ranked.filtering && enabled.length > 0);
    const next = resetSelection ? first : value;
    const current = snapshot.value;
    if (options.value === void 0) value = next;
    publish();
    if (reset && first !== current) options.onValueChange?.(first);
    else if (options.value === void 0 && next !== current) options.onValueChange?.(next);
  }
  function schedule() {
    if (queued) return;
    queued = true;
    void Promise.resolve().then(() => {
      queued = false;
      if (mounted) recompute();
    });
  }
  function select(next) {
    if (next === snapshot.value) return;
    if (options.value === void 0) {
      value = next;
      publish();
    }
    options.onValueChange?.(next);
  }
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    snapshot: () => snapshot,
    mount() {
      mounted = true;
      schedule();
      return () => {
        mounted = false;
      };
    },
    configure(next) {
      const previous = options;
      options = next;
      if (previous.filter !== next.filter || previous.shouldFilter !== next.shouldFilter) {
        recompute();
      } else if (previous.value !== next.value) {
        if (next.value === void 0) value = snapshot.value;
        publish();
      }
    },
    setSearch(next) {
      if (search === next) return;
      search = next;
      if (mounted) recompute(true);
    },
    setItem(entry) {
      const previous = items.get(entry.id);
      if (previous && previous.value === entry.value && previous.path === entry.path && previous.group === entry.group && previous.disabled === entry.disabled && previous.forceMount === entry.forceMount && previous.keywords?.length === entry.keywords?.length && previous.keywords?.every((keyword, index) => keyword === entry.keywords?.[index]) !== false) return;
      items.set(entry.id, entry);
      schedule();
    },
    deleteItem(id) {
      if (items.delete(id)) schedule();
    },
    pointerSelect(next) {
      if (!options.disablePointerSelection) select(next);
    },
    select,
    keyDown(event) {
      const index = enabled.findIndex((item2) => item2.id === snapshot.selectedItemId);
      const selected = enabled[index];
      const key = event.key.toLowerCase();
      const vim = options.vimBindings !== false && event.ctrlKey;
      if (key === "enter") {
        if (!selected) return false;
        selected.activate();
        return true;
      }
      let item;
      if (key === "home" || key === "end") {
        item = key === "home" ? enabled[0] : enabled.at(-1);
      } else {
        const next = key === "arrowdown" || vim && (key === "n" || key === "j");
        const previous = key === "arrowup" || vim && (key === "p" || key === "k");
        if (!next && !previous) return false;
        const step = next ? 1 : -1;
        if (event.metaKey) {
          item = next ? enabled.at(-1) : enabled[0];
        } else {
          if (event.altKey && selected?.group) {
            const other = (next ? enabled.slice(index + 1) : enabled.slice(0, index).reverse()).find((candidate) => candidate.group && candidate.group !== selected.group);
            if (other) item = enabled.find((candidate) => candidate.group === other.group);
          }
          const neighbor = index === -1 ? next ? 0 : enabled.length - 1 : index + step;
          item ??= enabled[neighbor] ?? (options.loop ? next ? enabled[0] : enabled.at(-1) : void 0);
        }
      }
      if (item) select(item.value);
      return true;
    }
  };
}
var Context = React2.createContext(null);
var GroupContext = React2.createContext(null);
var OrderContext = React2.createContext("");
function useCommand() {
  const context = React2.useContext(Context);
  if (!context) throw new Error("Command parts must be rendered within Command.");
  return context;
}
function useCommandRoot(options) {
  const [store] = React2.useState(() => createStore(options));
  const inputId = React2.useId();
  const listId = React2.useId();
  useLayoutEffect2(() => store.configure(options));
  useLayoutEffect2(() => store.mount(), [store]);
  return React2.useMemo(() => ({ store, label: options.label, inputId, listId }), [
    store,
    options.label,
    inputId,
    listId
  ]);
}
function useSnapshot() {
  const { store } = useCommand();
  return React2.useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
}
function useCommandState(selector) {
  return selector(useSnapshot());
}
function textFromChildren(children) {
  return React2.Children.toArray(children).map((child) => {
    if (typeof child === "string" || typeof child === "number" || typeof child === "bigint") return String(child);
    if (React2.isValidElement(child)) return textFromChildren(child.props.children);
    return "";
  }).join("");
}
function useItem(options, children, inferred) {
  const id = React2.useId();
  const group = React2.useContext(GroupContext);
  const path = React2.useContext(OrderContext);
  const { store } = useCommand();
  const state = useSnapshot();
  const value = (options.value ?? inferred ?? textFromChildren(children)).trim();
  const forceMount = options.forceMount ?? group?.forceMount;
  const onSelect = React2.useRef(options.onSelect);
  const activate = React2.useCallback(() => onSelect.current?.(value), [value]);
  useLayoutEffect2(() => {
    onSelect.current = options.onSelect;
  });
  useLayoutEffect2(() => () => {
    store.deleteItem(id);
  }, [id, store]);
  useLayoutEffect2(() => {
    store.setItem({
      id,
      value,
      path,
      group: group?.id,
      disabled: options.disabled,
      forceMount,
      keywords: options.keywords?.map((keyword) => keyword.trim()),
      activate
    });
  });
  return {
    id,
    value,
    visible: forceMount || !state.filtering || (state.filtered.items.get(id) ?? 0) > 0,
    selected: state.selectedItemId === id,
    pointerSelect: () => {
      if (!options.disabled) store.pointerSelect(value);
    },
    select: () => {
      if (options.disabled) return;
      store.select(value);
      activate();
    }
  };
}
function useGroup(forceMount) {
  const id = React2.useId();
  const state = useSnapshot();
  return {
    context: React2.useMemo(() => ({ id, forceMount }), [id, forceMount]),
    visible: forceMount || !state.filtering || state.filtered.groups.has(id)
  };
}
function useInput({ value, defaultValue, onValueChange }) {
  const { store } = useCommand();
  const search = useCommandState((state) => state.search);
  const initial = React2.useRef(defaultValue);
  useLayoutEffect2(() => {
    if (value !== void 0) store.setSearch(value);
    else if (initial.current !== void 0) store.setSearch(initial.current);
    initial.current = void 0;
  }, [store, value]);
  return {
    search: value ?? search,
    change: (next) => {
      if (value === void 0) store.setSearch(next);
      onValueChange?.(next);
    }
  };
}
function flatten(children, prefix = "") {
  return React2.Children.toArray(children).flatMap((node, index) => {
    const key = prefix + (React2.isValidElement(node) ? node.key : index);
    if (React2.isValidElement(node) && node.type === React2.Fragment) {
      return flatten(node.props.children, key + "/");
    }
    return [{ key, node }];
  });
}
function OrderedChildren({ children, root = false }) {
  const parent = React2.useContext(OrderContext);
  const { ranks } = useSnapshot();
  const nodes = flatten(children).map(({ key, node }, index) => {
    const path = !root && parent ? parent + "." + index : String(index);
    return { key, node, path, rank: ranks.get(path) };
  });
  const sortable = nodes.filter((entry) => entry.rank !== void 0);
  sortable.sort((a, b) => compareRank(a.rank, b.rank));
  const sorted = sortable[Symbol.iterator]();
  return nodes.map((entry) => {
    const { key, node, path } = entry.rank ? sorted.next().value : entry;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderContext.Provider, { value: path, children: node }, key);
  });
}
function useItemRef(id, nodes, ref) {
  const inner = React2.useRef(null);
  const attach = React2.useCallback((node) => {
    inner.current = node;
    if (typeof ref === "function") {
      const cleanup = ref(node);
      if (typeof cleanup === "function") {
        return () => {
          inner.current = null;
          cleanup();
        };
      }
    } else if (ref) ref.current = node;
  }, [ref]);
  useLayoutEffect2(() => {
    nodes?.set(id, inner);
    return () => {
      nodes?.delete(id);
    };
  }, [id, nodes]);
  return { inner, ref: attach };
}

// packages/core/src/index.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var ListNodes = React3.createContext(null);
var CommandRoot = React3.forwardRef(function CommandRoot2(props, ref) {
  const {
    label,
    shouldFilter,
    filter,
    defaultValue,
    value,
    onValueChange,
    loop,
    disablePointerSelection,
    vimBindings,
    children,
    onKeyDown,
    ...rest
  } = props;
  const context = useCommandRoot({
    label: label ?? props["aria-label"],
    shouldFilter,
    filter,
    defaultValue,
    value,
    onValueChange,
    loop,
    disablePointerSelection,
    vimBindings
  });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      ref,
      tabIndex: -1,
      ...rest,
      "cmdk-root": "",
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return;
        if (context.store.keyDown(event)) event.preventDefault();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Context.Provider, { value: context, children })
    }
  );
});
var CommandInput = React3.forwardRef(function CommandInput2(props, ref) {
  const { value, defaultValue, onValueChange, ...rest } = props;
  const input = useInput({ value, defaultValue, onValueChange });
  const { inputId, listId, label } = useCommand();
  const selected = useCommandState((state) => state.selectedItemId);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "input",
    {
      ref,
      autoComplete: "off",
      autoCorrect: "off",
      spellCheck: false,
      "aria-label": label,
      ...rest,
      id: inputId,
      "cmdk-input": "",
      role: "combobox",
      "aria-expanded": true,
      "aria-autocomplete": "list",
      "aria-controls": listId,
      "aria-activedescendant": selected,
      type: "text",
      value: input.search,
      onChange: (event) => input.change(event.currentTarget.value)
    }
  );
});
var CommandItem = React3.forwardRef(function CommandItem2(props, ref) {
  const { value, keywords, forceMount, disabled, onSelect, children, onPointerMove, onClick, ...rest } = props;
  const [text, setText] = React3.useState();
  const item = useItem({ value, keywords, forceMount, disabled, onSelect }, children, text);
  const node = useItemRef(item.id, React3.useContext(ListNodes), ref);
  useLayoutEffect2(() => {
    if (value === void 0 && node.inner.current) setText(node.inner.current.textContent?.trim());
  });
  if (!item.visible) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      ...rest,
      ref: node.ref,
      id: item.id,
      "cmdk-item": "",
      role: "option",
      "aria-disabled": Boolean(disabled),
      "aria-selected": item.selected,
      "data-value": item.value,
      "data-disabled": Boolean(disabled),
      "data-selected": item.selected,
      onPointerMove: (event) => {
        onPointerMove?.(event);
        if (!event.defaultPrevented) item.pointerSelect();
      },
      onClick: (event) => {
        onClick?.(event);
        if (!event.defaultPrevented) item.select();
      },
      children
    }
  );
});
var CommandGroup = React3.forwardRef(function CommandGroup2(props, ref) {
  const { heading, value, forceMount, children, hidden, ...rest } = props;
  const group = useGroup(forceMount);
  const headingId = React3.useId();
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { ref, ...rest, "cmdk-group": "", "data-value": (value ?? textFromChildren(heading)).trim(), role: "presentation", hidden: hidden || !group.visible, children: [
    heading != null && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { id: headingId, "cmdk-group-heading": "", "aria-hidden": true, children: heading }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { "cmdk-group-items": "", role: "group", "aria-labelledby": heading != null ? headingId : void 0, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(GroupContext.Provider, { value: group.context, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(OrderedChildren, { children }) }) })
  ] });
});
var CommandList = React3.forwardRef(function CommandList2(props, ref) {
  const { children, label = "Suggestions", ...rest } = props;
  const list = useItemRef("", null, ref);
  const sizer = React3.useRef(null);
  const [nodes] = React3.useState(() => /* @__PURE__ */ new Map());
  const { listId } = useCommand();
  const state = useCommandState((snapshot) => snapshot);
  React3.useEffect(() => {
    const wrapper = list.inner.current;
    const content = sizer.current;
    if (!wrapper || !content) return;
    const resize = () => wrapper.style.setProperty("--cmdk-list-height", content.offsetHeight.toFixed(1) + "px");
    resize();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(resize);
    observer.observe(content);
    return () => observer.disconnect();
  }, [list.inner]);
  useLayoutEffect2(() => {
    const viewport = list.inner.current;
    const item = state.selectedItemId && nodes.get(state.selectedItemId)?.current;
    if (!viewport || !item || viewport.scrollHeight <= viewport.clientHeight) return;
    const bounds = viewport.getBoundingClientRect();
    const selected = item.getBoundingClientRect();
    const top = bounds.top + viewport.clientTop;
    const bottom = top + viewport.clientHeight;
    if (selected.top < top) viewport.scrollTop += selected.top - top;
    else if (selected.bottom > bottom) viewport.scrollTop += selected.bottom - bottom;
  }, [list.inner, nodes, state]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      ref: list.ref,
      tabIndex: -1,
      "aria-label": label,
      ...rest,
      id: listId,
      "cmdk-list": "",
      role: "listbox",
      "aria-activedescendant": state.selectedItemId,
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ListNodes.Provider, { value: nodes, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref: sizer, "cmdk-list-sizer": "", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(OrderedChildren, { root: true, children }) }) })
    }
  );
});
var CommandDialog = React3.forwardRef(function CommandDialog2(props, ref) {
  const {
    open,
    defaultOpen,
    modal,
    onOpenChange,
    onOpenChangeComplete,
    disablePointerDismissal,
    actionsRef,
    handle,
    triggerId,
    defaultTriggerId,
    container,
    overlayClassName,
    contentClassName,
    popupProps,
    backdropProps,
    ...commandProps
  } = props;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    import_dialog.Dialog.Root,
    {
      open,
      defaultOpen,
      modal,
      onOpenChange,
      onOpenChangeComplete,
      disablePointerDismissal,
      actionsRef,
      handle,
      triggerId,
      defaultTriggerId,
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_dialog.Dialog.Portal, { container, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dialog.Dialog.Backdrop, { className: overlayClassName, ...backdropProps, "cmdk-overlay": "" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_dialog.Dialog.Popup, { "aria-label": props.label ?? props["aria-label"], className: contentClassName, ...popupProps, "cmdk-dialog": "", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CommandRoot, { ref, ...commandProps }) })
      ] })
    }
  );
});
var CommandSeparator = React3.forwardRef(function CommandSeparator2(props, ref) {
  const { alwaysRender, ...rest } = props;
  const search = useCommandState((state) => state.search);
  if (search && !alwaysRender) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref, ...rest, "cmdk-separator": "", role: "separator" });
});
var CommandEmpty = React3.forwardRef(function CommandEmpty2(props, ref) {
  const count = useCommandState((state) => state.filtered.count);
  if (count > 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref, ...props, "cmdk-empty": "", role: "presentation" });
});
var CommandLoading = React3.forwardRef(function CommandLoading2(props, ref) {
  const { progress, label = "Loading...", children, ...rest } = props;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref, "aria-label": label, ...rest, "cmdk-loading": "", role: "progressbar", "aria-valuenow": progress, "aria-valuemin": 0, "aria-valuemax": 100, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { "aria-hidden": true, children }) });
});
var Command = Object.assign(CommandRoot, {
  List: CommandList,
  Item: CommandItem,
  Input: CommandInput,
  Group: CommandGroup,
  Separator: CommandSeparator,
  Dialog: CommandDialog,
  Empty: CommandEmpty,
  Loading: CommandLoading
});
