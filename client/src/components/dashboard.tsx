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
        farmer_id: "",
        land_size_acres: "",
        crop_type: "",
        irrigation: "",
        loan_purpose: "",
        experience_years: "",
        location: "",
    })
    const [error, setError] = useState<string | null>(null)
    const [result, setResult] = useState<any>(null)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async () => {
        setError(null)
        setResult(null)

        // Edge Case 1: Check for empty required fields
        const requiredFields = [
            { key: "farmer_id", label: "Farmer ID" },
            { key: "land_size_acres", label: "Land Size" },
            { key: "experience_years", label: "Farming Experience" },
            { key: "crop_type", label: "Crop Type" },
            { key: "irrigation", label: "Irrigation Type" },
            { key: "loan_purpose", label: "Loan Purpose" },
            { key: "location", label: "Location" }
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

        setLoading(true)

        try {
            const payload = {
                farmer_id: formData.farmer_id,
                land_size_acres: landSize,
                crop_type: formData.crop_type,
                irrigation: formData.irrigation,
                loan_purpose: formData.loan_purpose,
                experience_years: experience,
                location: formData.location,
                loan_amount: amount
            }
            console.log("🚀 [Frontend] Sending payload to server:", payload)

            const response = await fetch("http://localhost:8000/assess", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            })

            console.log("📡 [Frontend] Response status:", response.status)

            if (!response.ok) {
                const errorData = await response.json()
                console.error("❌ [Frontend] Error response:", errorData)
                throw new Error(errorData.detail || "Assessment failed")
            }

            const data = await response.json()
            console.log("✅ [Frontend] Success data:", data)
            setResult(data)

        } catch (err: any) {
            console.error("🔥 [Frontend] Fetch error:", err)
            setError(err.message || "Failed to connect to assessment server")
        } finally {
            setLoading(false)
        }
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

                                <div className="space-y-2">
                                    <Label htmlFor="farmer_id" className="text-sm font-semibold text-gray-700">Farmer ID</Label>
                                    <Input
                                        id="farmer_id"
                                        placeholder="e.g. KC1-1001"
                                        value={formData.farmer_id}
                                        onChange={(e) => handleChange("farmer_id", e.target.value)}
                                        className="h-11 !bg-white border-gray-200 !text-gray-900 placeholder:text-gray-400 focus-visible:ring-green-600/20 focus-visible:border-green-600"
                                    />
                                    <p className="text-xs text-gray-500">Enter your Kisan Card ID</p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="location" className="text-sm font-semibold text-gray-700">Location</Label>
                                        <Select onValueChange={(val) => handleChange("location", val)}>
                                            <SelectTrigger id="location" className="h-11 !bg-white border-gray-200 !text-gray-900 focus-visible:ring-green-600/20 focus-visible:border-green-600">
                                                <SelectValue placeholder="Select location" />
                                            </SelectTrigger>
                                            <SelectContent className="!bg-white !text-gray-900">
                                                <SelectItem value="raichur" className="focus:bg-green-50 focus:text-green-900">Raichur</SelectItem>
                                                <SelectItem value="mandya" className="focus:bg-green-50 focus:text-green-900">Mandya</SelectItem>
                                                <SelectItem value="hassan" className="focus:bg-green-50 focus:text-green-900">Hassan</SelectItem>
                                                <SelectItem value="guntur" className="focus:bg-green-50 focus:text-green-900">Guntur</SelectItem>
                                                <SelectItem value="nashik" className="focus:bg-green-50 focus:text-green-900">Nashik</SelectItem>
                                                <SelectItem value="ludhiana" className="focus:bg-green-50 focus:text-green-900">Ludhiana</SelectItem>
                                                <SelectItem value="karnal" className="focus:bg-green-50 focus:text-green-900">Karnal</SelectItem>
                                                <SelectItem value="thanjavur" className="focus:bg-green-50 focus:text-green-900">Thanjavur</SelectItem>
                                                <SelectItem value="vidisha" className="focus:bg-green-50 focus:text-green-900">Vidisha</SelectItem>
                                                <SelectItem value="nizamabad" className="focus:bg-green-50 focus:text-green-900">Nizamabad</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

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

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    <div className="space-y-2">
                                        <Label htmlFor="purpose" className="text-sm font-semibold text-gray-700">Loan Purpose</Label>
                                        <Select onValueChange={(val) => handleChange("loan_purpose", val)}>
                                            <SelectTrigger id="purpose" className="h-11 !bg-white border-gray-200 !text-gray-900 focus-visible:ring-green-600/20 focus-visible:border-green-600">
                                                <SelectValue placeholder="Select loan purpose" />
                                            </SelectTrigger>
                                            <SelectContent className="!bg-white !text-gray-900">
                                                <SelectItem value="productive" className="focus:bg-green-50 focus:text-green-900">Productive</SelectItem>
                                                <SelectItem value="semi" className="focus:bg-green-50 focus:text-green-900">Semi-Productive</SelectItem>
                                                <SelectItem value="consumption" className="focus:bg-green-50 focus:text-green-900">Consumption</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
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

                                {result && (
                                    <div className="mt-6 p-4 rounded-lg bg-white border border-gray-200 space-y-4">
                                        {/* Decision Header */}
                                        <div className={`p-4 rounded-md flex items-center gap-3 ${result.decision?.decision === 'APPROVE' ? 'bg-green-50 text-green-800' :
                                            result.decision?.decision === 'REVIEW' ? 'bg-yellow-50 text-yellow-800' :
                                                'bg-red-50 text-red-800'
                                            }`}>
                                            {result.decision?.decision === 'APPROVE' ? <CheckCircle className="h-6 w-6" /> :
                                                <AlertCircle className="h-6 w-6" />}
                                            <div>
                                                <h3 className="font-bold text-lg">{result.decision?.decision}</h3>
                                                <p className="text-sm">Default Probability: {(result.decision?.default_probability * 100).toFixed(1)}%</p>
                                            </div>
                                        </div>

                                        {/* Reasons (if any) */}
                                        {result.decision?.key_reasons?.length > 0 && (
                                            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                                                <strong>Key Factors:</strong>
                                                <ul className="list-disc pl-5 mt-1">
                                                    {result.decision.key_reasons.map((reason: string, i: number) => (
                                                        <li key={i}>{reason}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {/* Optimized Plan */}
                                        {result.optimized_plan && result.optimized_plan.optimized_amount > 0 && (
                                            <div className="border-t pt-3">
                                                <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                                                    <Sprout className="h-4 w-4 text-green-600" />
                                                    Recommended Loan Offer
                                                </h4>
                                                <p className="text-sm text-gray-600 mt-1">
                                                    Based on your profile, we can safely offer:
                                                </p>
                                                <p className="text-2xl font-bold text-green-700 mt-1">
                                                    ₹{result.optimized_plan.optimized_amount.toLocaleString()}
                                                </p>
                                                <p className="text-xs text-gray-400">
                                                    Note: {result.optimized_plan.message}
                                                </p>
                                            </div>
                                        )}

                                        {/* Credit Booster */}
                                        {result.credit_booster && result.credit_booster.length > 0 && (
                                            <div className="border-t pt-3">
                                                <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                                                    ⚡ Credit Score Booster
                                                </h4>
                                                <div className="space-y-2 mt-2">
                                                    {result.credit_booster.map((tip: any, i: number) => (
                                                        <div key={i} className="text-sm bg-blue-50 p-2 rounded text-blue-800">
                                                            <span className="font-semibold uppercase">{tip.factor.replace('_', ' ')}</span>:
                                                            Improve this to reduce risk by {(tip.risk_reduction * 100).toFixed(1)}%
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className="pt-2">
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={loading}
                                        className="w-full !bg-[#8dae9d] !hover:bg-[#7d9b8b] text-white h-12 text-base font-semibold shadow-none rounded-lg disabled:opacity-70"
                                    >
                                        {loading ? "Analyzing..." : "Start Credit Assessment"}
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
