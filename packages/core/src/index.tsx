// Forked from cmdk-base and cmdk. See LICENSE.
"use client"

import * as React from "react"
import { Dialog as BaseDialog } from "@rnbase-ui/react/dialog"
import { useLayoutEffect } from "./layout"
import {
  Context, GroupContext, OrderedChildren, textFromChildren, useCommand, useCommandRoot, useCommandState,
  useGroup, useInput, useItem, useItemRef,
} from "./state.js"
import type { CommandOptions, GroupOptions, InputOptions, ItemNodes, ItemOptions } from "./state.js"

type DivProps = React.ComponentPropsWithoutRef<"div">
export type CommandProps = DivProps & CommandOptions
export type ItemProps = Omit<DivProps, "onSelect"> & ItemOptions
export type GroupProps = DivProps & GroupOptions
export type InputProps = Omit<React.ComponentPropsWithoutRef<"input">, "value" | "defaultValue" | "type" | "onChange"> & InputOptions
export type ListProps = DivProps & { label?: string }
export type SeparatorProps = DivProps & { alwaysRender?: boolean }
export type EmptyProps = DivProps
export type LoadingProps = DivProps & { progress?: number; label?: string }
export type DialogProps = CommandProps & Omit<BaseDialog.Root.Props, "children"> & {
  overlayClassName?: string
  contentClassName?: string
  container?: BaseDialog.Portal.Props["container"]
  popupProps?: Omit<BaseDialog.Popup.Props, "children">
  backdropProps?: Omit<BaseDialog.Backdrop.Props, "children">
}

const ListNodes = React.createContext<ItemNodes<HTMLDivElement> | null>(null)

const CommandRoot = React.forwardRef<HTMLDivElement, CommandProps>(function CommandRoot(props, ref) {
  const {
    label, shouldFilter, filter, defaultValue, value, onValueChange, loop, disablePointerSelection,
    vimBindings, children, onKeyDown, ...rest
  } = props
  const context = useCommandRoot({
    label: label ?? props["aria-label"], shouldFilter, filter, defaultValue, value, onValueChange,
    loop, disablePointerSelection, vimBindings,
  })

  return (
    <div
      ref={ref}
      tabIndex={-1}
      {...rest}
      cmdk-root=""
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return
        if (context.store.keyDown(event)) event.preventDefault()
      }}
    >
      <Context.Provider value={context}>{children}</Context.Provider>
    </div>
  )
})

const CommandInput = React.forwardRef<HTMLInputElement, InputProps>(function CommandInput(props, ref) {
  const { value, defaultValue, onValueChange, ...rest } = props
  const input = useInput({ value, defaultValue, onValueChange })
  const { inputId, listId, label } = useCommand()
  const selected = useCommandState((state) => state.selectedItemId)
  return (
    <input
      ref={ref}
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      aria-label={label}
      {...rest}
      id={inputId}
      cmdk-input=""
      role="combobox"
      aria-expanded={true}
      aria-autocomplete="list"
      aria-controls={listId}
      aria-activedescendant={selected}
      type="text"
      value={input.search}
      onChange={(event) => input.change(event.currentTarget.value)}
    />
  )
})

const CommandItem = React.forwardRef<HTMLDivElement, ItemProps>(function CommandItem(props, ref) {
  const { value, keywords, forceMount, disabled, onSelect, children, onPointerMove, onClick, ...rest } = props
  const [text, setText] = React.useState<string>()
  const item = useItem({ value, keywords, forceMount, disabled, onSelect }, children, text)
  const node = useItemRef(item.id, React.useContext(ListNodes), ref)
  useLayoutEffect(() => {
    if (value === undefined && node.inner.current) setText(node.inner.current.textContent?.trim())
  })

  if (!item.visible) return null
  return (
    <div
      {...rest}
      ref={node.ref}
      id={item.id}
      cmdk-item=""
      role="option"
      aria-disabled={Boolean(disabled)}
      aria-selected={item.selected}
      data-value={item.value}
      data-disabled={Boolean(disabled)}
      data-selected={item.selected}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (!event.defaultPrevented) item.pointerSelect()
      }}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) item.select()
      }}
    >
      {children}
    </div>
  )
})

const CommandGroup = React.forwardRef<HTMLDivElement, GroupProps>(function CommandGroup(props, ref) {
  const { heading, value, forceMount, children, hidden, ...rest } = props
  const group = useGroup(forceMount)
  const headingId = React.useId()

  return (
    <div ref={ref} {...rest} cmdk-group="" data-value={(value ?? textFromChildren(heading)).trim()} role="presentation" hidden={hidden || !group.visible}>
      {heading != null && <div id={headingId} cmdk-group-heading="" aria-hidden>{heading}</div>}
      <div cmdk-group-items="" role="group" aria-labelledby={heading != null ? headingId : undefined}>
        <GroupContext.Provider value={group.context}>
          <OrderedChildren>{children}</OrderedChildren>
        </GroupContext.Provider>
      </div>
    </div>
  )
})

