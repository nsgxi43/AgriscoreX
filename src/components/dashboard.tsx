import { useState } from "react"
import { Sprout, AlertCircle, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function Dashboard() {
    const [loanAmount, setLoanAmount] = useState([50000])
    const [formData, setFormData] = useState({
        land_size_acres: "",
        crop_type: "",
        irrigation: "",
        loan_purpose: "",
        experience_years: "",
    })
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<boolean>(false)

    const handleSubmit = () => {
        setError(null)
        setSuccess(false)

        // Edge Case 1: Check for empty required fields
        const requiredFields = [
            { key: "land_size_acres", label: "Land Size" },
            { key: "experience_years", label: "Farming Experience" },
            { key: "crop_type", label: "Crop Type" },
            { key: "irrigation", label: "Irrigation Type" },
            { key: "loan_purpose", label: "Loan Purpose" }
        ]

        const missingFields = requiredFields
            .filter(field => !formData[field.key as keyof typeof formData])
            .map(field => field.label)

        if (missingFields.length > 0) {
            setError(`Please fill in the following required fields: ${missingFields.join(", ")}`)
            return
        }

        // Edge Case 2: Validate Numeric Values
        const landSize = Number(formData.land_size_acres)
        const experience = Number(formData.experience_years)
        const amount = loanAmount[0]

        if (isNaN(landSize) || landSize <= 0) {
            setError("Land size must be a valid positive number.")
            return
        }

        if (isNaN(experience) || experience < 0) {
            setError("Farming experience cannot be negative.")
            return
        }

        // Edge Case 3: Logical Constraints
        // Assuming reasonably, experience shouldn't exceed typical human working years (e.g., 80)
        if (experience > 70) {
            setError("Please verify the farming experience years; value seems unusually high.")
            return
        }

        if (landSize > 10000) {
            setError("Land size exceeds maximum eligible limit for this automated assessment.")
            return
        }

        // Edge Case 4: Loan Amount Bounds (if manually entered via input)
        if (amount < 1000 || amount > 500000) {
            setError("Loan amount must be between ₹1,000 and ₹5,00,000.")
            return
        }

        const payload = {
            ...formData,
            loan_amount: amount,
            land_size_acres: landSize,
            experience_years: experience,
        }

        console.log("Submitting credit assessment request:", payload)
        setSuccess(true)
    }

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        // Clear error when user starts correcting
        if (error) setError(null)
    }

    return (
        <div className="min-h-screen bg-[#f8f9fa] font-sans">
            {/* Header */}
            <header className="border-b bg-white">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e6f4ea]">
                            <Sprout className="h-6 w-6 text-[#1e4620]" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-gray-900">AgriScore</h1>
                            <p className="text-xs font-medium text-gray-500">Smart Agricultural Credit Assessment</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="grid gap-6 lg:grid-cols-3">

                    {/* Left Column: Form */}
                    <div className="lg:col-span-3">
                        <Card className="h-full border border-gray-100 shadow-sm">
                            <CardHeader className="pb-4">
                                <CardTitle className="text-2xl font-bold text-gray-900">Credit Assessment Request</CardTitle>
                                <CardDescription className="text-gray-500">
                                    Enter farming details to assess creditworthiness and determine eligible loan amount
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="land_size" className="text-sm font-semibold text-gray-700">Land Size (Acres)</Label>
                                        <Input
                                            id="land_size"
                                            type="number"
                                            placeholder="e.g. 5"
                                            value={formData.land_size_acres}
                                            onChange={(e) => handleChange("land_size_acres", e.target.value)}
                                            className="h-11 !bg-white border-gray-200 !text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600/20 focus-visible:border-green-600"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="experience" className="text-sm font-semibold text-gray-700">Farming Experience (Years)</Label>
                                        <Input
                                            id="experience"
                                            type="number"
                                            placeholder="e.g. 10"
                                            value={formData.experience_years}
                                            onChange={(e) => handleChange("experience_years", e.target.value)}
                                            className="h-11 !bg-white border-gray-200 !text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600/20 focus-visible:border-green-600"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="crop_type" className="text-sm font-semibold text-gray-700">Crop Type</Label>
                                        <Select onValueChange={(val) => handleChange("crop_type", val)}>
                                            <SelectTrigger id="crop_type" className="h-11 !bg-white border-gray-200 !text-gray-900 focus-visible:ring-green-600/20 focus-visible:border-green-600">
                                                <SelectValue placeholder="Select crop type" />
                                            </SelectTrigger>
                                            <SelectContent className="!bg-white !text-gray-900">
                                                <SelectItem value="rice" className="focus:bg-green-50 focus:text-green-900">Rice</SelectItem>
                                                <SelectItem value="wheat" className="focus:bg-green-50 focus:text-green-900">Wheat</SelectItem>
                                                <SelectItem value="maize" className="focus:bg-green-50 focus:text-green-900">Maize</SelectItem>
                                                <SelectItem value="cotton" className="focus:bg-green-50 focus:text-green-900">Cotton</SelectItem>
                                                <SelectItem value="sugarcane" className="focus:bg-green-50 focus:text-green-900">Sugarcane</SelectItem>
                                                <SelectItem value="pulses" className="focus:bg-green-50 focus:text-green-900">Pulses</SelectItem>
                                                <SelectItem value="millets" className="focus:bg-green-50 focus:text-green-900">Millets</SelectItem>
                                                <SelectItem value="vegetables" className="focus:bg-green-50 focus:text-green-900">Vegetables</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="irrigation" className="text-sm font-semibold text-gray-700">Irrigation Type</Label>
                                        <Select onValueChange={(val) => handleChange("irrigation", val)}>
                                            <SelectTrigger id="irrigation" className="h-11 !bg-white border-gray-200 !text-gray-900 focus-visible:ring-green-600/20 focus-visible:border-green-600">
                                                <SelectValue placeholder="Select irrigation" />
                                            </SelectTrigger>
                                            <SelectContent className="!bg-white !text-gray-900">
                                                <SelectItem value="rainfed" className="focus:bg-green-50 focus:text-green-900">Rainfed</SelectItem>
                                                <SelectItem value="assured" className="focus:bg-green-50 focus:text-green-900">Assured</SelectItem>
                                                <SelectItem value="partial" className="focus:bg-green-50 focus:text-green-900">Partial</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <Label htmlFor="loan-amount" className="text-sm font-semibold text-gray-700">Requested Loan Amount (₹)</Label>
                                        <span className="text-sm font-medium text-gray-900">₹{loanAmount[0].toLocaleString()}</span>
                                    </div>
                                    <Input
                                        id="loan-amount"
                                        type="number"
                                        value={loanAmount[0]}
                                        onChange={(e) => setLoanAmount([Number(e.target.value)])}
                                        className="h-11 !bg-white border-gray-200 !text-gray-900 focus-visible:ring-green-600/20 focus-visible:border-green-600"
                                    />
                                    <Slider
                                        value={loanAmount}
                                        onValueChange={setLoanAmount}
                                        max={500000}
                                        step={1000}
                                        className="py-2 [&_[data-slot=slider-range]]:bg-[#8dae9d] [&_[data-slot=slider-thumb]]:border-[#8dae9d] [&_[data-slot=slider-thumb]]:focus-visible:ring-[#8dae9d]/30"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="purpose" className="text-sm font-semibold text-gray-700">Loan Purpose</Label>
                                    <Select onValueChange={(val) => handleChange("loan_purpose", val)}>
                                        <SelectTrigger id="purpose" className="h-11 !bg-white border-gray-200 !text-gray-900 focus-visible:ring-green-600/20 focus-visible:border-green-600">
                                            <SelectValue placeholder="Select loan purpose" />
                                        </SelectTrigger>
                                        <SelectContent className="!bg-white !text-gray-900">
                                            <SelectItem value="seeds" className="focus:bg-green-50 focus:text-green-900">Seeds & Fertilizers</SelectItem>
                                            <SelectItem value="equipment" className="focus:bg-green-50 focus:text-green-900">Farm Equipment</SelectItem>
                                            <SelectItem value="irrigation" className="focus:bg-green-50 focus:text-green-900">Irrigation Infrastructure</SelectItem>
                                            <SelectItem value="labour" className="focus:bg-green-50 focus:text-green-900">Labour Costs</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {error && (
                                    <Alert variant="destructive" className="bg-red-50 text-red-900 border-red-200 [&>svg]:text-red-900">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertTitle>Validation Error</AlertTitle>
                                        <AlertDescription>
                                            {error}
                                        </AlertDescription>
                                    </Alert>
                                )}

                                {success && (
                                    <Alert className="bg-green-50 text-green-900 border-green-200 [&>svg]:text-green-900">
                                        <CheckCircle className="h-4 w-4" />
                                        <AlertTitle>Success</AlertTitle>
                                        <AlertDescription>
                                            Credit assessment request submitted successfully!
                                        </AlertDescription>
                                    </Alert>
                                )}

                                <div className="pt-2">
                                    <Button onClick={handleSubmit} className="w-full !bg-[#8dae9d] !hover:bg-[#7d9b8b] text-white h-12 text-base font-semibold shadow-none rounded-lg">
                                        Start Credit Assessment
                                    </Button>
                                </div>

                            </CardContent>
                        </Card>
                    </div>

                </div>
            </main>
        </div>
    )
}
