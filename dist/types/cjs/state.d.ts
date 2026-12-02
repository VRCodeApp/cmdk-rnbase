import * as React from "react";
export type CommandFilter = (value: string, search: string, keywords?: string[]) => number;
export interface CommandOptions {
    label?: string;
    shouldFilter?: boolean;
    filter?: CommandFilter;
    defaultValue?: string;
    value?: string;
    onValueChange?: (value: string) => void;
    loop?: boolean;
    disablePointerSelection?: boolean;
    vimBindings?: boolean;
}
export interface ItemOptions {
    value?: string;
    keywords?: string[];
    disabled?: boolean;
    forceMount?: boolean;
    onSelect?: (value: string) => void;
}
export interface GroupOptions {
    heading?: React.ReactNode;
    value?: string;
    forceMount?: boolean;
}
export interface InputOptions {
    value?: string;
    defaultValue?: string;
    onValueChange?: (search: string) => void;
}
interface Entry {
    id: string;
    value: string;
    path: string;
    group?: string;
    keywords?: string[];
    disabled?: boolean;
    forceMount?: boolean;
    activate: () => void;
}
interface Rank {
    score: number;
    grouped: boolean;
}
export interface State {
    search: string;
    value: string;
    selectedItemId?: string;
    filtered: {
        count: number;
        items: ReadonlyMap<string, number>;
        groups: ReadonlySet<string>;
    };
}
interface Snapshot extends State {
    ranks: ReadonlyMap<string, Rank>;
    filtering: boolean;
}
interface KeyEvent {
    key: string;
    altKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
}
export declare const defaultFilter: CommandFilter;
declare function createStore(initial: CommandOptions): {
    subscribe(listener: () => void): () => void;
    snapshot: () => Snapshot;
    mount(): () => void;
    configure(next: CommandOptions): void;
    setSearch(next: string): void;
    setItem(entry: Entry): void;
    deleteItem(id: string): void;
    pointerSelect(next: string): void;
    select: (next: string) => void;
    keyDown(event: KeyEvent): boolean;
};
interface CommandContext {
    store: ReturnType<typeof createStore>;
    label?: string;
    inputId: string;
    listId: string;
}
export declare const Context: React.Context<CommandContext | null>;
export declare const GroupContext: React.Context<{
    id: string;
    forceMount?: boolean;
} | null>;
export declare function useCommand(): CommandContext;
export declare function useCommandRoot(options: CommandOptions): {
    store: {
        subscribe(listener: () => void): () => void;
        snapshot: () => Snapshot;
        mount(): () => void;
        configure(next: CommandOptions): void;
        setSearch(next: string): void;
        setItem(entry: Entry): void;
        deleteItem(id: string): void;
        pointerSelect(next: string): void;
        select: (next: string) => void;
        keyDown(event: KeyEvent): boolean;
    };
    label: string | undefined;
    inputId: string;
    listId: string;
};
export declare function useCommandState<T>(selector: (state: State) => T): T;
export declare function textFromChildren(children: React.ReactNode): string;
export declare function useItem(options: ItemOptions, children: React.ReactNode, inferred?: string): {
    id: string;
    value: string;
    visible: boolean;
    selected: boolean;
    pointerSelect: () => void;
    select: () => void;
};
export declare function useGroup(forceMount?: boolean): {
    context: {
        id: string;
        forceMount: boolean | undefined;
    };
    visible: boolean;
};
export declare function useInput({ value, defaultValue, onValueChange }: InputOptions): {
    search: string;
    change: (next: string) => void;
};
export declare function OrderedChildren({ children, root }: {
    children?: React.ReactNode;
    root?: boolean;
}): React.JSX.Element[];
export type ItemNodes<T> = Map<string, React.RefObject<T | null>>;
export declare function useItemRef<T>(id: string, nodes: ItemNodes<T> | null, ref: React.Ref<T>): {
    inner: React.RefObject<T | null>;
    ref: (node: T | null) => (() => void) | undefined;
};
export {};
