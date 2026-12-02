import * as React from "react";
import { ScrollView, View } from "react-native";
import type { PressableProps, ScrollViewProps, StyleProp, ViewProps, ViewStyle } from "react-native";
import { Autocomplete } from "@rnbase-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@rnbase-ui/react/dialog";
import type { CommandOptions, GroupOptions, InputOptions, ItemOptions } from "./state.js";
type ViewRef = React.ComponentRef<typeof View>;
type ListRef = React.ComponentRef<typeof ScrollView>;
type InputRef = React.ComponentRef<typeof Autocomplete.Input>;
type NativeInputProps = React.ComponentPropsWithoutRef<typeof Autocomplete.Input>;
type Part<Instance, Props> = React.ForwardRefExoticComponent<React.PropsWithoutRef<Props> & React.RefAttributes<Instance>>;
type KeyEvent = Parameters<NonNullable<NativeInputProps["onKeyDown"]>>[0] & {
    key: string;
    keyCode?: number;
    altKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
};
export type CommandProps = ViewProps & CommandOptions;
export type ItemState = {
    pressed: boolean;
    disabled: boolean;
    selected: boolean;
};
export type ItemProps = Omit<PressableProps, "style" | "children"> & ItemOptions & {
    style?: StyleProp<ViewStyle> | ((state: ItemState) => StyleProp<ViewStyle>);
    children?: React.ReactNode | ((state: ItemState) => React.ReactNode);
};
export type GroupProps = ViewProps & GroupOptions;
export type InputProps = Omit<NativeInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "onKeyDown"> & InputOptions & {
    onKeyDown?: (event: KeyEvent) => void;
};
export type ListProps = ScrollViewProps & {
    label?: string;
};
export type SeparatorProps = ViewProps & {
    alwaysRender?: boolean;
};
export type EmptyProps = ViewProps;
export type LoadingProps = ViewProps & {
    progress?: number;
    label?: string;
};
export type DialogProps = CommandProps & Omit<BaseDialog.Root.Props, "children"> & {
    overlayClassName?: string;
    contentClassName?: string;
    container?: BaseDialog.Portal.Props["container"];
    popupProps?: Omit<BaseDialog.Popup.Props, "children">;
    backdropProps?: Omit<BaseDialog.Backdrop.Props, "children">;
};
declare const CommandRoot: Part<ViewRef, CommandProps>;
declare const CommandInput: Part<InputRef, InputProps>;
declare const CommandItem: Part<ViewRef, ItemProps>;
declare const CommandGroup: Part<ViewRef, GroupProps>;
declare const CommandList: Part<ListRef, ListProps>;
declare const CommandDialog: Part<ViewRef, DialogProps>;
declare const CommandSeparator: Part<ViewRef, SeparatorProps>;
declare const CommandEmpty: Part<ViewRef, EmptyProps>;
declare const CommandLoading: Part<ViewRef, LoadingProps>;
declare const Command: typeof CommandRoot & {
    List: typeof CommandList;
    Item: typeof CommandItem;
    Input: typeof CommandInput;
    Group: typeof CommandGroup;
    Separator: typeof CommandSeparator;
    Dialog: typeof CommandDialog;
    Empty: typeof CommandEmpty;
    Loading: typeof CommandLoading;
};
export { defaultFilter, useCommandState } from "./state.js";
export type { CommandFilter, State as CommandState } from "./state.js";
export { Command, CommandRoot, CommandList, CommandItem, CommandInput, CommandGroup, CommandSeparator, CommandDialog, CommandEmpty, CommandLoading, };
