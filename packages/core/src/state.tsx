// The command state and ranking semantics originate in cmdk and cmdk-base.
"use client"

import * as React from "react"
import { commandScore } from "./command-score.js"
import { useLayoutEffect } from "./layout"

export type CommandFilter = (value: string, search: string, keywords?: string[]) => number

export interface CommandOptions {
  label?: string
  shouldFilter?: boolean
  filter?: CommandFilter
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  loop?: boolean
  disablePointerSelection?: boolean
  vimBindings?: boolean
}

export interface ItemOptions {
  value?: string
  keywords?: string[]
  disabled?: boolean
  forceMount?: boolean
  onSelect?: (value: string) => void
}

export interface GroupOptions {
  heading?: React.ReactNode
  value?: string
  forceMount?: boolean
}

export interface InputOptions {
  value?: string
  defaultValue?: string
  onValueChange?: (search: string) => void
}

interface Entry {
  id: string
  value: string
  path: string
  group?: string
  keywords?: string[]
  disabled?: boolean
  forceMount?: boolean
  activate: () => void
}

interface Rank {
  score: number
  grouped: boolean
}

export interface State {
  search: string
  value: string
  selectedItemId?: string
  filtered: {
    count: number
    items: ReadonlyMap<string, number>
    groups: ReadonlySet<string>
  }
}

interface Snapshot extends State {
  ranks: ReadonlyMap<string, Rank>
  filtering: boolean
}

interface KeyEvent {
  key: string
  altKey?: boolean
  ctrlKey?: boolean
  metaKey?: boolean
}

export const defaultFilter: CommandFilter = (value, search, keywords = []) =>
  commandScore(value, search, keywords)

function compareRank(a: Rank, b: Rank) {
  return Number(a.grouped) - Number(b.grouped) || b.score - a.score
}

function compareOrder(a: string, b: string, ranks: ReadonlyMap<string, Rank>) {
  const left = a.split(".")
  const right = b.split(".")
  const index = left.findIndex((part, i) => i < right.length && part !== right[i])
  if (index < 0) return left.length - right.length

  const first = ranks.get(left.slice(0, index + 1).join("."))
  const second = ranks.get(right.slice(0, index + 1).join("."))
  return (first && second ? compareRank(first, second) : 0) || Number(left[index]) - Number(right[index])
}

function rankItems(entries: Map<string, Entry>, search: string, options: CommandOptions) {
  const filtering = Boolean(search && options.shouldFilter !== false)
  const filter = options.filter ?? defaultFilter
  const items = new Map<string, number>()
  const groups = new Set<string>()
  const ranks = new Map<string, Rank>()
  const visible: Entry[] = []

  for (const entry of entries.values()) {
    const score = filtering ? filter(entry.value, search, entry.keywords) : 1
    items.set(entry.id, score)
    if (filtering && !entry.forceMount && !(score > 0)) continue

    visible.push(entry)
    if (entry.group) groups.add(entry.group)
    if (!filtering || !entry.path) continue

    let path = ""
    for (const segment of entry.path.split(".")) {
      path = path ? path + "." + segment : segment
      const rank = { score: score > 0 ? score : 0, grouped: Boolean(entry.group) }
      const previous = ranks.get(path)
      if (!previous || compareRank(rank, previous) < 0) ranks.set(path, rank)
    }
  }

  const enabled = visible.filter((entry) => !entry.disabled && entry.path && entry.value)
  enabled.sort((a, b) => compareOrder(a.path, b.path, ranks))
  return { filtering, ranks, enabled, filtered: { count: visible.length, items, groups } }
}

