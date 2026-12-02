// Forked from cmdk-base and cmdk. See LICENSE.
"use client"

import * as React from "react"
import { Pressable, ScrollView, Text, View } from "react-native"
import type { PressableProps, ScrollViewProps, StyleProp, ViewProps, ViewStyle } from "react-native"
import { Autocomplete } from "@rnbase-ui/react/autocomplete"
import { Dialog as BaseDialog } from "@rnbase-ui/react/dialog"
import {
  Context, GroupContext, OrderedChildren, useCommand, useCommandRoot, useCommandState,
  useGroup, useInput, useItem, useItemRef,
} from "./state.js"
import type { CommandOptions, GroupOptions, InputOptions, ItemNodes, ItemOptions } from "./state.js"

type ViewRef = React.ComponentRef<typeof View>
type ListRef = React.ComponentRef<typeof ScrollView>
type InputRef = React.ComponentRef<typeof Autocomplete.Input>
type NativeInputProps = React.ComponentPropsWithoutRef<typeof Autocomplete.Input>
type Part<Instance, Props> = React.ForwardRefExoticComponent<React.PropsWithoutRef<Props> & React.RefAttributes<Instance>>
type KeyEvent = Parameters<NonNullable<NativeInputProps["onKeyDown"]>>[0] & {
  key: string
  keyCode?: number
  altKey?: boolean
  ctrlKey?: boolean
  metaKey?: boolean
}

export type CommandProps = ViewProps & CommandOptions
export type ItemState = { pressed: boolean; disabled: boolean; selected: boolean }
export type ItemProps = Omit<PressableProps, "style" | "children"> & ItemOptions & {
  style?: StyleProp<ViewStyle> | ((state: ItemState) => StyleProp<ViewStyle>)
  children?: React.ReactNode | ((state: ItemState) => React.ReactNode)
}
export type GroupProps = ViewProps & GroupOptions
export type InputProps = Omit<NativeInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "onKeyDown"> &
  InputOptions & { onKeyDown?: (event: KeyEvent) => void }
export type ListProps = ScrollViewProps & { label?: string }
export type SeparatorProps = ViewProps & { alwaysRender?: boolean }
export type EmptyProps = ViewProps
export type LoadingProps = ViewProps & { progress?: number; label?: string }
export type DialogProps = CommandProps & Omit<BaseDialog.Root.Props, "children"> & {
  overlayClassName?: string
  contentClassName?: string
  container?: BaseDialog.Portal.Props["container"]
  popupProps?: Omit<BaseDialog.Popup.Props, "children">
  backdropProps?: Omit<BaseDialog.Backdrop.Props, "children">
}

const ListNodes = React.createContext<ItemNodes<ViewRef> | null>(null)

function nativeText(children: React.ReactNode): React.ReactNode {
  if (typeof children === "string" || typeof children === "number" || typeof children === "bigint") {
    return <Text>{String(children)}</Text>
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(children) && children.type === React.Fragment) {
    return nativeText(children.props.children)
  }
  if (Array.isArray(children)) return React.Children.map(children, nativeText)
  return children
}

const CommandRoot: Part<ViewRef, CommandProps> = React.forwardRef(function CommandRoot(props, ref) {
  const {
    label, shouldFilter, filter, defaultValue, value, onValueChange, loop, disablePointerSelection,
    vimBindings, children, ...rest
  } = props
  const context = useCommandRoot({
    label: label ?? props.accessibilityLabel, shouldFilter, filter, defaultValue, value, onValueChange,
    loop, disablePointerSelection, vimBindings,
  })

  return (
    <View ref={ref} {...rest}>
      <Context.Provider value={context}>{children}</Context.Provider>
    </View>
  )
})

const CommandInput: Part<InputRef, InputProps> = React.forwardRef(function CommandInput(props, ref) {
  const { value, defaultValue, onValueChange, onKeyDown, ...rest } = props
  const input = useInput({ value, defaultValue, onValueChange })
  const { store, label, inputId, listId } = useCommand()
  const selected = useCommandState((state) => state.selectedItemId)

  return (
    <Autocomplete.Root inline open mode="none" value={input.search} onValueChange={input.change}>
      <Autocomplete.Input
        autoCorrect={false}
        accessibilityLabel={label}
        {...rest}
        id={inputId}
        ref={ref}
        aria-controls={listId}
        aria-activedescendant={selected}
        onKeyDown={(event) => {
          const keyEvent = event as KeyEvent
          onKeyDown?.(keyEvent)
          if (keyEvent.defaultPrevented || keyEvent.nativeEvent.isComposing || keyEvent.keyCode === 229) return
          if (keyEvent.key && store.keyDown(keyEvent)) {
            keyEvent.preventDefault()
            keyEvent.preventBaseUIHandler()
          }
        }}
      />
    </Autocomplete.Root>
  )
})

const CommandItem: Part<ViewRef, ItemProps> = React.forwardRef(function CommandItem(props, ref) {
  const { value, keywords, forceMount, disabled, onSelect, children, onPress, onHoverIn, style, ...rest } = props
  const item = useItem({ value, keywords, forceMount, disabled, onSelect }, typeof children === "function" ? undefined : children)
  const node = useItemRef(item.id, React.useContext(ListNodes), ref)

  if (!item.visible) return null
  const state = (pressed: boolean) => ({ pressed, selected: item.selected, disabled: Boolean(disabled) })
  return (
    <Pressable
      {...rest}
      ref={node.ref}
      collapsable={false}
      nativeID={item.id}
      role="option"
      disabled={disabled}
      accessibilityState={{ ...props.accessibilityState, disabled: Boolean(disabled), selected: item.selected }}
      style={typeof style === "function" ? ({ pressed }) => style(state(pressed)) : style}
      onHoverIn={(event) => {
        onHoverIn?.(event)
        if (!event.defaultPrevented) item.pointerSelect()
      }}
      onPress={(event) => {
        onPress?.(event)
        if (!event.defaultPrevented) item.select()
      }}
    >
      {typeof children === "function" ? ({ pressed }) => nativeText(children(state(pressed))) : nativeText(children)}
    </Pressable>
  )
})

