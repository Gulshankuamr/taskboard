export function generateGroupTasks(members: string[], duration: number, groupId: string) {
  const tasks = []
  const startDate = new Date()

  // Generate tasks for each day of the duration
  for (let dayIndex = 0; dayIndex < duration; dayIndex++) {
    const currentDate = new Date(startDate)
    currentDate.setDate(startDate.getDate() + dayIndex)

    // Rotate members for each day to distribute tasks evenly
    const memberIndex = dayIndex % members.length
    const assignedMember = members[memberIndex]

    const task = {
      id: `${groupId}_day_${dayIndex + 1}`,
      date: currentDate.toISOString().split("T")[0], // YYYY-MM-DD format
      day: currentDate.toLocaleDateString("en-US", { weekday: "long" }),
      memberName: assignedMember,
      taskName: `Daily Task - Day ${dayIndex + 1}`,
      status: "pending" as const,
    }

    tasks.push(task)
  }

  return tasks
}

// Helper function to get tasks for a specific date
export function getTasksForDate(tasks: any[], date: string) {
  return tasks.filter((task) => task.date === date)
}

// Helper function to get tasks for a specific member
export function getTasksForMember(tasks: any[], memberName: string) {
  return tasks.filter((task) => task.memberName === memberName)
}

// Helper function to calculate completion percentage
export function calculateCompletionPercentage(tasks: any[]) {
  if (tasks.length === 0) return 0
  const completedTasks = tasks.filter((task) => task.status === "done")
  return Math.round((completedTasks.length / tasks.length) * 100)
}
