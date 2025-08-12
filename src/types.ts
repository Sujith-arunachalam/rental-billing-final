export interface TruckRental {
  type: "truck"
  customerName: string
  customerAddress: string
  mobileNumber: string
  fromLocation: string
  toLocation: string
  transportedMaterial: string
  hoursDriven: number
  costPerHour: number
}

export interface JCBRental {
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

export type RentalData = TruckRental | JCBRental

export interface Bill extends RentalData {
  billNumber: string
  date: string
  totalCost: number
  subtotal: number
  tax: number
  gpayQrCode?: string
  paymentMethod: string
}