const CommandGroup: Part<ViewRef, GroupProps> = React.forwardRef(function CommandGroup(props, ref) {
  const { heading, value, forceMount, children, style, ...rest } = props
  const group = useGroup(forceMount)

  return (
    <View
      ref={ref}
      {...rest}
      accessibilityElementsHidden={props.accessibilityElementsHidden || !group.visible}
      importantForAccessibility={!group.visible ? "no-hide-descendants" : props.importantForAccessibility}
      style={[style, !group.visible && { display: "none" }]}
    >
      {heading != null && (typeof heading === "string" || typeof heading === "number"
        ? <Text accessibilityRole="header">{heading}</Text>
        : <View>{nativeText(heading)}</View>)}
      <GroupContext.Provider value={group.context}>
        <OrderedChildren>{children}</OrderedChildren>
      </GroupContext.Provider>
    </View>
  )
})

const CommandList: Part<ListRef, ListProps> = React.forwardRef(function CommandList(props, ref) {
  const { children, label = "Suggestions", onContentSizeChange, onLayout, onScroll, ...rest } = props
  const list = useItemRef<ListRef>("", null, ref)
  const content = React.useRef<ViewRef>(null)
  const metrics = React.useRef({ height: 0, offset: 0, revision: 0 })
  const [nodes] = React.useState<ItemNodes<ViewRef>>(() => new Map())
  const { listId } = useCommand()
  const state = useCommandState((snapshot) => snapshot)

  const reveal = React.useCallback(() => {
    const viewport = list.inner.current
    const container = content.current
    const item = state.selectedItemId && nodes.get(state.selectedItemId)?.current
    const revision = ++metrics.current.revision
    if (!viewport || !container || !item || !metrics.current.height) return

    item.measureLayout(container, (_x, y, _width, height) => {
      const { offset, height: viewportHeight } = metrics.current
      if (revision !== metrics.current.revision || viewport !== list.inner.current) return
      if (y < offset || y + height > offset + viewportHeight) {
        const current = Math.max(0, y < offset ? y : y + height - viewportHeight)
        metrics.current.offset = current
        viewport.scrollTo({ y: current, animated: false })
      }
    }, () => {})
  }, [list.inner, nodes, state])

  React.useLayoutEffect(() => {
    reveal()
    return () => { metrics.current.revision++ }
  }, [reveal])

  return (
    <ScrollView
      ref={list.ref}
      keyboardShouldPersistTaps="handled"
      accessibilityLabel={label}
      scrollEventThrottle={16}
      {...rest}
      nativeID={listId}
      role="list"
      onLayout={(event) => {
        metrics.current.height = event.nativeEvent.layout.height
        reveal()
        onLayout?.(event)
      }}
      onContentSizeChange={(width, height) => {
        reveal()
        onContentSizeChange?.(width, height)
      }}
      onScroll={(event) => {
        metrics.current.offset = event.nativeEvent.contentOffset.y
        onScroll?.(event)
      }}
    >
      <View collapsable={false} ref={content}>
        <ListNodes.Provider value={nodes}>
          <OrderedChildren root>{children}</OrderedChildren>
        </ListNodes.Provider>
      </View>
    </ScrollView>
  )
})

const CommandDialog: Part<ViewRef, DialogProps> = React.forwardRef(function CommandDialog(props, ref) {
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
        <BaseDialog.Backdrop className={overlayClassName} {...backdropProps} />
        <BaseDialog.Popup aria-label={props.label ?? props.accessibilityLabel} className={contentClassName} {...popupProps}>
          <CommandRoot ref={ref} {...commandProps} />
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
})

const CommandSeparator: Part<ViewRef, SeparatorProps> = React.forwardRef(function CommandSeparator(props, ref) {
  const { alwaysRender, children, ...rest } = props
  const search = useCommandState((state) => state.search)
  if (search && !alwaysRender) return null
  return <View ref={ref} {...rest} role="separator">{nativeText(children)}</View>
})

const CommandEmpty: Part<ViewRef, EmptyProps> = React.forwardRef(function CommandEmpty(props, ref) {
  const count = useCommandState((state) => state.filtered.count)
  if (count > 0) return null
  return <View ref={ref} accessibilityLiveRegion="polite" {...props}>{nativeText(props.children)}</View>
})

const CommandLoading: Part<ViewRef, LoadingProps> = React.forwardRef(function CommandLoading(props, ref) {
  const { progress, label = "Loading...", children, ...rest } = props
  return (
    <View
      ref={ref}
      accessibilityLabel={label}
      {...rest}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: progress }}
    >
      {nativeText(children)}
    </View>
  )
})

const Command: typeof CommandRoot & {
  List: typeof CommandList
  Item: typeof CommandItem
  Input: typeof CommandInput
  Group: typeof CommandGroup
  Separator: typeof CommandSeparator
  Dialog: typeof CommandDialog
  Empty: typeof CommandEmpty
  Loading: typeof CommandLoading
} = Object.assign(CommandRoot, {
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
