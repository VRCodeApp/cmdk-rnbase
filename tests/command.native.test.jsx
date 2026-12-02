import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react-native"
import { BackHandler, Text } from "react-native"
import { Command, defaultFilter, useCommandState } from "cmdk-rnbase"

function CurrentValue() {
  const value = useCommandState((state) => state.value)
  return <Text testID="current">{value || "none"}</Text>
}

const options = () => screen.queryAllByRole("option").map((option) => option.props.accessibilityLabel)
const changeText = (input, text) => fireEvent(input, "change", { nativeEvent: { text } })

test("uses cmdk scoring and trimmed keywords to rank groups and select visible options", async () => {
  const select = jest.fn()
  await render(
    <Command label="Commands" loop>
      <Command.Input />
      <CurrentValue />
      <Command.List label="Actions" testID="actions">
        <Command.Empty>No results</Command.Empty>
        <Command.Group heading="Navigation">
          <Command.Item value="preference file" accessibilityLabel="Preference file">Preference file</Command.Item>
        </Command.Group>
        <>
          <Command.Group heading="Editing">
            <Command.Item keywords={["  edit  "]} value="rename" accessibilityLabel="Rename" onSelect={select}>Rename</Command.Item>
            <Command.Item accessibilityLabel="Edit" disabled>Edit</Command.Item>
          </Command.Group>
          <Command.Item value="Editor" accessibilityLabel="Editor" onSelect={select}><Text>Editor</Text></Command.Item>
        </>
      </Command.List>
    </Command>,
  )

  const input = screen.getByRole("combobox", { name: "Commands" })
  expect(screen.getByTestId("actions")).toHaveProp("accessibilityLabel", "Actions")
  expect(options()).toEqual(["Preference file", "Rename", "Edit", "Editor"])
  expect(screen.getByTestId("current")).toHaveTextContent("preference file")
  expect(defaultFilter("rename", "edit", ["edit"])).toBeGreaterThan(0)
  await changeText(input, "edit")
  expect(options()).toEqual(["Editor", "Edit", "Rename"])
  expect(screen.getByRole("option", { name: "Editor", selected: true })).toBeTruthy()
  await fireEvent(input, "keyPress", { nativeEvent: { key: "ArrowDown" } })
  expect(screen.getByRole("option", { name: "Rename", selected: true })).toBeTruthy()
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "edit" } })
  expect(select).toHaveBeenCalledTimes(1)
  expect(select).toHaveBeenLastCalledWith("rename")
  await fireEvent(input, "keyPress", { nativeEvent: { key: "ArrowDown" } })
  expect(screen.getByRole("option", { name: "Editor", selected: true })).toBeTruthy()
  await fireEvent.press(screen.getByRole("option", { name: "Editor" }))
  expect(select).toHaveBeenLastCalledWith("Editor")
  await changeText(input, "zzzz")
  expect(screen.getByText("No results")).toBeTruthy()
  expect(options()).toEqual([])
})

test("keeps controlled search and value until accepted and updates keyboard activation", async () => {
  const onSelect = jest.fn()
  const onValueChange = jest.fn()
  const onSearchChange = jest.fn()
  function Fixture({ value = "Beta", search = "" }) {
    return (
      <Command label="Commands" value={value} onValueChange={onValueChange}>
        <Command.Input value={search} onValueChange={onSearchChange} />
        <CurrentValue />
        <Command.List>
          <Command.Item accessibilityLabel="Alpha" onSelect={onSelect}>Alpha</Command.Item>
          <Command.Item accessibilityLabel="Beta" onSelect={onSelect}>Beta</Command.Item>
        </Command.List>
      </Command>
    )
  }

  const view = await render(<Fixture />)
  const input = screen.getByRole("combobox")
  await fireEvent(input, "keyPress", { nativeEvent: { key: "ArrowUp" } })
  expect(onValueChange).toHaveBeenLastCalledWith("Alpha")
  expect(screen.getByTestId("current")).toHaveTextContent("Beta")
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "" } })
  expect(onSelect).toHaveBeenLastCalledWith("Beta")
  await changeText(input, "alpha")
  expect(onSearchChange).toHaveBeenLastCalledWith("alpha")
  expect(options()).toEqual(["Alpha", "Beta"])
  await view.rerender(<Fixture value="Alpha" search="alpha" />)
  expect(options()).toEqual(["Alpha"])
  expect(screen.getByRole("option", { name: "Alpha", selected: true })).toBeTruthy()
})

