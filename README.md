# cmdk-rnbase

A composable, unstyled command palette for React Native and React DOM. The palette uses [RNBase UI](https://github.com/VRCodeApp/rnbase-ui) for its dialog and native input, and retains the ranking and command API from [cmdk-base](https://github.com/borabaloglu/cmdk-base) and [cmdk](https://github.com/pacocoursey/cmdk).

## Install

```sh
npm install cmdk-rnbase
```

Native apps should also install `@rnbase-ui/react@0.1.0` directly to autolink the Android hardware-key module.

### Install from a pinned commit

Use the full commit SHA of the cmdk-rnbase revision you want to install. The source archive includes the built web and native entries. Both the archive and the package lock can record an immutable commit.

```sh
npm install "https://codeload.github.com/VRCodeApp/cmdk-rnbase/tar.gz/<full-commit-sha>" @rnbase-ui/react@0.1.0
```

Bun accepts the same URL and peer version with `bun add`. The native entry supports React Native 0.88 and above and exposes its types under TypeScript's `react-native` custom condition. The web entry supports React and React DOM 18 and 19.

## Usage

```tsx
import { Command } from "cmdk-rnbase"

export function CommandMenu({ onCommand }: { onCommand: (value: string) => void }) {
  return (
    <Command label="Commands" loop>
      <Command.Input placeholder="Find a command…" />
      <Command.List label="Results" style={{ maxHeight: 240 }}>
        <Command.Empty>No matching commands.</Command.Empty>
        <Command.Group heading="Navigation">
          <Command.Item value="home" keywords={["main", "start"]} onSelect={onCommand}>
            Go home
          </Command.Item>
          <Command.Item value="help" onSelect={onCommand}>Open help</Command.Item>
        </Command.Group>
      </Command.List>
    </Command>
  )
}
```

- `Command` controls the highlighted value via `value` or `defaultValue` and `onValueChange`. `Command.Input` controls the independent search query with the same prop names. `useCommandState(selector)` reads both inside the palette.
- `Command.Item` accepts a unique `value`, optional `keywords`, `disabled`, `forceMount`, and `onSelect`. Provide an explicit value for custom content that produces its text internally or uses a render function. An item can be highlighted by navigation, and a press or Enter activates it.
- Children and fragments can compose items and groups freely. Each direct child of a list or group is one sortable block. An opaque wrapper that returns multiple items moves as a block. Pass sibling items or fragments of items for individually ranked results.
- `Command.Group` supports `heading` and `forceMount`. When there is a query, ungrouped command entries come first. Groups and items within each group are ordered by match score, with source order breaking ties. Use `shouldFilter={false}` to filter and order items yourself, or provide a custom `filter(value, search, keywords)`. `defaultFilter` exposes the original cmdk score.
- `Command.Separator` is shown before searching or with `alwaysRender`. `Command.Empty` is shown when filtering leaves no results. Use `Command.Loading` while fetching asynchronous results.
- `Command.Dialog` accepts `open`, `defaultOpen`, `onOpenChange`, and RNBase Dialog configuration. Use `popupProps` and `backdropProps` for styling and focus settings. On native, mount an RNBase `PortalHost` if the app needs a specific portal destination.

On web, the parts forward DOM refs and attributes. Style them with `[cmdk-*]` selectors and `[data-selected="true"]`. `Command.List` exposes the content height as `--cmdk-list-height`. Press Arrow keys, Home/End, or Ctrl+N/J/P/K to navigate, or Alt+Arrow to move between groups. Enter activates the highlighted choice. Escape dismisses a dialog.

On native, refs expose the native View, TextInput, or ScrollView. Set a height or maximum height on the list to scroll within it. Item styles and render functions receive `pressed`, `selected`, and `disabled`. A tap or the search input's submit action activates a command. Navigation responds to the hardware key events supported by RNBase and the platform. On Android, install the RNBase native module for hardware Arrow and D-pad navigation.

## Development

Run `npm ci`, `npm run check`, and `npm test`. Run `npm run dev` for the generic browser fixture. `npm pack` rebuilds the package before packing. Include the regenerated `dist` when committing changes to published entry points so consumers can install a GitHub commit directly.

The MIT license includes the original copyright notices for Paco Coursey and Bora Baloğlu.
