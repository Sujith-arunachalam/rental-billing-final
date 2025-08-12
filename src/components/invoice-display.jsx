"use client"

import React, { useEffect, useState } from "react"
import QRCode from "qrcode"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Printer, Download, Phone, Smartphone, Building2, Globe, Share2 } from "lucide-react"
import { COMPANY_PHONE_NUMBER } from "../constants"
import { motion } from "framer-motion"

const UPI_ID = "sujitharunachalam61@oksbi"
const UPI_NAME = "Sri Ponkaliamman EarthMovers"

export default function InvoiceDisplay({ bill, onBack, onReset }) {
  const [qrDataUrl, setQrDataUrl] = useState(bill?.gpayQrCode || null)

  useEffect(() => {
    let mounted = true
    async function generateQr() {
      try {
        // If a QR already comes from server (bill.gpayQrCode) use it
        if (bill?.gpayQrCode) {
          setQrDataUrl(bill.gpayQrCode)
          return
        }
        // only generate if payment method is UPI
        if (bill?.paymentMethod !== "upi") {
          setQrDataUrl(null)
          return
        }

        // format amount properly (numeric with decimal point)
        const amountNum = Number(bill?.totalCost || 0)
        // If you want apps to prompt payer for amount, remove &am=... from the URI (comment out next line)
        const amountStr = amountNum > 0 ? amountNum.toFixed(2) : ""

        // Build the UPI URI (do NOT include currency symbol in amount)
        // Note: do not encode the pa (UPI ID) so @ remains; encode the name/note
        const tn = `Bill Payment ${bill?.billNumber || ""}`
        const upiUriParts = [
          `pa=${UPI_ID}`,
          `pn=${encodeURIComponent(UPI_NAME)}`,
          amountStr ? `am=${encodeURIComponent(amountStr)}` : null,
          `cu=INR`,
          `tn=${encodeURIComponent(tn)}`
        ].filter(Boolean)

        const upiUri = `upi://pay?${upiUriParts.join("&")}`

        // Generate QR data URL
        const dataUrl = await QRCode.toDataURL(upiUri, { errorCorrectionLevel: "M" })

        if (mounted) setQrDataUrl(dataUrl)
      } catch (err) {
        console.error("QR generation failed:", err)
        if (mounted) setQrDataUrl(null)
      }
    }

    generateQr()
    return () => {
      mounted = false
    }
  }, [bill])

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
      alert("Invoice link copied to clipboard! Use it on your mobile device.")
    }
  }

  const openGPayMobile = (amount, billNumber) => {
    const amountStr = Number(amount || 0).toFixed(2)
    // Keep pa unencoded, encode name and note
    const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${amountStr}&cu=INR&tn=${encodeURIComponent(
      "Bill Payment " + billNumber
    )}`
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

      {/* Invoice Content (rest same as your original) */}
      <CardContent className="p-0">
        <div className="p-8 space-y-8">
          {/* ... header, bill to, table etc. (I omitted unchanged parts for brevity) ... */}

          {/* Payment Method & QR Code (only this part matters for QR) */}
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
            </div>

            <div className="text-center">
              <div className="mb-4">
                <p className="font-semibold">Date: {bill.date}</p>
              </div>

              {bill.paymentMethod === "upi" && (
                <div className="bg-slate-50 p-6 rounded-lg border-2 border-slate-200">
                  <h4 className="font-bold mb-4">Pay with UPI</h4>

                  <img
                    src={qrDataUrl || "/placeholder.svg"}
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

                  <p className="text-xs mt-3 text-slate-600">
                    UPI ID: <strong>{UPI_ID}</strong>
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </CardContent>
    </Card>
  )
}
