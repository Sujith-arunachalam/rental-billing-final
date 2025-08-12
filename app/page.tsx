"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Truck,
  Construction,
  Calculator,
  Printer,
  MapPin,
  Clock,
  Route,
  Phone,
  User,
  IndianRupee,
  FileText,
  Package,
  Target,
  Layers,
  Smartphone,
  Building2,
  Globe,
  Download,
  Share2,
  Edit3,
} from "lucide-react"
import QRCode from "qrcode"

interface TruckRental {
  type: "truck"
  customerName: string
  customerAddress: string
  mobileNumber: string
  fromLocation: string
  toLocation: string
  transportedMaterial: string
  hoursDriven: number // Changed from numberOfTrips
  costPerHour: number // Changed from costPerTrip
}

interface JCBRental {
  type: "jcb"
  customerName: string
  customerAddress: string
  mobileNumber: string
  locationOfUse: string
  purposeOfWork: string
  billingType: "hourly" | "load"
  hoursUsed?: number
  costPerHour?: number
  numberOfLoads?: number
  costPerLoad?: number
}

type RentalData = TruckRental | JCBRental

interface Bill extends RentalData {
  billNumber: string
  date: string
  totalCost: number
  subtotal: number
  tax: number
  gpayQrCode?: string
  paymentMethod: string
}

const COMPANY_UPI_ID = "sujitharunachalaam61@oksbi" // Updated UPI ID
const COMPANY_PHONE_NUMBER = "9677440404" // Updated Phone Number
const TAX_RATE = 0.18 // 18% GST

