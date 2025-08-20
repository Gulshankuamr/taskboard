"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Users, Calendar, TrendingUp, Trash2 } from "lucide-react"
import { useState, useEffect } from "react"
import { getData, saveData, STORAGE_KEYS, type Group } from "@/utils/storage"
import { calculateCompletionPercentage } from "@/utils/task-generator"
import { TaskTable } from "@/components/task-table"
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import { useToast } from "@/hooks/use-toast"

interface GroupsListProps {
  onBack: () => void
}

export function GroupsList({ onBack }: GroupsListProps) {
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const savedGroups = getData(STORAGE_KEYS.GROUPS) || []
    setGroups(savedGroups)
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  if (selectedGroup) {
    return <TaskTable group={selectedGroup} onBack={() => setSelectedGroup(null)} />
  }

  const handleConfirmDelete = (groupId: string) => {
    const updatedGroups = groups.filter((g) => g.id !== groupId)
    setGroups(updatedGroups)

    const storedGroups = getData(STORAGE_KEYS.GROUPS) || []
    const newStoredGroups = storedGroups.filter((g: Group) => g.id !== groupId)
    saveData(STORAGE_KEYS.GROUPS, newStoredGroups)

    const currentGroup = getData(STORAGE_KEYS.CURRENT_GROUP)
    if (currentGroup?.id === groupId) {
      saveData(STORAGE_KEYS.CURRENT_GROUP, null)
    }

    toast({
      title: "Group Deleted",
      description: "The group and all its tasks have been removed.",
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-4xl mx-auto"
    >
      <div className="flex items-center mb-8">
        <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/10 mr-4">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-3xl font-serif font-bold text-white">Your Groups</h2>
      </div>

      {groups.length === 0 ? (
        <Card className="glass p-12 text-center shadow-2xl">
          <h3 className="text-xl font-semibold text-white mb-4">No groups created yet</h3>
          <p className="text-white/70 mb-6">Create your first group to start managing tasks</p>
          <Button onClick={onBack} className="bg-white/20 hover:bg-white/30 text-white border-white/30">
            Create Group
          </Button>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <AnimatePresence>
          {groups.map((group, index) => {
            const completionPercentage = calculateCompletionPercentage(group.tasks)

            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="glass p-6 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-serif font-bold text-white">{group.name}</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                        {completionPercentage}% Complete
                      </Badge>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-400 hover:bg-red-500/20 hover:text-red-300"
                            aria-label="Delete group"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this group?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the group and all its associated tasks.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleConfirmDelete(group.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-white/80">
                      <Users className="w-4 h-4 mr-2" />
                      <span>{group.members.length} members</span>
                    </div>

                    <div className="flex items-center text-white/80">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>{group.duration} days duration</span>
                    </div>

                    <div className="flex items-center text-white/80">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      <span>Created {formatDate(group.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {group.members.slice(0, 3).map((member) => (
                      <Badge key={member} variant="outline" className="text-white border-white/30 bg-white/10">
                        {member}
                      </Badge>
                    ))}
                    {group.members.length > 3 && (
                      <Badge variant="outline" className="text-white border-white/30 bg-white/10">
                        +{group.members.length - 3} more
                      </Badge>
                    )}
                  </div>

                  <Button
                    className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30"
                    onClick={() => setSelectedGroup(group)}
                  >
                    View Tasks
                  </Button>
                </Card>
              </motion.div>
            )
          })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}