function createStore(initial: CommandOptions) {
  let options = initial
  let search = ""
  let value = initial.defaultValue?.trim() ?? ""
  let { enabled, ...ranked } = rankItems(new Map(), search, options)
  let snapshot: Snapshot = { ...ranked, search, value: initial.value?.trim() ?? value }
  const items = new Map<string, Entry>()
  const listeners = new Set<() => void>()
  let queued = false
  let mounted = false

  function publish() {
    const current = options.value?.trim() ?? value
    const selectedItemId = enabled.find((item) => item.value === current)?.id
    snapshot = { ...ranked, search, value: current, selectedItemId }
    listeners.forEach((listener) => listener())
  }

  function recompute(reset = false) {
    const hadSelection = snapshot.selectedItemId !== undefined
    const { enabled: nextEnabled, ...nextRanked } = rankItems(items, search, options)
    enabled = nextEnabled
    ranked = nextRanked
    const first = enabled[0]?.value ?? ""
    const invalidSelection = !enabled.some((item) => item.value === value)
    const resetSelection = reset || !value || (invalidSelection && (hadSelection || (ranked.filtering && enabled.length > 0)))
    const next = resetSelection ? first : value
    const current = snapshot.value
    if (options.value === undefined) value = next
    publish()

    if (reset && first !== current) options.onValueChange?.(first)
    else if (options.value === undefined && next !== current) options.onValueChange?.(next)
  }

  function schedule() {
    if (queued) return
    queued = true
    void Promise.resolve().then(() => {
      queued = false
      if (mounted) recompute()
    })
  }

  function select(next: string) {
    if (next === snapshot.value) return
    if (options.value === undefined) {
      value = next
      publish()
    }
    options.onValueChange?.(next)
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
    snapshot: () => snapshot,
    mount() {
      mounted = true
      schedule()
      return () => { mounted = false }
    },
    configure(next: CommandOptions) {
      const previous = options
      options = next
      if (previous.filter !== next.filter || previous.shouldFilter !== next.shouldFilter) {
        recompute()
      } else if (previous.value !== next.value) {
        if (next.value === undefined) value = snapshot.value
        publish()
      }
    },
    setSearch(next: string) {
      if (search === next) return
      search = next
      if (mounted) recompute(true)
    },
    setItem(entry: Entry) {
      const previous = items.get(entry.id)
      if (previous &&
        previous.value === entry.value && previous.path === entry.path &&
        previous.group === entry.group && previous.disabled === entry.disabled &&
        previous.forceMount === entry.forceMount &&
        previous.keywords?.length === entry.keywords?.length &&
        previous.keywords?.every((keyword, index) => keyword === entry.keywords?.[index]) !== false
      ) return
      items.set(entry.id, entry)
      schedule()
    },
    deleteItem(id: string) {
      if (items.delete(id)) schedule()
    },
    pointerSelect(next: string) {
      if (!options.disablePointerSelection) select(next)
    },
    select,
    keyDown(event: KeyEvent) {
      const index = enabled.findIndex((item) => item.id === snapshot.selectedItemId)
      const selected = enabled[index]
      const key = event.key.toLowerCase()
      const vim = options.vimBindings !== false && event.ctrlKey
      if (key === "enter") {
        if (!selected) return false
        selected.activate()
        return true
      }

      let item: Entry | undefined
      if (key === "home" || key === "end") {
        item = key === "home" ? enabled[0] : enabled.at(-1)
      } else {
        const next = key === "arrowdown" || (vim && (key === "n" || key === "j"))
        const previous = key === "arrowup" || (vim && (key === "p" || key === "k"))
        if (!next && !previous) return false

        const step = next ? 1 : -1
        if (event.metaKey) {
          item = next ? enabled.at(-1) : enabled[0]
        } else {
          if (event.altKey && selected?.group) {
            const other = (next ? enabled.slice(index + 1) : enabled.slice(0, index).reverse())
              .find((candidate) => candidate.group && candidate.group !== selected.group)
            if (other) item = enabled.find((candidate) => candidate.group === other.group)
          }
          const neighbor = index === -1 ? (next ? 0 : enabled.length - 1) : index + step
          item ??= enabled[neighbor] ?? (options.loop ? (next ? enabled[0] : enabled.at(-1)) : undefined)
        }
      }

      if (item) select(item.value)
      return true
    },
  }
}

interface CommandContext {
  store: ReturnType<typeof createStore>
  label?: string
  inputId: string
  listId: string
}

export const Context = React.createContext<CommandContext | null>(null)
export const GroupContext = React.createContext<{ id: string; forceMount?: boolean } | null>(null)
const OrderContext = React.createContext("")

export function useCommand() {
  const context = React.useContext(Context)
  if (!context) throw new Error("Command parts must be rendered within Command.")
  return context
}

export function useCommandRoot(options: CommandOptions) {
  const [store] = React.useState(() => createStore(options))
  const inputId = React.useId()
  const listId = React.useId()
  useLayoutEffect(() => store.configure(options))
  useLayoutEffect(() => store.mount(), [store])
  return React.useMemo(() => ({ store, label: options.label, inputId, listId }), [
    store, options.label, inputId, listId,
  ])
}

function useSnapshot() {
  const { store } = useCommand()
  return React.useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot)
}

