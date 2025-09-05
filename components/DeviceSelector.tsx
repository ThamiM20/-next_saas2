"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { Command } from "cmdk"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import * as Popover from "@radix-ui/react-popover"

type Device = {
  value: string
  label: string
}

const devices: Device[] = [
  {
    value: "iphone15",
    label: "iPhone 15",
  },
  {
    value: "samsungS24Ultra",
    label: "Samsung Galaxy S24 Ultra",
  },
  {
    value: "pixel8Pro",
    label: "Google Pixel 8 Pro",
  },
  {
    value: "ipad",
    label: "iPad Pro",
  },
  {
    value: "macbookPro16",
    label: "MacBook Pro 16\"",
  },
  {
    value: "surfacePro",
    label: "Microsoft Surface Pro",
  },
  {
    value: "desktop",
    label: "Desktop (Generic)",
  },
]

interface DeviceSelectorProps {
  onSelectionChange?: (devices: Device[]) => void
  defaultValue?: string[]
}

export function DeviceSelector({ onSelectionChange, defaultValue = [] }: DeviceSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const [selectedDevices, setSelectedDevices] = React.useState<string[]>(defaultValue)

  const handleSelect = (deviceValue: string) => {
    const newSelectedDevices = selectedDevices.includes(deviceValue)
      ? selectedDevices.filter((v) => v !== deviceValue)
      : [...selectedDevices, deviceValue]

    setSelectedDevices(newSelectedDevices)
    
    if (onSelectionChange) {
      const selectedDeviceObjects = devices.filter(device => 
        newSelectedDevices.includes(device.value)
      )
      onSelectionChange(selectedDeviceObjects)
    }
  }

  const selectedLabels = devices
    .filter(device => selectedDevices.includes(device.value))
    .map(device => device.label)
    .join(", ")

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[300px] justify-between"
        >
          {selectedLabels || "Select devices..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </Popover.Trigger>
      <Popover.Content className="w-[300px] p-0">
        <Command>
          <Command.Input placeholder="Search devices..." className="h-9" />
          <Command.Empty>No device found.</Command.Empty>
          <Command.List>
            <Command.Group>
              {devices.map((device) => (
                <Command.Item
                  key={device.value}
                  value={device.value}
                  onSelect={handleSelect}
                  className="flex items-center px-2 py-1.5 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground cursor-pointer"
                >
                  <div className="flex items-center">
                    <div
                      className={cn(
                        "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                        selectedDevices.includes(device.value)
                          ? "bg-primary text-primary-foreground"
                          : "opacity-50 [&_svg]:invisible"
                      )}
                    >
                      <Check className={cn("h-4 w-4")} />
                    </div>
                    {device.label}
                  </div>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </Popover.Content>
    </Popover.Root>
  )
}
