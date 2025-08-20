"use client"

import { motion } from "framer-motion"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft, TrendingUp, Users, Target, Calendar } from "lucide-react"
import { useState, useEffect } from "react"
import { getData, STORAGE_KEYS, type Group } from "@/utils/storage"
import { calculateCompletionPercentage } from "@/utils/task-generator"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent"

interface ProgressChartProps {
  onBack: () => void
}

interface MemberProgress {
  name: string
  completed: number
  total: number
  percentage: number
}

interface GroupProgress {
  groupName: string
  totalTasks: number
  completedTasks: number
  percentage: number
  members: MemberProgress[]
}

export function ProgressChart({ onBack }: ProgressChartProps) {
  const [groups, setGroups] = useState<Group[]>([])
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)

  useEffect(() => {
    const savedGroups = (getData(STORAGE_KEYS.GROUPS) as Group[] | null) ?? []
    setGroups(savedGroups)
    if (savedGroups.length > 0) {
      setSelectedGroup(savedGroups[0])
    }
  }, [])

  const getGroupProgress = (group: Group): GroupProgress => {
    const memberProgressMap = new Map<string, MemberProgress>()

    // Initialize member progress
    group.members.forEach((member) => {
      memberProgressMap.set(member, {
        name: member,
        completed: 0,
        total: 0,
        percentage: 0,
      })
    })

    // Calculate progress for each member
    group.tasks.forEach((task) => {
      const memberProgress = memberProgressMap.get(task.memberName)
      if (memberProgress) {
        memberProgress.total++
        if (task.status === "done") {
          memberProgress.completed++
        }
      }
    })

    // Calculate percentages
    const members = Array.from(memberProgressMap.values()).map((member) => ({
      ...member,
      percentage: member.total > 0 ? Math.round((member.completed / member.total) * 100) : 0,
    }))

    const totalTasks = group.tasks.length
    const completedTasks = group.tasks.filter((task) => task.status === "done").length

    return {
      groupName: group.name,
      totalTasks,
      completedTasks,
      percentage: calculateCompletionPercentage(group.tasks),
      members,
    }
  }

  const groupProgress = selectedGroup ? getGroupProgress(selectedGroup) : null

  // Chart colors matching our theme
  const chartColors = ["#4f46e5", "#ec4899", "#a855f7", "#10b981", "#f97316"]

  // Derived, null-safe values
  const membersData = groupProgress?.members ?? []
  const totalTasks = groupProgress?.totalTasks ?? 0
  const completedTasks = groupProgress?.completedTasks ?? 0
  const overallPercentage = groupProgress?.percentage ?? 0
  const pieData: { name: string; value: number; color: string }[] = [
    { name: "Completed", value: completedTasks, color: "#10b981" },
    { name: "Pending", value: totalTasks - completedTasks, color: "#f97316" },
  ]

  const formatCompletionTooltip = (value: ValueType, name: NameType): [string, string] => {
    return [`${value}%`, "Completion"]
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
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/10 mr-4">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-3xl font-serif font-bold text-white">Progress Tracking</h2>
            <p className="text-white/70 mt-1">Monitor your team's task completion progress</p>
          </div>
        </div>

        {groups.length > 1 && (
          <div className="flex gap-2">
            {groups.map((group) => (
              <Button
                key={group.id}
                variant={selectedGroup?.id === group.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedGroup(group)}
                className="text-white hover:bg-white/10"
              >
                {group.name}
              </Button>
            ))}
          </div>
        )}
      </div>

      {!selectedGroup || groups.length === 0 ? (
        <Card className="glass p-12 text-center shadow-2xl">
          <h3 className="text-xl font-semibold text-white mb-4">No groups available</h3>
          <p className="text-white/70 mb-6">Create a group to start tracking progress</p>
          <Button onClick={onBack} className="bg-white/20 hover:bg-white/30 text-white border-white/30">
            Go Back
          </Button>
        </Card>
      ) : (
        <>
          {/* Overview Cards */}
          <div className="grid gap-6 md:grid-cols-4 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <Card className="glass p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">Overall Progress</p>
                    <p className="text-2xl font-bold text-white">{overallPercentage}%</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-300" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="glass p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">Total Tasks</p>
                    <p className="text-2xl font-bold text-white">{totalTasks}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Target className="w-6 h-6 text-blue-300" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <Card className="glass p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">Completed</p>
                    <p className="text-2xl font-bold text-white">{completedTasks}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-green-300" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card className="glass p-6 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/70 text-sm">Team Members</p>
                    <p className="text-2xl font-bold text-white">{selectedGroup.members.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-purple-300" />
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Charts Section */}
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Member Progress Bar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Card className="glass p-6 shadow-2xl">
                <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Member Progress
                </h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={membersData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "white", fontSize: 12 }}
                        axisLine={{ stroke: "rgba(255,255,255,0.2)" }}
                      />
                      <YAxis
                        tick={{ fill: "white", fontSize: 12 }}
                        axisLine={{ stroke: "rgba(255,255,255,0.2)" }}
                        domain={[0, 100]}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(0,0,0,0.8)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "8px",
                          color: "white",
                        }}
                        formatter={formatCompletionTooltip}
                      />
                      <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
                        {membersData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </motion.div>

            {/* Overall Progress Pie Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <Card className="glass p-6 shadow-2xl">
                <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Overall Progress
                </h3>
                <div className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(0,0,0,0.8)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: "8px",
                          color: "white",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 mt-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="text-white/80 text-sm">Completed ({completedTasks})</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                    <span className="text-white/80 text-sm">
                      Pending ({totalTasks - completedTasks})
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Member Details */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-8"
          >
            <Card className="glass p-6 shadow-2xl">
              <h3 className="text-xl font-semibold text-white mb-6">Member Performance</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {membersData.map((member, index) => (
                  <div key={member.name} className="bg-white/5 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-white">{member.name}</h4>
                      <Badge
                        variant="secondary"
                        className={`${
                          member.percentage >= 80
                            ? "bg-green-500/20 text-green-300 border-green-500/30"
                            : member.percentage >= 50
                              ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                              : "bg-red-500/20 text-red-300 border-red-500/30"
                        }`}
                      >
                        {member.percentage}%
                      </Badge>
                    </div>
                    <div className="text-white/70 text-sm">
                      {member.completed} of {member.total} tasks completed
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${member.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        </>
      )}
    </motion.div>
  )
}
