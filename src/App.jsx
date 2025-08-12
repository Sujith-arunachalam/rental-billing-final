"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import BillingForm from "./components/billing-form"
import InvoiceDisplay from "./components/invoice-display"
import { Building2 } from "lucide-react"

export default function App() {
  const [generatedBill, setGeneratedBill] = useState(null)

  const handleGenerateBill = (bill) => {
    setGeneratedBill(bill)
  }

  const handleBackToForm = () => {
    setGeneratedBill(null)
  }

  const handleResetForm = () => {
    setGeneratedBill(null)
    // The BillingForm component will handle its own reset when unmounted/remounted
    // or we could pass a reset function down if we want to keep form state on back
  }

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-orange-400/10 to-amber-400/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 25,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-slate-400/10 to-gray-400/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 30,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
      </div>

      <div className="relative z-10 p-4">
        <motion.div
          className="max-w-6xl mx-auto space-y-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div className="text-center" variants={itemVariants}>
            <motion.div
              className="inline-flex items-center gap-4 mb-6"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="p-4 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl shadow-xl">
                <Building2 className="h-8 w-8 text-orange-400" />
              </div>
              <div className="text-left">
                <h1 className="text-3xl font-bold text-slate-800 mb-1">Sri Ponkaliamman EarthMovers</h1>
                <p className="text-slate-600 font-medium">Professional Equipment Rental & Billing</p>
              </div>
            </motion.div>
          </motion.div>

          {generatedBill ? (
            <motion.div
              key="bill"
              className="max-w-4xl mx-auto"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
            >
              <InvoiceDisplay bill={generatedBill} onBack={handleBackToForm} onReset={handleResetForm} />
            </motion.div>
          ) : (
            <BillingForm onGenerateBill={handleGenerateBill} />
          )}
        </motion.div>
      </div>
    </div>
  )
}