const CommandList = React.forwardRef<HTMLDivElement, ListProps>(function CommandList(props, ref) {
  const { children, label = "Suggestions", ...rest } = props
  const list = useItemRef<HTMLDivElement>("", null, ref)
  const sizer = React.useRef<HTMLDivElement>(null)
  const [nodes] = React.useState<ItemNodes<HTMLDivElement>>(() => new Map())
  const { listId } = useCommand()
  const state = useCommandState((snapshot) => snapshot)

  React.useEffect(() => {
    const wrapper = list.inner.current
    const content = sizer.current
    if (!wrapper || !content) return
    const resize = () => wrapper.style.setProperty("--cmdk-list-height", content.offsetHeight.toFixed(1) + "px")
    resize()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(resize)
    observer.observe(content)
    return () => observer.disconnect()
  }, [list.inner])

  useLayoutEffect(() => {
    const viewport = list.inner.current
    const item = state.selectedItemId && nodes.get(state.selectedItemId)?.current
    if (!viewport || !item || viewport.scrollHeight <= viewport.clientHeight) return
    const bounds = viewport.getBoundingClientRect()
    const selected = item.getBoundingClientRect()
    const top = bounds.top + viewport.clientTop
    const bottom = top + viewport.clientHeight
    if (selected.top < top) viewport.scrollTop += selected.top - top
    else if (selected.bottom > bottom) viewport.scrollTop += selected.bottom - bottom
  }, [list.inner, nodes, state])

  return (
    <div
      ref={list.ref}
      tabIndex={-1}
      aria-label={label}
      {...rest}
      id={listId}
      cmdk-list=""
      role="listbox"
      aria-activedescendant={state.selectedItemId}
    >
      <ListNodes.Provider value={nodes}>
        <div ref={sizer} cmdk-list-sizer=""><OrderedChildren root>{children}</OrderedChildren></div>
      </ListNodes.Provider>
    </div>
  )
})

const CommandDialog = React.forwardRef<HTMLDivElement, DialogProps>(function CommandDialog(props, ref) {
  const {
    open, defaultOpen, modal, onOpenChange, onOpenChangeComplete, disablePointerDismissal,
    actionsRef, handle, triggerId, defaultTriggerId, container, overlayClassName, contentClassName,
    popupProps, backdropProps, ...commandProps
  } = props

  return (
    <BaseDialog.Root
      open={open} defaultOpen={defaultOpen} modal={modal} onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete} disablePointerDismissal={disablePointerDismissal}
      actionsRef={actionsRef} handle={handle} triggerId={triggerId} defaultTriggerId={defaultTriggerId}
    >
      <BaseDialog.Portal container={container}>
        <BaseDialog.Backdrop className={overlayClassName} {...backdropProps} cmdk-overlay="" />
        <BaseDialog.Popup aria-label={props.label ?? props["aria-label"]} className={contentClassName} {...popupProps} cmdk-dialog="">
          <CommandRoot ref={ref} {...commandProps} />
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
})

const CommandSeparator = React.forwardRef<HTMLDivElement, SeparatorProps>(function CommandSeparator(props, ref) {
  const { alwaysRender, ...rest } = props
  const search = useCommandState((state) => state.search)
  if (search && !alwaysRender) return null
  return <div ref={ref} {...rest} cmdk-separator="" role="separator" />
})

const CommandEmpty = React.forwardRef<HTMLDivElement, EmptyProps>(function CommandEmpty(props, ref) {
  const count = useCommandState((state) => state.filtered.count)
  if (count > 0) return null
  return <div ref={ref} {...props} cmdk-empty="" role="presentation" />
})

const CommandLoading = React.forwardRef<HTMLDivElement, LoadingProps>(function CommandLoading(props, ref) {
  const { progress, label = "Loading...", children, ...rest } = props
  return (
    <div ref={ref} aria-label={label} {...rest} cmdk-loading="" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
      <div aria-hidden>{children}</div>
    </div>
  )
})

const Command = Object.assign(CommandRoot, {
  List: CommandList,
  Item: CommandItem,
  Input: CommandInput,
  Group: CommandGroup,
  Separator: CommandSeparator,
  Dialog: CommandDialog,
  Empty: CommandEmpty,
  Loading: CommandLoading,
})

export { defaultFilter, useCommandState } from "./state.js"
export type { CommandFilter, State as CommandState } from "./state.js"
export {
  Command, CommandRoot, CommandList, CommandItem, CommandInput, CommandGroup,
  CommandSeparator, CommandDialog, CommandEmpty, CommandLoading,
}