export default function SriPonkaliammanEarthMovers() {
  const [vehicleType, setVehicleType] = useState<"truck" | "jcb">("truck")
  const [jcbBillingType, setJcbBillingType] = useState<"hourly" | "load">("hourly")
  const [formData, setFormData] = useState<Partial<RentalData>>({
    type: "truck",
    customerName: "",
    customerAddress: "",
    mobileNumber: "",
    fromLocation: "",
    toLocation: "",
    transportedMaterial: "",
    hoursDriven: 0, // New default for truck
    costPerHour: 0, // New default for truck
    locationOfUse: "",
    purposeOfWork: "",
    billingType: "hourly",
    hoursUsed: 0,
    costPerHour: 0,
    numberOfLoads: 0,
    costPerLoad: 0,
  })
  const [generatedBill, setGeneratedBill] = useState<Bill | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [showBill, setShowBill] = useState(false)
  const [calculatedSubtotal, setCalculatedSubtotal] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState("upi") // Default to UPI

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleVehicleTypeChange = (type: "truck" | "jcb") => {
    setVehicleType(type)
    setFormData((prev) => ({
      ...prev,
      type,
      billingType: type === "jcb" ? jcbBillingType : undefined,
      // Reset specific fields when changing type to avoid carrying over irrelevant data
      ...(type === "truck"
        ? { hoursDriven: 0, costPerHour: 0, locationOfUse: "", purposeOfWork: "", hoursUsed: 0, numberOfLoads: 0 }
        : { fromLocation: "", toLocation: "", transportedMaterial: "", hoursDriven: 0, costPerHour: 0 }),
    }))
  }

  const handleJCBBillingTypeChange = (billingType: "hourly" | "load") => {
    setJcbBillingType(billingType)
    setFormData((prev) => ({
      ...prev,
      billingType,
      // Reset specific JCB fields when changing billing type
      ...(billingType === "hourly" ? { numberOfLoads: 0, costPerLoad: 0 } : { hoursUsed: 0, costPerHour: 0 }),
    }))
  }

  // Real-time calculation
  useEffect(() => {
    let subtotal = 0
    if (vehicleType === "truck") {
      const truckData = formData as Partial<TruckRental>
      if (truckData.hoursDriven && truckData.costPerHour) {
        subtotal = truckData.hoursDriven * truckData.costPerHour
      }
    } else {
      const jcbData = formData as Partial<JCBRental>
      if (jcbBillingType === "hourly") {
        if (jcbData.hoursUsed && jcbData.costPerHour) {
          subtotal = jcbData.hoursUsed * jcbData.costPerHour
        }
      } else {
        if (jcbData.numberOfLoads && jcbData.costPerLoad) {
          subtotal = jcbData.numberOfLoads * jcbData.costPerLoad
        }
      }
    }
    setCalculatedSubtotal(subtotal)
  }, [formData, vehicleType, jcbBillingType])

  const generateGPayQRCode = async (amount: number, billNumber: string): Promise<string> => {
    const upiLink = `upi://pay?pa=${COMPANY_UPI_ID}&pn=Sri Ponkaliamman EarthMovers&am=${amount}&cu=INR&tn=Bill Payment ${billNumber}`
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(upiLink, {
        width: 200,
        margin: 2,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })
      return qrCodeDataUrl
    } catch (error) {
      console.error("Error generating GPay QR code:", error)
      return ""
    }
  }

  const openGPayMobile = (amount: number, billNumber: string) => {
    const upiLink = `upi://pay?pa=${COMPANY_UPI_ID}&pn=Sri Ponkaliamman EarthMovers&am=${amount}&cu=INR&tn=Bill Payment ${billNumber}`
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

    if (isMobile) {
      window.location.href = upiLink
    } else {
      navigator.clipboard
        .writeText(upiLink)
        .then(() => {
          alert("UPI payment link copied to clipboard! Use it on your mobile device.")
        })
        .catch(() => {
          alert("Please scan the QR code with your mobile device to make payment.")
        })
    }
  }

  const validateForm = (): boolean => {
    if (!formData.customerName || !formData.customerAddress || !formData.mobileNumber) {
      return false
    }

    if (vehicleType === "truck") {
      const truckData = formData as Partial<TruckRental>
      return !!(
        truckData.fromLocation &&
        truckData.toLocation &&
        truckData.transportedMaterial &&
        truckData.hoursDriven &&
        truckData.costPerHour
      )
    } else {
      const jcbData = formData as Partial<JCBRental>
      if (!jcbData.locationOfUse || !jcbData.purposeOfWork) {
        return false
      }
      if (jcbBillingType === "hourly") {
        return !!(jcbData.hoursUsed && jcbData.costPerHour)
      } else {
        return !!(jcbData.numberOfLoads && jcbData.costPerLoad)
      }
    }
  }

  const generateBill = async () => {
    if (!validateForm()) {
      alert("Please fill in all required details")
      return
    }

    setIsGenerating(true)

    const subtotal = calculatedSubtotal
    const tax = subtotal * TAX_RATE
    const totalCost = subtotal + tax

    const bill: Bill = {
      ...(formData as RentalData),
      billNumber: `INV${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      subtotal,
      tax,
      totalCost,
      paymentMethod,
    }

    // Generate QR Code only if UPI is selected
    if (paymentMethod === "upi") {
      const gpayQrCode = await generateGPayQRCode(totalCost, bill.billNumber)
      bill.gpayQrCode = gpayQrCode
    }

    // Store bill data in localStorage
    localStorage.setItem(`bill_${bill.billNumber}`, JSON.stringify(bill))

    setTimeout(() => {
      setGeneratedBill(bill)
      setIsGenerating(false)
      setShowBill(true)
    }, 1500)
  }

  const resetForm = () => {
    setFormData({
      type: vehicleType,
      customerName: "",
      customerAddress: "",
      mobileNumber: "",
      fromLocation: "",
      toLocation: "",
      transportedMaterial: "",
      hoursDriven: 0, // Reset for truck
      costPerHour: 0, // Reset for truck
      locationOfUse: "",
      purposeOfWork: "",
      billingType: jcbBillingType,
      hoursUsed: 0,
      costPerHour: 0,
      numberOfLoads: 0,
      costPerLoad: 0,
    })
    setGeneratedBill(null)
    setShowBill(false)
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

          <AnimatePresence mode="wait">
            {!showBill ? (
              <motion.div
                key="form"
                className="space-y-6"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {/* Enhanced Form */}
                <motion.div variants={itemVariants}>
                  <Card className="backdrop-blur-sm bg-white/90 border-0 shadow-2xl overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-900 text-white">
                      <CardTitle className="flex items-center gap-3 text-xl">
                        <Calculator className="h-6 w-6" />
                        Equipment Rental Billing System
                      </CardTitle>
                      <CardDescription className="text-slate-200">
                        Complete the form below to generate a professional invoice
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-8">
                      {/* Vehicle Type Selection */}
                      <motion.div className="space-y-4" variants={itemVariants}>
                        <Label className="text-lg font-semibold text-slate-800">Select Equipment Type</Label>
                        <RadioGroup
                          value={vehicleType}
                          onValueChange={(value: "truck" | "jcb") => handleVehicleTypeChange(value)}
                          className="grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <RadioGroupItem value="truck" id="truck" className="peer sr-only" />
                            <Label
                              htmlFor="truck"
                              className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-200 bg-gradient-to-br from-orange-50 to-amber-50 p-6 hover:from-orange-100 hover:to-amber-100 peer-data-[state=checked]:border-orange-500 peer-data-[state=checked]:from-orange-100 peer-data-[state=checked]:to-amber-100 cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl"
                            >
                              <Truck className="mb-3 h-10 w-10 text-orange-600" />
                              <span className="font-bold text-slate-800 text-lg">Truck Rental</span>
                              <span className="text-sm text-slate-600 mt-2">Hour-based billing system</span>
                            </Label>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <RadioGroupItem value="jcb" id="jcb" className="peer sr-only" />
                            <Label
                              htmlFor="jcb"
                              className="flex flex-col items-center justify-center rounded-xl border-2 border-slate-200 bg-gradient-to-br from-amber-50 to-yellow-50 p-6 hover:from-amber-100 hover:to-yellow-100 peer-data-[state=checked]:border-amber-500 peer-data-[state=checked]:from-amber-100 peer-data-[state=checked]:to-yellow-100 cursor-pointer transition-all duration-300 shadow-lg hover:shadow-xl"
                            >
                              <Construction className="mb-3 h-10 w-10 text-amber-600" />
                              <span className="font-bold text-slate-800 text-lg">JCB Rental</span>
                              <span className="text-sm text-slate-600 mt-2">Hourly or load-based billing</span>
                            </Label>
                          </motion.div>
                        </RadioGroup>
                      </motion.div>

                      <Separator className="bg-slate-200" />

                      {/* Customer Details */}
                      <motion.div className="space-y-6" variants={itemVariants}>
                        <div className="flex items-center gap-3 mb-4">
                          <User className="h-5 w-5 text-orange-600" />
                          <h3 className="text-lg font-bold text-slate-800">Customer Information</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <motion.div className="space-y-2" whileFocus={{ scale: 1.01 }}>
                            <Label htmlFor="customerName" className="text-sm font-semibold text-slate-700">
                              Customer Name *
                            </Label>
                            <Input
                              id="customerName"
                              placeholder="Enter full name"
                              value={formData.customerName || ""}
                              onChange={(e) => handleInputChange("customerName", e.target.value)}
                              className="h-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                            />
                          </motion.div>
                          <motion.div className="space-y-2" whileFocus={{ scale: 1.01 }}>
                            <Label htmlFor="mobileNumber" className="text-sm font-semibold text-slate-700">
                              Mobile Number *
                            </Label>
                            <div className="relative">
                              <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                              <Input
                                id="mobileNumber"
                                placeholder="Enter mobile number"
                                value={formData.mobileNumber || ""}
                                onChange={(e) => handleInputChange("mobileNumber", e.target.value)}
                                className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                              />
                            </div>
                          </motion.div>
                        </div>
                        <motion.div className="space-y-2" whileFocus={{ scale: 1.01 }}>
                          <Label htmlFor="customerAddress" className="text-sm font-semibold text-slate-700">
                            Customer Address *
                          </Label>
                          <Textarea
                            id="customerAddress"
                            placeholder="Enter complete address"
                            value={formData.customerAddress || ""}
                            onChange={(e) => handleInputChange("customerAddress", e.target.value)}
                            className="border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300 resize-none"
                            rows={3}
                          />
                        </motion.div>
                      </motion.div>

                      <Separator className="bg-slate-200" />

                      {/* Vehicle-specific Details */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={vehicleType}
                          className="space-y-6"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.4 }}
                        >
                          {vehicleType === "truck" ? (
                            <div className="space-y-6">
                              <div className="flex items-center gap-3 mb-4">
                                <Route className="h-5 w-5 text-orange-600" />
                                <h3 className="text-lg font-bold text-slate-800">Truck Rental Details</h3>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                  <Label htmlFor="fromLocation" className="text-sm font-semibold text-slate-700">
                                    From Location *
                                  </Label>
                                  <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <Input
                                      id="fromLocation"
                                      placeholder="Starting point"
                                      value={formData.fromLocation || ""}
                                      onChange={(e) => handleInputChange("fromLocation", e.target.value)}
                                      className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                                    />
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="toLocation" className="text-sm font-semibold text-slate-700">
                                    To Location *
                                  </Label>
                                  <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <Input
                                      id="toLocation"
                                      placeholder="Destination"
                                      value={formData.toLocation || ""}
                                      onChange={(e) => handleInputChange("toLocation", e.target.value)}
                                      className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-6">
                                <div className="space-y-2">
                                  <Label htmlFor="transportedMaterial" className="text-sm font-semibold text-slate-700">
                                    Transported Material *
                                  </Label>
                                  <div className="relative">
                                    <Package className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <Input
                                      id="transportedMaterial"
                                      placeholder="e.g., Sand, Gravel, Cement, Bricks"
                                      value={formData.transportedMaterial || ""}
                                      onChange={(e) => handleInputChange("transportedMaterial", e.target.value)}
                                      className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div className="space-y-2">
                                    <Label htmlFor="hoursDriven" className="text-sm font-semibold text-slate-700">
                                      No of Loads:
                                    </Label>
                                    <div className="relative">
                                      <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                      <Input
                                        id="hoursDriven"
                                        type="number"
                                        placeholder="0"
                                        value={formData.hoursDriven || ""}
                                        onChange={(e) =>
                                          handleInputChange("hoursDriven", Number.parseFloat(e.target.value) || 0)
                                        }
                                        className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="costPerHour" className="text-sm font-semibold text-slate-700">
                                      Cost per load *
                                    </Label>
                                    <div className="relative">
                                      <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                      <Input
                                        id="costPerHour"
                                        type="number"
                                        placeholder="0"
                                        value={formData.costPerHour || ""}
                                        onChange={(e) =>
                                          handleInputChange("costPerHour", Number.parseFloat(e.target.value) || 0)
                                        }
                                        className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                                      />
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-6">
                              <div className="flex items-center gap-3 mb-4">
                                <Target className="h-5 w-5 text-amber-600" />
                                <h3 className="text-lg font-bold text-slate-800">JCB Rental Details</h3>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                  <Label htmlFor="locationOfUse" className="text-sm font-semibold text-slate-700">
                                    Work Site Location *
                                  </Label>
                                  <div className="relative">
                                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <Input
                                      id="locationOfUse"
                                      placeholder="Construction site address"
                                      value={formData.locationOfUse || ""}
                                      onChange={(e) => handleInputChange("locationOfUse", e.target.value)}
                                      className="h-12 pl-12 border-2 border-slate-200 focus:border-amber-500 rounded-xl transition-all duration-300"
                                    />
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="purposeOfWork" className="text-sm font-semibold text-slate-700">
                                    Purpose of Work *
                                  </Label>
                                  <div className="relative">
                                    <Target className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
                                    <Textarea
                                      id="purposeOfWork"
                                      placeholder="e.g., Excavation, Mud loading, Site preparation"
                                      value={formData.purposeOfWork || ""}
                                      onChange={(e) => handleInputChange("purposeOfWork", e.target.value)}
                                      className="pl-12 border-2 border-slate-200 focus:border-amber-500 rounded-xl transition-all duration-300 resize-none"
                                      rows={3}
                                    />
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-4">
                                <Label className="text-sm font-semibold text-slate-700">Billing Method</Label>
                                <RadioGroup
                                  value={jcbBillingType}
                                  onValueChange={(value: "hourly" | "load") => handleJCBBillingTypeChange(value)}
                                  className="grid grid-cols-2 gap-4"
                                >
                                  <div>
                                    <RadioGroupItem value="hourly" id="hourly" className="peer sr-only" />
                                    <Label
                                      htmlFor="hourly"
                                      className="flex items-center justify-center rounded-xl border-2 border-slate-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 hover:from-blue-100 hover:to-indigo-100 peer-data-[state=checked]:border-blue-500 peer-data-[state=checked]:from-blue-100 peer-data-[state=checked]:to-indigo-100 cursor-pointer transition-all duration-300"
                                    >
                                      <Clock className="mr-3 h-5 w-5" />
                                      <span className="font-semibold">Hourly Billing</span>
                                    </Label>
                                  </div>
                                  <div>
                                    <RadioGroupItem value="load" id="load" className="peer sr-only" />
                                    <Label
                                      htmlFor="load"
                                      className="flex items-center justify-center rounded-xl border-2 border-slate-200 bg-gradient-to-br from-green-50 to-emerald-50 p-4 hover:from-green-100 hover:to-emerald-100 peer-data-[state=checked]:border-green-500 peer-data-[state=checked]:from-green-100 peer-data-[state=checked]:to-emerald-100 cursor-pointer transition-all duration-300"
                                    >
                                      <Layers className="mr-3 h-5 w-5" />
                                      <span className="font-semibold">Load-based Billing</span>
                                    </Label>
                                  </div>
                                </RadioGroup>
                              </div>

                              <AnimatePresence mode="wait">
                                {jcbBillingType === "hourly" ? (
                                  <motion.div
                                    key="hourly"
                                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                  >
                                    <div className="space-y-2">
                                      <Label htmlFor="hoursUsed" className="text-sm font-semibold text-slate-700">
                                        Hours Used *
                                      </Label>
                                      <div className="relative">
                                        <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                        <Input
                                          id="hoursUsed"
                                          type="number"
                                          placeholder="0"
                                          value={formData.hoursUsed || ""}
                                          onChange={(e) =>
                                            handleInputChange("hoursUsed", Number.parseFloat(e.target.value) || 0)
                                          }
                                          className="h-12 pl-12 border-2 border-slate-200 focus:border-blue-500 rounded-xl transition-all duration-300"
                                        />
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="costPerHour" className="text-sm font-semibold text-slate-700">
                                        Rate per Hour *
                                      </Label>
                                      <div className="relative">
                                        <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                        <Input
                                          id="costPerHour"
                                          type="number"
                                          placeholder="0"
                                          value={formData.costPerHour || ""}
                                          onChange={(e) =>
                                            handleInputChange("costPerHour", Number.parseFloat(e.target.value) || 0)
                                          }
                                          className="h-12 pl-12 border-2 border-slate-200 focus:border-blue-500 rounded-xl transition-all duration-300"
                                        />
                                      </div>
                                    </div>
                                  </motion.div>
                                ) : (
                                  <motion.div
                                    key="load"
                                    className="grid grid-cols-1 md:grid-cols-2 gap-6"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                  >
                                    <div className="space-y-2">
                                      <Label htmlFor="numberOfLoads" className="text-sm font-semibold text-slate-700">
                                        Number of Loads *
                                      </Label>
                                      <div className="relative">
                                        <Layers className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                        <Input
                                          id="numberOfLoads"
                                          type="number"
                                          placeholder="0"
                                          value={formData.numberOfLoads || ""}
                                          onChange={(e) =>
                                            handleInputChange("numberOfLoads", Number.parseFloat(e.target.value) || 0)
                                          }
                                          className="h-12 pl-12 border-2 border-slate-200 focus:border-green-500 rounded-xl transition-all duration-300"
                                        />
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="costPerLoad" className="text-sm font-semibold text-slate-700">
                                        Rate per Load *
                                      </Label>
                                      <div className="relative">
                                        <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                                        <Input
                                          id="costPerLoad"
                                          type="number"
                                          placeholder="0"
                                          value={formData.costPerLoad || ""}
                                          onChange={(e) =>
                                            handleInputChange("costPerLoad", Number.parseFloat(e.target.value) || 0)
                                          }
                                          className="h-12 pl-12 border-2 border-slate-200 focus:border-green-500 rounded-xl transition-all duration-300"
                                        />
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}
                        </motion.div>
                      </AnimatePresence>

                      <Separator className="bg-slate-200" />

                      {/* Payment Method */}
                      <motion.div className="space-y-4" variants={itemVariants}>
                        <Label className="text-lg font-semibold text-slate-800">Payment Method</Label>
                        <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                          <SelectTrigger className="h-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl">
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="upi">UPI (GPay/PhonePe)</SelectItem>
                          </SelectContent>
                        </Select>
                      </motion.div>

                      {/* Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-slate-200">
                        <motion.div className="flex-1" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            onClick={generateBill}
                            disabled={isGenerating || !validateForm()}
                            className="w-full h-14 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 text-lg"
                          >
                            {isGenerating ? (
                              <motion.div
                                className="flex items-center gap-3"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                              >
                                <motion.div
                                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                                />
                                Generating Invoice...
                              </motion.div>
                            ) : (
                              <>
                                <FileText className="h-5 w-5 mr-3" />
                                Generate Professional Invoice
                              </>
                            )}
                          </Button>
                        </motion.div>
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            variant="outline"
                            onClick={resetForm}
                            className="h-14 px-8 border-2 border-slate-300 hover:border-slate-400 rounded-xl transition-all duration-300 bg-transparent text-lg font-semibold"
                          >
                            <Edit3 className="h-5 w-5 mr-2" />
                            Reset Form
                          </Button>
                        </motion.div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="bill"
                className="max-w-4xl mx-auto"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
              >
                <InvoiceDisplay bill={generatedBill!} onBack={() => setShowBill(false)} onReset={resetForm} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

// Professional Invoice Display Component
function InvoiceDisplay({ bill, onBack, onReset }: { bill: Bill; onBack: () => void; onReset: () => void }) {
  const printBill = () => {
    window.print()
  }

  const downloadBill = () => {
    printBill()
  }

  const shareBill = () => {
    if (navigator.share) {
      navigator.share({
        title: `Invoice ${bill.billNumber}`,
        text: `Invoice for ${bill.customerName} - Amount: ₹${bill.totalCost.toFixed(2)}`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("Invoice link copied to clipboard!")
    }
  }

  const openGPayMobile = (amount: number, billNumber: string) => {
    const upiLink = `upi://pay?pa=${COMPANY_UPI_ID}&pn=Sri Ponkaliamman EarthMovers&am=${amount}&cu=INR&tn=Bill Payment ${billNumber}`
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)

    if (isMobile) {
      window.location.href = upiLink
    } else {
      navigator.clipboard
        .writeText(upiLink)
        .then(() => {
          alert("UPI payment link copied to clipboard! Use it on your mobile device.")
        })
        .catch(() => {
          alert("Please scan the QR code with your mobile device to make payment.")
        })
    }
  }

  return (
    <Card className="backdrop-blur-sm bg-white/95 border-0 shadow-2xl overflow-hidden">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 p-6 bg-gradient-to-r from-slate-700 to-slate-900 text-white print:hidden">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="secondary"
            onClick={onBack}
            className="bg-white/20 hover:bg-white/30 text-white border-0 font-semibold"
          >
            ← Back to Form
          </Button>
        </motion.div>
        <div className="flex gap-3 w-full sm:w-auto">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
            <Button
              variant="secondary"
              onClick={printBill}
              className="bg-white/20 hover:bg-white/30 text-white border-0 font-semibold w-full"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
            <Button
              variant="secondary"
              onClick={downloadBill}
              className="bg-white/20 hover:bg-white/30 text-white border-0 font-semibold w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
            <Button
              variant="secondary"
              onClick={shareBill}
              className="bg-white/20 hover:bg-white/30 text-white border-0 font-semibold w-full"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
            <Button
              variant="secondary"
              onClick={onReset}
              className="bg-white/20 hover:bg-white/30 text-white border-0 font-semibold w-full"
            >
              New Invoice
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Invoice Content */}
      <CardContent className="p-0">
        <div className="p-8 space-y-8">
          {/* Header Section - Matching Template */}
          <motion.div
            className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-8 rounded-lg"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex flex-col md:flex-row justify-between items-start gap-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-lg">
                  <Building2 className="h-8 w-8 text-orange-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold">Sri Ponkaliamman</h1>
                  <p className="text-lg">EarthMovers</p>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <div className="flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      <span>www.sriponkaliamman.com</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Phone className="h-4 w-4" />
                      <span>{COMPANY_PHONE_NUMBER}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-bold italic text-orange-400">Equipment Rental</h2>
                <h1 className="text-4xl font-bold text-orange-400">INVOICE</h1>
              </div>
            </div>
          </motion.div>

          {/* Bill To & Invoice Details */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="border-2 border-slate-300 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-4 bg-slate-100 p-2 rounded">Bill To:</h3>
              <div className="space-y-2">
                <div className="flex">
                  <span className="font-semibold w-20">Name</span>
                  <span className="mr-2">:</span>
                  <span>{bill.customerName}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold w-20">Address</span>
                  <span className="mr-2">:</span>
                  <span>{bill.customerAddress}</span>
                </div>
              </div>
            </div>
            <div className="border-2 border-slate-300 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-4 bg-slate-100 p-2 rounded">#{bill.billNumber}</h3>
              <div className="space-y-2">
                <div className="flex">
                  <span className="font-semibold w-20">Phone</span>
                  <span className="mr-2">:</span>
                  <span>{bill.mobileNumber}</span>
                </div>
                <div className="flex">
                  <span className="font-semibold w-20">Date</span>
                  <span className="mr-2">:</span>
                  <span>{bill.date}</span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Service Details Table */}
          <motion.div
            className="overflow-x-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <table className="w-full border-collapse border border-slate-300">
              <thead>
                <tr className="bg-orange-400 text-white">
                  <th className="border border-slate-300 p-4 text-left font-bold">Description</th>
                  <th className="border border-slate-300 p-4 text-center font-bold">Hours Driven</th>{" "}
                  {/* Changed header */}
                  <th className="border border-slate-300 p-4 text-center font-bold">Unit Price</th>
                  <th className="border border-slate-300 p-4 text-center font-bold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.type === "truck" ? (
                  <tr>
                    <td className="border border-slate-300 p-4">
                      <div>
                        <strong>Truck Rental Service</strong>
                        <br />
                        <small className="text-slate-600">
                          Route: {(bill as TruckRental).fromLocation} → {(bill as TruckRental).toLocation}
                          <br />
                          Material: {(bill as TruckRental).transportedMaterial}
                        </small>
                      </div>
                    </td>
                    <td className="border border-slate-300 p-4 text-center">{(bill as TruckRental).hoursDriven}</td>
                    <td className="border border-slate-300 p-4 text-center">
                      ₹{(bill as TruckRental).costPerHour.toFixed(2)}
                    </td>
                    <td className="border border-slate-300 p-4 text-center font-semibold">
                      ₹{bill.subtotal.toFixed(2)}
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td className="border border-slate-300 p-4">
                      <div>
                        <strong>JCB Rental Service</strong>
                        <br />
                        <small className="text-slate-600">
                          Location: {(bill as JCBRental).locationOfUse}
                          <br />
                          Purpose: {(bill as JCBRental).purposeOfWork}
                        </small>
                      </div>
                    </td>
                    <td className="border border-slate-300 p-4 text-center">
                      {(bill as JCBRental).billingType === "hourly"
                        ? (bill as JCBRental).hoursUsed
                        : (bill as JCBRental).numberOfLoads}
                    </td>
                    <td className="border border-slate-300 p-4 text-center">
                      ₹
                      {(bill as JCBRental).billingType === "hourly"
                        ? (bill as JCBRental).costPerHour?.toFixed(2)
                        : (bill as JCBRental).costPerLoad?.toFixed(2)}
                    </td>
                    <td className="border border-slate-300 p-4 text-center font-semibold">
                      ₹{bill.subtotal.toFixed(2)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </motion.div>

          {/* Terms and Total Section */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div>
              <h3 className="font-bold text-lg mb-4">Terms and Conditions:</h3>
              <p className="text-sm text-slate-600">
                Payment is due within 15 days from the date of the invoice. Late payments may incur additional charges.
                Equipment must be returned in good condition.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{bill.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (18%)</span>
                <span>₹{bill.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between bg-orange-400 text-white p-3 rounded font-bold text-lg">
                <span>Total</span>
                <span>₹{bill.totalCost.toFixed(2)}</span>
              </div>
            </div>
          </motion.div>

          {/* Payment Method & QR Code */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div>
              <h3 className="font-bold text-lg mb-4">Payment Method:</h3>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center space-x-2">
                  <input type="radio" checked={bill.paymentMethod === "cash"} readOnly className="form-radio" />
                  <span>Cash</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input type="radio" checked={bill.paymentMethod === "upi"} readOnly className="form-radio" />
                  <span>UPI (GPay/PhonePe)</span>
                </label>
              </div>
              <div className="mt-6">
                <p className="text-sm text-slate-600">
                  Thanks for your attention. We value our partnership and look forward to providing excellent services.
                </p>
              </div>
            </div>
            <div className="text-center">
              <div className="mb-4">
                <p className="font-semibold">Date: {bill.date}</p>
              </div>
              {bill.gpayQrCode &&
                bill.paymentMethod === "upi" && ( // Only show QR if UPI is selected
                  <div className="bg-slate-50 p-6 rounded-lg border-2 border-slate-200">
                    <h4 className="font-bold mb-4">Pay with UPI</h4>
                    <img
                      src={bill.gpayQrCode || "/placeholder.svg"}
                      alt="Payment QR Code"
                      className="w-32 h-32 mx-auto border rounded-lg mb-4"
                    />
                    <Button
                      onClick={() => openGPayMobile(bill.totalCost, bill.billNumber)}
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-2 rounded-lg flex items-center gap-2 mx-auto"
                    >
                      <Smartphone className="h-4 w-4" />
                      Pay Now
                    </Button>
                  </div>
                )}
              <div className="mt-6 pt-6 border-t border-slate-300">
                <div className="h-16 border-b border-slate-300 mb-2"></div>
                <p className="font-semibold">Authorized Signature</p>
              </div>
            </div>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  )
}
