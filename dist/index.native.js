"use client";

// packages/core/src/index.native.tsx
import * as React2 from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Autocomplete } from "@rnbase-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@rnbase-ui/react/dialog";

// packages/core/src/state.tsx
import * as React from "react";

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

// packages/core/src/layout.native.ts
import { useLayoutEffect } from "react";

// packages/core/src/state.tsx
import { jsx } from "react/jsx-runtime";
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
var Context = React.createContext(null);
var GroupContext = React.createContext(null);
var OrderContext = React.createContext("");
function useCommand() {
  const context = React.useContext(Context);
  if (!context) throw new Error("Command parts must be rendered within Command.");
  return context;
}
function useCommandRoot(options) {
  const [store] = React.useState(() => createStore(options));
  const inputId = React.useId();
  const listId = React.useId();
  useLayoutEffect(() => store.configure(options));
  useLayoutEffect(() => store.mount(), [store]);
  return React.useMemo(() => ({ store, label: options.label, inputId, listId }), [
    store,
    options.label,
    inputId,
    listId
  ]);
}
function useSnapshot() {
  const { store } = useCommand();
  return React.useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
}
function useCommandState(selector) {
  return selector(useSnapshot());
}
function textFromChildren(children) {
  return React.Children.toArray(children).map((child) => {
    if (typeof child === "string" || typeof child === "number" || typeof child === "bigint") return String(child);
    if (React.isValidElement(child)) return textFromChildren(child.props.children);
    return "";
  }).join("");
}
function useItem(options, children, inferred) {
  const id = React.useId();
  const group = React.useContext(GroupContext);
  const path = React.useContext(OrderContext);
  const { store } = useCommand();
  const state = useSnapshot();
  const value = (options.value ?? inferred ?? textFromChildren(children)).trim();
  const forceMount = options.forceMount ?? group?.forceMount;
  const onSelect = React.useRef(options.onSelect);
  const activate = React.useCallback(() => onSelect.current?.(value), [value]);
  useLayoutEffect(() => {
    onSelect.current = options.onSelect;
  });
  useLayoutEffect(() => () => {
    store.deleteItem(id);
  }, [id, store]);
  useLayoutEffect(() => {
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
  const id = React.useId();
  const state = useSnapshot();
  return {
    context: React.useMemo(() => ({ id, forceMount }), [id, forceMount]),
    visible: forceMount || !state.filtering || state.filtered.groups.has(id)
  };
}
function useInput({ value, defaultValue, onValueChange }) {
  const { store } = useCommand();
  const search = useCommandState((state) => state.search);
  const initial = React.useRef(defaultValue);
  useLayoutEffect(() => {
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
  return React.Children.toArray(children).flatMap((node, index) => {
    const key = prefix + (React.isValidElement(node) ? node.key : index);
    if (React.isValidElement(node) && node.type === React.Fragment) {
      return flatten(node.props.children, key + "/");
    }
    return [{ key, node }];
  });
}
function OrderedChildren({ children, root = false }) {
  const parent = React.useContext(OrderContext);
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
    return /* @__PURE__ */ jsx(OrderContext.Provider, { value: path, children: node }, key);
  });
}
function useItemRef(id, nodes, ref) {
  const inner = React.useRef(null);
  const attach = React.useCallback((node) => {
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
  useLayoutEffect(() => {
    nodes?.set(id, inner);
    return () => {
      nodes?.delete(id);
    };
  }, [id, nodes]);
  return { inner, ref: attach };
}

// packages/core/src/index.native.tsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
var ListNodes = React2.createContext(null);
function nativeText(children) {
  if (typeof children === "string" || typeof children === "number" || typeof children === "bigint") {
    return /* @__PURE__ */ jsx2(Text, { children: String(children) });
  }
  if (React2.isValidElement(children) && children.type === React2.Fragment) {
    return nativeText(children.props.children);
  }
  if (Array.isArray(children)) return React2.Children.map(children, nativeText);
  return children;
}
var CommandRoot = React2.forwardRef(function CommandRoot2(props, ref) {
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
    ...rest
  } = props;
  const context = useCommandRoot({
    label: label ?? props.accessibilityLabel,
    shouldFilter,
    filter,
    defaultValue,
    value,
    onValueChange,
    loop,
    disablePointerSelection,
    vimBindings
  });
  return /* @__PURE__ */ jsx2(View, { ref, ...rest, children: /* @__PURE__ */ jsx2(Context.Provider, { value: context, children }) });
});
var CommandInput = React2.forwardRef(function CommandInput2(props, ref) {
  const { value, defaultValue, onValueChange, onKeyDown, ...rest } = props;
  const input = useInput({ value, defaultValue, onValueChange });
  const { store, label, inputId, listId } = useCommand();
  const selected = useCommandState((state) => state.selectedItemId);
  return /* @__PURE__ */ jsx2(Autocomplete.Root, { inline: true, open: true, mode: "none", value: input.search, onValueChange: input.change, children: /* @__PURE__ */ jsx2(
    Autocomplete.Input,
    {
      autoCorrect: false,
      accessibilityLabel: label,
      ...rest,
      id: inputId,
      ref,
      "aria-controls": listId,
      "aria-activedescendant": selected,
      onKeyDown: (event) => {
        const keyEvent = event;
        onKeyDown?.(keyEvent);
        if (keyEvent.defaultPrevented || keyEvent.nativeEvent.isComposing || keyEvent.keyCode === 229) return;
        if (keyEvent.key && store.keyDown(keyEvent)) {
          keyEvent.preventDefault();
          keyEvent.preventBaseUIHandler();
        }
      }
    }
  ) });
});
var CommandItem = React2.forwardRef(function CommandItem2(props, ref) {
  const { value, keywords, forceMount, disabled, onSelect, children, onPress, onHoverIn, style, ...rest } = props;
  const item = useItem({ value, keywords, forceMount, disabled, onSelect }, typeof children === "function" ? void 0 : children);
  const node = useItemRef(item.id, React2.useContext(ListNodes), ref);
  if (!item.visible) return null;
  const state = (pressed) => ({ pressed, selected: item.selected, disabled: Boolean(disabled) });
  return /* @__PURE__ */ jsx2(
    Pressable,
    {
      ...rest,
      ref: node.ref,
      collapsable: false,
      nativeID: item.id,
      role: "option",
      disabled,
      accessibilityState: { ...props.accessibilityState, disabled: Boolean(disabled), selected: item.selected },
      style: typeof style === "function" ? ({ pressed }) => style(state(pressed)) : style,
      onHoverIn: (event) => {
        onHoverIn?.(event);
        if (!event.defaultPrevented) item.pointerSelect();
      },
      onPress: (event) => {
        onPress?.(event);
        if (!event.defaultPrevented) item.select();
      },
      children: typeof children === "function" ? ({ pressed }) => nativeText(children(state(pressed))) : nativeText(children)
    }
  );
});
var CommandGroup = React2.forwardRef(function CommandGroup2(props, ref) {
  const { heading, value, forceMount, children, style, ...rest } = props;
  const group = useGroup(forceMount);
  return /* @__PURE__ */ jsxs(
    View,
    {
      ref,
      ...rest,
      accessibilityElementsHidden: props.accessibilityElementsHidden || !group.visible,
      importantForAccessibility: !group.visible ? "no-hide-descendants" : props.importantForAccessibility,
      style: [style, !group.visible && { display: "none" }],
      children: [
        heading != null && (typeof heading === "string" || typeof heading === "number" ? /* @__PURE__ */ jsx2(Text, { accessibilityRole: "header", children: heading }) : /* @__PURE__ */ jsx2(View, { children: nativeText(heading) })),
        /* @__PURE__ */ jsx2(GroupContext.Provider, { value: group.context, children: /* @__PURE__ */ jsx2(OrderedChildren, { children }) })
      ]
    }
  );
});
var CommandList = React2.forwardRef(function CommandList2(props, ref) {
  const { children, label = "Suggestions", onContentSizeChange, onLayout, onScroll, ...rest } = props;
  const list = useItemRef("", null, ref);
  const content = React2.useRef(null);
  const metrics = React2.useRef({ height: 0, offset: 0, revision: 0 });
  const [nodes] = React2.useState(() => /* @__PURE__ */ new Map());
  const { listId } = useCommand();
  const state = useCommandState((snapshot) => snapshot);
  const reveal = React2.useCallback(() => {
    const viewport = list.inner.current;
    const container = content.current;
    const item = state.selectedItemId && nodes.get(state.selectedItemId)?.current;
    const revision = ++metrics.current.revision;
    if (!viewport || !container || !item || !metrics.current.height) return;
    item.measureLayout(container, (_x, y, _width, height) => {
      const { offset, height: viewportHeight } = metrics.current;
      if (revision !== metrics.current.revision || viewport !== list.inner.current) return;
      if (y < offset || y + height > offset + viewportHeight) {
        const current = Math.max(0, y < offset ? y : y + height - viewportHeight);
        metrics.current.offset = current;
        viewport.scrollTo({ y: current, animated: false });
      }
    }, () => {
    });
  }, [list.inner, nodes, state]);
  React2.useLayoutEffect(() => {
    reveal();
    return () => {
      metrics.current.revision++;
    };
  }, [reveal]);
  return /* @__PURE__ */ jsx2(
    ScrollView,
    {
      ref: list.ref,
      keyboardShouldPersistTaps: "handled",
      accessibilityLabel: label,
      scrollEventThrottle: 16,
      ...rest,
      nativeID: listId,
      role: "list",
      onLayout: (event) => {
        metrics.current.height = event.nativeEvent.layout.height;
        reveal();
        onLayout?.(event);
      },
      onContentSizeChange: (width, height) => {
        reveal();
        onContentSizeChange?.(width, height);
      },
      onScroll: (event) => {
        metrics.current.offset = event.nativeEvent.contentOffset.y;
        onScroll?.(event);
      },
      children: /* @__PURE__ */ jsx2(View, { collapsable: false, ref: content, children: /* @__PURE__ */ jsx2(ListNodes.Provider, { value: nodes, children: /* @__PURE__ */ jsx2(OrderedChildren, { root: true, children }) }) })
    }
  );
});
var CommandDialog = React2.forwardRef(function CommandDialog2(props, ref) {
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
  return /* @__PURE__ */ jsx2(
    BaseDialog.Root,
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
      children: /* @__PURE__ */ jsxs(BaseDialog.Portal, { container, children: [
        /* @__PURE__ */ jsx2(BaseDialog.Backdrop, { className: overlayClassName, ...backdropProps }),
        /* @__PURE__ */ jsx2(BaseDialog.Popup, { "aria-label": props.label ?? props.accessibilityLabel, className: contentClassName, ...popupProps, children: /* @__PURE__ */ jsx2(CommandRoot, { ref, ...commandProps }) })
      ] })
    }
  );
});
var CommandSeparator = React2.forwardRef(function CommandSeparator2(props, ref) {
  const { alwaysRender, children, ...rest } = props;
  const search = useCommandState((state) => state.search);
  if (search && !alwaysRender) return null;
  return /* @__PURE__ */ jsx2(View, { ref, ...rest, role: "separator", children: nativeText(children) });
});
var CommandEmpty = React2.forwardRef(function CommandEmpty2(props, ref) {
  const count = useCommandState((state) => state.filtered.count);
  if (count > 0) return null;
  return /* @__PURE__ */ jsx2(View, { ref, accessibilityLiveRegion: "polite", ...props, children: nativeText(props.children) });
});
var CommandLoading = React2.forwardRef(function CommandLoading2(props, ref) {
  const { progress, label = "Loading...", children, ...rest } = props;
  return /* @__PURE__ */ jsx2(
    View,
    {
      ref,
      accessibilityLabel: label,
      ...rest,
      accessibilityRole: "progressbar",
      accessibilityValue: { min: 0, max: 100, now: progress },
      children: nativeText(children)
    }
  );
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
export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
  CommandRoot,
  CommandSeparator,
  defaultFilter,
  useCommandState
};