test("reorders keyed groups by their best score and follows that order on the keyboard", async () => {
  const select = jest.fn()
  await render(
    <Command label="Commands" filter={(value) => ({ Alpha: 0.25, Beta: 0.5, Bravo: 1 }[value] ?? 0)}>
      <Command.Input />
      <Command.List>
        <Command.Group heading="A"><Command.Item accessibilityLabel="Alpha" onSelect={select}>Alpha</Command.Item></Command.Group>
        <Command.Group heading="B">
          <Command.Item accessibilityLabel="Beta" onSelect={select}>Beta</Command.Item>
          <Command.Item accessibilityLabel="Bravo" onSelect={select}>Bravo</Command.Item>
        </Command.Group>
      </Command.List>
    </Command>,
  )
  const input = screen.getByRole("combobox")
  expect(options()).toEqual(["Alpha", "Beta", "Bravo"])
  await changeText(input, "match")
  expect(options()).toEqual(["Bravo", "Beta", "Alpha"])
  await fireEvent(input, "keyPress", { nativeEvent: { key: "ArrowDown" } })
  await fireEvent(input, "submitEditing", { nativeEvent: { text: "match" } })
  expect(select).toHaveBeenCalledWith("Beta")
  await changeText(input, "")
  expect(options()).toEqual(["Alpha", "Beta", "Bravo"])
})

test("preserves a matching default selection on mount and emits no selection change on teardown", async () => {
  const onValueChange = jest.fn()
  const view = await render(
    <Command label="Commands" defaultValue="Beta" onValueChange={onValueChange}>
      <Command.Input defaultValue="match" />
      <CurrentValue />
      <Command.List>
        <Command.Item keywords={["match"]}>Alpha</Command.Item>
        <Command.Item keywords={["match"]}>Beta</Command.Item>
      </Command.List>
    </Command>,
  )
  expect(screen.getByTestId("current")).toHaveTextContent("Beta")
  await view.unmount()
  expect(onValueChange).not.toHaveBeenCalled()
})

test("keeps force-mounted items and reacts to keyword and collection changes", async () => {
  function Item({ keywords }) {
    return <Command.Item value="open" keywords={keywords} accessibilityLabel="Open">Open</Command.Item>
  }

  function Fixture({ keywords = ["start"], show = true, shouldFilter = true }) {
    return (
      <Command label="Commands" defaultValue="open" shouldFilter={shouldFilter}>
        <Command.Input defaultValue="start" />
        <CurrentValue />
        <Command.List>
          <Command.Group heading="Always" forceMount>
            <Command.Item accessibilityLabel="Close">Close</Command.Item>
          </Command.Group>
          {show && <Item keywords={keywords} />}
        </Command.List>
      </Command>
    )
  }

  const view = await render(<Fixture />)
  expect(options()).toEqual(["Open", "Close"])
  await view.rerender(<Fixture keywords={["launch"]} />)
  expect(options()).toEqual(["Close"])
  expect(screen.getByTestId("current")).toHaveTextContent("Close")
  await view.rerender(<Fixture keywords={["launch"]} shouldFilter={false} />)
  expect(options()).toEqual(["Close", "Open"])
  await view.rerender(<Fixture show={false} />)
  expect(options()).toEqual(["Close"])
})

test("uses the native Base UI dialog and handles a dismiss request", async () => {
  const dismiss = jest.spyOn(BackHandler, "addEventListener")
  const onOpenChange = jest.fn()
  const view = await render(
    <Command.Dialog label="Command dialog" defaultOpen onOpenChange={onOpenChange}>
      <Command.Input />
      <Command.List><Command.Item>Open</Command.Item></Command.List>
    </Command.Dialog>,
  )
  expect(screen.getByRole("combobox", { name: "Command dialog" })).toBeTruthy()
  const backHandler = dismiss.mock.calls.findLast(([event]) => event === "hardwareBackPress")?.[1]
  expect(backHandler).toBeDefined()
  await fireEvent(screen.getByRole("combobox"), "blur")
  await act(() => { backHandler() })
  expect(onOpenChange).toHaveBeenCalledWith(false, expect.any(Object))
  await view.unmount()
  dismiss.mockRestore()
})
