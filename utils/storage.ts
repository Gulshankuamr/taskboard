export const saveData = (key: string, value: any) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, JSON.stringify(value))
  }
}

export const getData = (key: string) => {
  if (typeof window !== "undefined") {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : null
  }
  return null
}

export const updateData = (key: string, newValue: any) => {
  saveData(key, newValue)
}

// Data structure interfaces
export interface Task {
  id: string
  date: string
  day: string
  memberName: string
  taskName: string
  status: "done" | "pending"
}

export interface Group {
  id: string
  name: string
  members: string[]
  duration: number
  createdAt: string
  tasks: Task[]
}

// Storage keys
export const STORAGE_KEYS = {
  GROUPS: "taskloop_groups",
  CURRENT_GROUP: "taskloop_current_group",
}
