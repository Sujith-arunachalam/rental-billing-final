"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Printer, Download, Phone, FileText, Smartphone, Building2, Globe, Share2 } from "lucide-react"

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

export default function BillViewPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const [bill, setBill] = useState<Bill | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const billNumber = params.billNumber as string
    const billData = searchParams.get("data")

    if (billData) {
      try {
        const parsedBill = JSON.parse(decodeURIComponent(billData))
        setBill(parsedBill)
      } catch (error) {
        console.error("Error parsing bill data:", error)
      }
    } else {
      const storedBill = localStorage.getItem(`bill_${billNumber}`)
      if (storedBill) {
        setBill(JSON.parse(storedBill))
      }
    }
    setLoading(false)
  }, [params.billNumber, searchParams])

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

  const printBill = () => {
    window.print()
  }

  const downloadBill = () => {
    printBill()
  }

  const shareBill = () => {
    if (navigator.share) {
      navigator.share({
        title: `Invoice ${bill?.billNumber}`,
        text: `Invoice for ${bill?.customerName} - Amount: ₹${bill?.totalCost.toFixed(2)}`,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("Invoice link copied to clipboard!")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading invoice...</p>
        </div>
      </div>
    )
  }

  if (!bill) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50 flex items-center justify-center">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <FileText className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h2 className="text-xl font-semibold mb-2">Invoice Not Found</h2>
            <p className="text-gray-600">The requested invoice could not be found.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-amber-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg shadow-lg">
              <Building2 className="h-6 w-6 text-orange-400" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Sri Ponkaliamman EarthMovers</h1>
              <p className="text-slate-600 text-sm">Digital Invoice View</p>
            </div>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <Button onClick={printBill} className="bg-slate-700 hover:bg-slate-800 text-sm flex-1 sm:flex-none">
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button variant="outline" onClick={downloadBill} className="text-sm bg-transparent flex-1 sm:flex-none">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" onClick={shareBill} className="text-sm bg-transparent flex-1 sm:flex-none">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>

        {/* Invoice Content */}
        <Card className="backdrop-blur-sm bg-white/95 border-0 shadow-2xl overflow-hidden">
          <CardContent className="p-0">
            <div className="p-8 space-y-8">
              {/* Header Section - Matching Template */}
              <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-8 rounded-lg">
                <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 rounded-lg">
                      <Building2 className="h-8 w-8 text-orange-400" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold">Sri Ponkaliamman</h1>
                      <p className="text-lg">EarthMovers</p>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 mt-2 text-sm">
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
                    <h2 className="text-2xl sm:text-3xl font-bold italic text-orange-400">Equipment Rental</h2>
                    <h1 className="text-3xl sm:text-4xl font-bold text-orange-400">INVOICE</h1>
                  </div>
                </div>
              </div>

              {/* Bill To & Invoice Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border-2 border-slate-300 p-4 rounded-lg">
                  <h3 className="font-bold text-lg mb-4 bg-slate-100 p-2 rounded">Bill To:</h3>
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row">
                      <span className="font-semibold w-20">Name</span>
                      <span className="mr-2 hidden sm:inline">:</span>
                      <span>{bill.customerName}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row">
                      <span className="font-semibold w-20">Address</span>
                      <span className="mr-2 hidden sm:inline">:</span>
                      <span>{bill.customerAddress}</span>
                    </div>
                  </div>
                </div>
                <div className="border-2 border-slate-300 p-4 rounded-lg">
                  <h3 className="font-bold text-lg mb-4 bg-slate-100 p-2 rounded">#{bill.billNumber}</h3>
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row">
                      <span className="font-semibold w-20">Phone</span>
                      <span className="mr-2 hidden sm:inline">:</span>
                      <span>{bill.mobileNumber}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row">
                      <span className="font-semibold w-20">Date</span>
                      <span className="mr-2 hidden sm:inline">:</span>
                      <span>{bill.date}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Service Details Table */}
              <div className="overflow-x-auto">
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
              </div>

              {/* Terms and Total Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-bold text-lg mb-4">Terms and Conditions:</h3>
                  <p className="text-sm text-slate-600">
                    Payment is due within 15 days from the date of the invoice. Late payments may incur additional
                    charges. Equipment must be returned in good condition.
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
              </div>

              {/* Payment Method & QR Code */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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
                      Thanks for your attention. We value our partnership and look forward to providing excellent
                      services.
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
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
