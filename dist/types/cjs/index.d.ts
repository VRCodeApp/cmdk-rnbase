import * as React from "react";
import { Dialog as BaseDialog } from "@rnbase-ui/react/dialog";
import type { CommandOptions, GroupOptions, InputOptions, ItemOptions } from "./state.js";
type DivProps = React.ComponentPropsWithoutRef<"div">;
export type CommandProps = DivProps & CommandOptions;
export type ItemProps = Omit<DivProps, "onSelect"> & ItemOptions;
export type GroupProps = DivProps & GroupOptions;
export type InputProps = Omit<React.ComponentPropsWithoutRef<"input">, "value" | "defaultValue" | "type" | "onChange"> & InputOptions;
export type ListProps = DivProps & {
    label?: string;
};
export type SeparatorProps = DivProps & {
    alwaysRender?: boolean;
};
export type EmptyProps = DivProps;
export type LoadingProps = DivProps & {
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
declare const CommandRoot: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & CommandOptions & React.RefAttributes<HTMLDivElement>>;
declare const CommandInput: React.ForwardRefExoticComponent<Omit<Omit<React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>, "ref">, "defaultValue" | "onChange" | "type" | "value"> & InputOptions & React.RefAttributes<HTMLInputElement>>;
declare const CommandItem: React.ForwardRefExoticComponent<Omit<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">, "onSelect"> & ItemOptions & React.RefAttributes<HTMLDivElement>>;
declare const CommandGroup: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & GroupOptions & React.RefAttributes<HTMLDivElement>>;
declare const CommandList: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    label?: string;
} & React.RefAttributes<HTMLDivElement>>;
declare const CommandDialog: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & CommandOptions & Omit<BaseDialog.Root.Props<unknown>, "children"> & {
    overlayClassName?: string;
    contentClassName?: string;
    container?: BaseDialog.Portal.Props["container"];
    popupProps?: Omit<BaseDialog.Popup.Props, "children">;
    backdropProps?: Omit<BaseDialog.Backdrop.Props, "children">;
} & React.RefAttributes<HTMLDivElement>>;
declare const CommandSeparator: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    alwaysRender?: boolean;
} & React.RefAttributes<HTMLDivElement>>;
declare const CommandEmpty: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
declare const CommandLoading: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
    progress?: number;
    label?: string;
} & React.RefAttributes<HTMLDivElement>>;
declare const Command: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & CommandOptions & React.RefAttributes<HTMLDivElement>> & {
    List: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
        label?: string;
    } & React.RefAttributes<HTMLDivElement>>;
    Item: React.ForwardRefExoticComponent<Omit<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">, "onSelect"> & ItemOptions & React.RefAttributes<HTMLDivElement>>;
    Input: React.ForwardRefExoticComponent<Omit<Omit<React.DetailedHTMLProps<React.InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>, "ref">, "defaultValue" | "onChange" | "type" | "value"> & InputOptions & React.RefAttributes<HTMLInputElement>>;
    Group: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & GroupOptions & React.RefAttributes<HTMLDivElement>>;
    Separator: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
        alwaysRender?: boolean;
    } & React.RefAttributes<HTMLDivElement>>;
    Dialog: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & CommandOptions & Omit<BaseDialog.Root.Props<unknown>, "children"> & {
        overlayClassName?: string;
        contentClassName?: string;
        container?: BaseDialog.Portal.Props["container"];
        popupProps?: Omit<BaseDialog.Popup.Props, "children">;
        backdropProps?: Omit<BaseDialog.Backdrop.Props, "children">;
    } & React.RefAttributes<HTMLDivElement>>;
    Empty: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & React.RefAttributes<HTMLDivElement>>;
    Loading: React.ForwardRefExoticComponent<Omit<React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref"> & {
        progress?: number;
        label?: string;
    } & React.RefAttributes<HTMLDivElement>>;
};
export { defaultFilter, useCommandState } from "./state.js";
export type { CommandFilter, State as CommandState } from "./state.js";
export { Command, CommandRoot, CommandList, CommandItem, CommandInput, CommandGroup, CommandSeparator, CommandDialog, CommandEmpty, CommandLoading, };
