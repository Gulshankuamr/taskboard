"use client"

import type React from "react"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, X, Plus } from "lucide-react"
import { useState } from "react"
import { saveData, getData, STORAGE_KEYS, type Group } from "@/utils/storage"
import { generateGroupTasks } from "@/utils/task-generator"
import { LoadingSpinner } from "@/components/loading-spinner"
import { useToast } from "@/hooks/use-toast"

interface GroupFormProps {
  onBack: () => void
  onGroupCreated?: (group: Group) => void
}

export function GroupForm({ onBack, onGroupCreated }: GroupFormProps) {
  const [groupName, setGroupName] = useState("")
  const [members, setMembers] = useState<string[]>([])
  const [currentMember, setCurrentMember] = useState("")
  const [duration, setDuration] = useState("")
  const [isCreating, setIsCreating] = useState(false)
  const { toast } = useToast()

  const addMember = () => {
    if (currentMember.trim() && !members.includes(currentMember.trim())) {
      setMembers([...members, currentMember.trim()])
      setCurrentMember("")
      toast({
        title: "Member Added",
        description: `${currentMember.trim()} has been added to the group.`,
      })
    }
  }

  const removeMember = (memberToRemove: string) => {
    setMembers(members.filter((member) => member !== memberToRemove))
    toast({
      title: "Member Removed",
      description: `${memberToRemove} has been removed from the group.`,
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      addMember()
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500))

      const groupId = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const tasks = generateGroupTasks(members, Number.parseInt(duration), groupId)
      const newGroup: Group = {
        id: groupId,
        name: groupName,
        members,
        duration: Number.parseInt(duration),
        createdAt: new Date().toISOString(),
        tasks,
      }

      const existingGroups = getData(STORAGE_KEYS.GROUPS) || []
      const updatedGroups = [...existingGroups, newGroup]
      saveData(STORAGE_KEYS.GROUPS, updatedGroups)
      saveData(STORAGE_KEYS.CURRENT_GROUP, newGroup)

      toast({
        title: "Group Created Successfully!",
        description: `${groupName} has been created with ${tasks.length} tasks generated.`,
      })

      onGroupCreated?.(newGroup)

      setGroupName("")
      setMembers([])
      setDuration("")
    } catch (error) {
      console.error("Error creating group:", error)
      toast({
        title: "Error Creating Group",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="glass p-8 shadow-2xl">
        <div className="flex items-center mb-6">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/10 mr-4">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h2 className="text-3xl font-serif font-bold text-white">Create New Group</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <Label htmlFor="groupName" className="text-white text-lg mb-2 block">
              Group Name
            </Label>
            <Input
              id="groupName"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter group name..."
              className="bg-white/10 border-white/20 text-white placeholder:text-white/60 backdrop-blur-sm focus-ring"
              required
              disabled={isCreating}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Label className="text-white text-lg mb-2 block">Add Members</Label>
            <div className="flex gap-2 mb-3">
              <Input
                value={currentMember}
                onChange={(e) => setCurrentMember(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Enter member name and press Enter..."
                className="bg-white/10 border-white/20 text-white placeholder:text-white/60 backdrop-blur-sm flex-1 focus-ring"
                disabled={isCreating}
              />
              <Button
                type="button"
                onClick={addMember}
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                disabled={isCreating}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {members.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {members.map((member) => (
                  <motion.div
                    key={member}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Badge variant="secondary" className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                      {member}
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMember(member)}
                        className="ml-2 h-auto p-0 text-white hover:bg-transparent"
                        disabled={isCreating}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </Badge>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Label className="text-white text-lg mb-2 block">Duration</Label>
            <Select value={duration} onValueChange={setDuration} required disabled={isCreating}>
              <SelectTrigger className="bg-white/10 border-white/20 text-white backdrop-blur-sm focus-ring">
                <SelectValue placeholder="Select duration..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="15">15 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="90">90 days</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="pt-4"
          >
            <Button
              type="submit"
              size="lg"
              className="w-full bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm text-lg py-6 rounded-xl transition-all duration-300 hover:scale-105 focus-ring"
              disabled={!groupName || members.length === 0 || !duration || isCreating}
            >
              {isCreating ? (
                <div className="flex items-center gap-2">
                  <LoadingSpinner size="sm" />
                  Creating Group...
                </div>
              ) : (
                "Create Group & Generate Schedule"
              )}
            </Button>
          </motion.div>
        </form>
      </Card>
    </motion.div>
  )
}