export function useCommandState<T>(selector: (state: State) => T): T {
  return selector(useSnapshot())
}

export function textFromChildren(children: React.ReactNode): string {
  return React.Children.toArray(children).map((child) => {
    if (typeof child === "string" || typeof child === "number" || typeof child === "bigint") return String(child)
    if (React.isValidElement<{ children?: React.ReactNode }>(child)) return textFromChildren(child.props.children)
    return ""
  }).join("")
}

export function useItem(options: ItemOptions, children: React.ReactNode, inferred?: string) {
  const id = React.useId()
  const group = React.useContext(GroupContext)
  const path = React.useContext(OrderContext)
  const { store } = useCommand()
  const state = useSnapshot()
  const value = (options.value ?? inferred ?? textFromChildren(children)).trim()
  const forceMount = options.forceMount ?? group?.forceMount
  const onSelect = React.useRef(options.onSelect)
  const activate = React.useCallback(() => onSelect.current?.(value), [value])

  useLayoutEffect(() => { onSelect.current = options.onSelect })
  useLayoutEffect(() => () => { store.deleteItem(id) }, [id, store])
  useLayoutEffect(() => {
    store.setItem({
      id, value, path, group: group?.id, disabled: options.disabled, forceMount,
      keywords: options.keywords?.map((keyword) => keyword.trim()),
      activate,
    })
  })

  return {
    id, value,
    visible: forceMount || !state.filtering || (state.filtered.items.get(id) ?? 0) > 0,
    selected: state.selectedItemId === id,
    pointerSelect: () => { if (!options.disabled) store.pointerSelect(value) },
    select: () => {
      if (options.disabled) return
      store.select(value)
      activate()
    },
  }
}

export function useGroup(forceMount?: boolean) {
  const id = React.useId()
  const state = useSnapshot()
  return {
    context: React.useMemo(() => ({ id, forceMount }), [id, forceMount]),
    visible: forceMount || !state.filtering || state.filtered.groups.has(id),
  }
}

export function useInput({ value, defaultValue, onValueChange }: InputOptions) {
  const { store } = useCommand()
  const search = useCommandState((state) => state.search)
  const initial = React.useRef(defaultValue)

  useLayoutEffect(() => {
    if (value !== undefined) store.setSearch(value)
    else if (initial.current !== undefined) store.setSearch(initial.current)
    initial.current = undefined
  }, [store, value])

  return {
    search: value ?? search,
    change: (next: string) => {
      if (value === undefined) store.setSearch(next)
      onValueChange?.(next)
    },
  }
}

function flatten(children: React.ReactNode, prefix = ""): { key: string; node: React.ReactNode }[] {
  return React.Children.toArray(children).flatMap((node, index) => {
    const key = prefix + (React.isValidElement(node) ? node.key : index)
    if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment) {
      return flatten(node.props.children, key + "/")
    }
    return [{ key, node }]
  })
}

export function OrderedChildren({ children, root = false }: { children?: React.ReactNode; root?: boolean }) {
  const parent = React.useContext(OrderContext)
  const { ranks } = useSnapshot()
  const nodes = flatten(children).map(({ key, node }, index) => {
    const path = !root && parent ? parent + "." + index : String(index)
    return { key, node, path, rank: ranks.get(path) }
  })

  const sortable = nodes.filter((entry) => entry.rank !== undefined)
  sortable.sort((a, b) => compareRank(a.rank!, b.rank!))
  const sorted = sortable[Symbol.iterator]()

  return nodes.map((entry) => {
    const { key, node, path } = entry.rank ? sorted.next().value! : entry
    return <OrderContext.Provider value={path} key={key}>{node}</OrderContext.Provider>
  })
}

export type ItemNodes<T> = Map<string, React.RefObject<T | null>>

export function useItemRef<T>(id: string, nodes: ItemNodes<T> | null, ref: React.Ref<T>) {
  const inner = React.useRef<T>(null)
  const attach = React.useCallback((node: T | null) => {
    inner.current = node
    if (typeof ref === "function") {
      const cleanup = ref(node)
      if (typeof cleanup === "function") {
        return () => {
          inner.current = null
          cleanup()
        }
      }
    } else if (ref) ref.current = node
  }, [ref])
  useLayoutEffect(() => {
    nodes?.set(id, inner)
    return () => { nodes?.delete(id) }
  }, [id, nodes])
  return { inner, ref: attach }
}
