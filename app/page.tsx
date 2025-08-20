"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { useState } from "react"
import { GroupForm } from "@/components/group-form"
import { GroupsList } from "@/components/groups-list"
import { ProgressChart } from "@/components/progress-chart"
import type { Group } from "@/utils/storage"

export default function HomePage() {
  const [showGroupForm, setShowGroupForm] = useState(false)
  const [showGroupsList, setShowGroupsList] = useState(false)
  const [showProgress, setShowProgress] = useState(false)

  const handleGroupCreated = (group: Group) => {
    setShowGroupForm(false)
    setShowGroupsList(true)
  }

  const resetToHome = () => {
    setShowGroupForm(false)
    setShowGroupsList(false)
    setShowProgress(false)
  }

  return (
    <div className="min-h-screen gradient-bg">
      <Navbar
        onShowGroups={() => {
          resetToHome()
          setShowGroupsList(true)
        }}
        onShowHome={resetToHome}
        onShowProgress={() => {
          resetToHome()
          setShowProgress(true)
        }}
      />

      <main className="container mx-auto px-4 py-16">
        {!showGroupForm && !showGroupsList && !showProgress ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex flex-col items-center justify-center min-h-[70vh] text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Card className="glass p-12 max-w-2xl mx-auto shadow-2xl">
                <motion.h1
                  className="text-5xl md:text-6xl font-serif font-bold text-white mb-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                >
                  TaskBoard
                </motion.h1>

                <motion.p
                  className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.6 }}
                >
                  Plan, Track, and Complete your tasks effortlessly ✨
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                >
                  <Button
                    onClick={() => setShowGroupForm(true)}
                    size="lg"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-sm text-lg px-8 py-6 rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-lg"
                  >
                    Create Group
                  </Button>
                </motion.div>
              </Card>
            </motion.div>
          </motion.div>
        ) : showGroupForm ? (
          <GroupForm onBack={resetToHome} onGroupCreated={handleGroupCreated} />
        ) : showGroupsList ? (
          <GroupsList onBack={resetToHome} />
        ) : (
          <ProgressChart onBack={resetToHome} />
        )}
      </main>
    </div>
  )
}
