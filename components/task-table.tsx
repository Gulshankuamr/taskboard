"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Check, X, Edit2, Trash2, Search, Calendar, CheckCircle2, Clock } from "lucide-react"
import { useState } from "react"
import { saveData, getData, STORAGE_KEYS, type Group, type Task } from "@/utils/storage"
import { calculateCompletionPercentage } from "@/utils/task-generator"
import { useToast } from "@/hooks/use-toast"

interface TaskTableProps {
  group: Group
  onBack: () => void
}

export function TaskTable({ group, onBack }: TaskTableProps) {
  const [tasks, setTasks] = useState<Task[]>(group.tasks)
  const [searchTerm, setSearchTerm] = useState("")
  const [editingTask, setEditingTask] = useState<string | null>(null)
  const [editTaskName, setEditTaskName] = useState("")
  const [sortBy, setSortBy] = useState<"date" | "member" | "status">("date")
  const { toast } = useToast()

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter(
      (task) =>
        task.memberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.taskName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.day.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      switch (sortBy) {
        case "date":
          return new Date(a.date).getTime() - new Date(b.date).getTime()
        case "member":
          return a.memberName.localeCompare(b.memberName)
        case "status":
          return a.status === "done" ? 1 : -1
        default:
          return 0
      }
    })

  // Get today's tasks
  const today = new Date().toISOString().split("T")[0]
  const todaysTasks = tasks.filter((task) => task.date === today)
  const completionPercentage = calculateCompletionPercentage(tasks)

  const updateTasksInStorage = (updatedTasks: Task[]) => {
    const allGroups = getData(STORAGE_KEYS.GROUPS) || []
    const updatedGroups = allGroups.map((g: Group) => (g.id === group.id ? { ...g, tasks: updatedTasks } : g))
    saveData(STORAGE_KEYS.GROUPS, updatedGroups)
  }

  const toggleTaskStatus = (taskId: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, status: task.status === "done" ? "pending" : ("done" as const) } : task,
    )
    setTasks(updatedTasks)
    updateTasksInStorage(updatedTasks)

    const task = updatedTasks.find((t) => t.id === taskId)
    toast({
      title: task?.status === "done" ? "Task Completed!" : "Task Marked Pending",
      description: `${task?.taskName} has been updated.`,
    })
  }

  const startEditTask = (task: Task) => {
    setEditingTask(task.id)
    setEditTaskName(task.taskName)
  }

  const saveTaskEdit = (taskId: string) => {
    if (!editTaskName.trim()) return

    const updatedTasks = tasks.map((task) => (task.id === taskId ? { ...task, taskName: editTaskName.trim() } : task))
    setTasks(updatedTasks)
    updateTasksInStorage(updatedTasks)
    setEditingTask(null)
    setEditTaskName("")

    toast({
      title: "Task Updated",
      description: "Task name has been successfully updated.",
    })
  }

  const deleteTask = (taskId: string) => {
    const taskToDelete = tasks.find((t) => t.id === taskId)
    const updatedTasks = tasks.filter((task) => task.id !== taskId)
    setTasks(updatedTasks)
    updateTasksInStorage(updatedTasks)

    toast({
      title: "Task Deleted",
      description: `${taskToDelete?.taskName} has been successfully removed.`,
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/10 mr-4 focus-ring">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-3xl font-serif font-bold text-white">{group.name}</h2>
            <p className="text-white/70 mt-1">
              {group.members.length} members • {group.duration} days
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30 text-lg px-4 py-2">
              {completionPercentage}% Complete
            </Badge>
          </motion.div>
        </div>
      </div>

      {/* Today's Summary */}
      {todaysTasks.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-6"
        >
          <Card className="glass p-6 shadow-xl">
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Today's Tasks
            </h3>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {todaysTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex items-center justify-between bg-white/10 rounded-lg p-3"
                >
                  <div>
                    <p className="text-white font-medium">{task.memberName}</p>
                    <p className="text-white/70 text-sm">{task.taskName}</p>
                  </div>
                  <Badge
                    variant={task.status === "done" ? "default" : "secondary"}
                    className={
                      task.status === "done"
                        ? "bg-green-500/20 text-green-300 border-green-500/30"
                        : "bg-orange-500/20 text-orange-300 border-orange-500/30"
                    }
                  >
                    {task.status === "done" ? "Done" : "Pending"}
                  </Badge>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mb-6"
      >
        <Card className="glass p-4 shadow-xl">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/60 w-4 h-4" />
              <Input
                placeholder="Search tasks by member, task name, or day..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/60 focus-ring"
              />
            </div>

            <div className="flex gap-2">
              {(["date", "member", "status"] as const).map((sort) => (
                <Button
                  key={sort}
                  variant={sortBy === sort ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setSortBy(sort)}
                  className="text-white hover:bg-white/10 focus-ring capitalize"
                >
                  {sort}
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tasks Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <Card className="glass shadow-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-white/20 hover:bg-white/5">
                <TableHead className="text-white font-semibold">Date</TableHead>
                <TableHead className="text-white font-semibold">Day</TableHead>
                <TableHead className="text-white font-semibold">Member</TableHead>
                <TableHead className="text-white font-semibold">Task</TableHead>
                <TableHead className="text-white font-semibold">Status</TableHead>
                <TableHead className="text-white font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {filteredTasks.map((task, index) => (
                  <motion.tr
                    key={task.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      x: task.status === "pending" ? [0, -2, 2, -2, 2, 0] : 0,
                    }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{
                      duration: 0.3,
                      delay: index * 0.05,
                      x: {
                        duration: 0.5,
                        repeat: task.status === "pending" ? Number.POSITIVE_INFINITY : 0,
                        repeatDelay: 3,
                      },
                    }}
                    className="border-white/10 hover:bg-white/5 transition-colors"
                  >
                    <TableCell className="text-white/90">{formatDate(task.date)}</TableCell>
                    <TableCell className="text-white/90">{task.day}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-white border-white/30 bg-white/10">
                        {task.memberName}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-white/90">
                      {editingTask === task.id ? (
                        <div className="flex gap-2">
                          <Input
                            value={editTaskName}
                            onChange={(e) => setEditTaskName(e.target.value)}
                            className="bg-white/10 border-white/20 text-white text-sm focus-ring"
                            onKeyPress={(e) => e.key === "Enter" && saveTaskEdit(task.id)}
                            autoFocus
                          />
                          <Button
                            size="sm"
                            onClick={() => saveTaskEdit(task.id)}
                            className="bg-green-500/20 hover:bg-green-500/30 text-green-300 focus-ring"
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingTask(null)}
                            className="text-white/60 hover:bg-white/10 focus-ring"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        task.taskName
                      )}
                    </TableCell>
                    <TableCell>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleTaskStatus(task.id)}
                          className={`${
                            task.status === "done"
                              ? "bg-green-500/20 hover:bg-green-500/30 text-green-300"
                              : "bg-orange-500/20 hover:bg-orange-500/30 text-orange-300"
                          } transition-all duration-300 focus-ring`}
                        >
                          {task.status === "done" ? (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 500, damping: 30 }}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Done
                            </motion.div>
                          ) : (
                            <>
                              <Clock className="w-4 h-4 mr-1" />
                              Pending
                            </>
                          )}
                        </Button>
                      </motion.div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startEditTask(task)}
                          className="text-white/60 hover:bg-white/10 hover:text-white focus-ring"
                          disabled={editingTask === task.id}
                        >
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteTask(task.id)}
                          className="text-red-400 hover:bg-red-500/20 hover:text-red-300 focus-ring"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </TableBody>
          </Table>

          {filteredTasks.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-12 text-center">
              <p className="text-white/70 text-lg">No tasks found matching your search.</p>
            </motion.div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  )
}
