import React from "react"
import { createRoot } from "react-dom/client"
import { Command, useCommandState } from "cmdk-rnbase"

function Selection() {
  const selection = useCommandState((state) => state.value)
  return <span data-selection>{selection}</span>
}

function Palette({ activate }) {
  return (
    <>
      <Command.Input placeholder="Find a command…" />
      <Command.List aria-label="Commands">
        <Command.Empty>No matching commands.</Command.Empty>
        <Command.Group heading="Editing">
          <Command.Item onSelect={activate}>Editor</Command.Item>
          <Command.Item onSelect={activate} value="rename" keywords={["edit"]}>Rename</Command.Item>
          <Command.Item disabled>Edit</Command.Item>
        </Command.Group>
        <Command.Separator />
        <Command.Group heading="Navigation">
          <Command.Item onSelect={activate}>Open preferences</Command.Item>
          <Command.Item onSelect={activate}>Find editor</Command.Item>
        </Command.Group>
        <Command.Item onSelect={activate}>Close editor</Command.Item>
        {Array.from({ length: 12 }, (_, index) => (
          <Command.Item key={index} onSelect={activate}>{`Action ${index + 1}`}</Command.Item>
        ))}
      </Command.List>
      <Selection />
    </>
  )
}

function App() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState("")
  const opener = React.useRef(null)
  const activate = (value) => {
    setLast(value)
    setOpen(false)
  }
  return (
    <>
      <h1>Command palette</h1>
      <button ref={opener} onClick={() => setOpen(true)}>Open palette</button>
      <p role="status">{last && `Ran ${last}`}</p>
      <Command label="Inline command search" loop><Palette activate={activate} /></Command>
      <Command.Dialog label="Command dialog" open={open} onOpenChange={setOpen} popupProps={{ finalFocus: opener }}>
        <Palette activate={activate} />
      </Command.Dialog>
    </>
  )
}

createRoot(document.getElementById("app")).render(<App />)
