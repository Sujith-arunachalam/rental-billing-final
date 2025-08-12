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
  Edit3,
} from "lucide-react"
import QRCode from "qrcode"
import { COMPANY_UPI_ID, TAX_RATE } from "../constants"

export default function BillingForm({ onGenerateBill }) {
  const [vehicleType, setVehicleType] = useState("truck")
  const [jcbBillingType, setJcbBillingType] = useState("hourly")
  const [formData, setFormData] = useState({
    type: "truck",
    customerName: "",
    customerAddress: "",
    mobileNumber: "",
    fromLocation: "",
    toLocation: "",
    transportedMaterial: "",
    hoursDriven: 0,
    costPerHour: 0,
    locationOfUse: "",
    purposeOfWork: "",
    billingType: "hourly",
    hoursUsed: 0,
    costPerHour: 0,
    numberOfLoads: 0,
    costPerLoad: 0,
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [calculatedSubtotal, setCalculatedSubtotal] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState("upi")

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleVehicleTypeChange = (type) => {
    setVehicleType(type)
    setFormData((prev) => ({
      ...prev,
      type,
      billingType: type === "jcb" ? jcbBillingType : undefined,
      ...(type === "truck"
        ? { hoursDriven: 0, costPerHour: 0, locationOfUse: "", purposeOfWork: "", hoursUsed: 0, numberOfLoads: 0 }
        : { fromLocation: "", toLocation: "", transportedMaterial: "", hoursDriven: 0, costPerHour: 0 }),
    }))
  }

  const handleJCBBillingTypeChange = (billingType) => {
    setJcbBillingType(billingType)
    setFormData((prev) => ({
      ...prev,
      billingType,
      ...(billingType === "hourly" ? { numberOfLoads: 0, costPerLoad: 0 } : { hoursUsed: 0, costPerHour: 0 }),
    }))
  }

  useEffect(() => {
    let subtotal = 0
    if (vehicleType === "truck") {
      const truckData = formData
      if (truckData.hoursDriven && truckData.costPerHour) {
        subtotal = truckData.hoursDriven * truckData.costPerHour
      }
    } else {
      const jcbData = formData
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

  const generateGPayQRCode = async (amount, billNumber) => {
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

  const validateForm = () => {
    if (!formData.customerName || !formData.customerAddress || !formData.mobileNumber) {
      return false
    }

    if (vehicleType === "truck") {
      const truckData = formData
      return !!(
        truckData.fromLocation &&
        truckData.toLocation &&
        truckData.transportedMaterial &&
        truckData.hoursDriven &&
        truckData.costPerHour
      )
    } else {
      const jcbData = formData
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

  const handleGenerateBill = async () => {
    if (!validateForm()) {
      alert("Please fill in all required details")
      return
    }

    setIsGenerating(true)

    const subtotal = calculatedSubtotal
    const tax = subtotal * TAX_RATE
    const totalCost = subtotal + tax

    const bill = {
      ...formData,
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

    if (paymentMethod === "upi") {
      const gpayQrCode = await generateGPayQRCode(totalCost, bill.billNumber)
      bill.gpayQrCode = gpayQrCode
    }

    setTimeout(() => {
      onGenerateBill(bill)
      setIsGenerating(false)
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
      hoursDriven: 0,
      costPerHour: 0,
      locationOfUse: "",
      purposeOfWork: "",
      billingType: jcbBillingType,
      hoursUsed: 0,
      costPerHour: 0,
      numberOfLoads: 0,
      costPerLoad: 0,
    })
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  }

  return (
    <motion.div key="form" className="space-y-6" initial="hidden" animate="visible" exit="hidden">
      <motion.div variants={itemVariants}>
        <Card className="backdrop-blur-sm bg-white/90 border-0 shadow-2xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-slate-700 to-slate-900 text-white">
            <CardTitle className="flex items-center gap-3 text-xl">
              <Calculator className="h-6 w-6" />
              Equipment Rental Billing System
            </CardTitle>
            <CardDescription className="text-slate-200">
              professional invoice
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Vehicle Type Selection */}
            <motion.div className="space-y-4" variants={itemVariants}>
              <Label className="text-lg font-semibold text-slate-800">Select Equipment Type</Label>
              <RadioGroup
                value={vehicleType}
                onValueChange={(value) => handleVehicleTypeChange(value)}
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
                            Hours Driven *
                          </Label>
                          <div className="relative">
                            <Clock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input
                              id="hoursDriven"
                              type="number"
                              placeholder="0"
                              value={formData.hoursDriven || ""}
                              onChange={(e) => handleInputChange("hoursDriven", Number.parseFloat(e.target.value) || 0)}
                              className="h-12 pl-12 border-2 border-slate-200 focus:border-orange-500 rounded-xl transition-all duration-300"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="costPerHour" className="text-sm font-semibold text-slate-700">
                            Cost per Hour *
                          </Label>
                          <div className="relative">
                            <IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input
                              id="costPerHour"
                              type="number"
                              placeholder="0"
                              value={formData.costPerHour || ""}
                              onChange={(e) => handleInputChange("costPerHour", Number.parseFloat(e.target.value) || 0)}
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
                        onValueChange={(value) => handleJCBBillingTypeChange(value)}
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
                                onChange={(e) => handleInputChange("hoursUsed", Number.parseFloat(e.target.value) || 0)}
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
                  onClick={handleGenerateBill}
                  disabled={isGenerating || !validateForm()}
                  className="w-full h-14 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 text-lg"
                >
                  {isGenerating ? (
                    <motion.div className="flex items-center gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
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
  )
}
