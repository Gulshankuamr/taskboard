"use client"

import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Moon, Sun, Home, Users, BarChart3 } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

interface NavbarProps {
  onShowGroups?: () => void
  onShowHome?: () => void
  onShowProgress?: () => void
}

export function Navbar({ onShowGroups, onShowHome, onShowProgress }: NavbarProps) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="glass border-b border-white/20 backdrop-blur-md"
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center space-x-2 cursor-pointer focus-ring rounded-lg p-1"
            onClick={onShowHome}
            tabIndex={0}
            onKeyPress={(e) => e.key === "Enter" && onShowHome?.()}
          >
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
              <span className="text-white font-bold">T</span>
            </div>
            <span className="text-white font-serif font-bold text-xl">TaskBoard</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center space-x-4"
          >
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 focus-ring" onClick={onShowHome}>
              <Home className="w-4 h-4 mr-2" />
              Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 focus-ring"
              onClick={onShowGroups}
            >
              <Users className="w-4 h-4 mr-2" />
              Groups
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 focus-ring"
              onClick={onShowProgress}
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Progress
            </Button>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="text-white hover:bg-white/10 focus-ring"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.nav>
  )
}
