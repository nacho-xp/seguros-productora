import Link from "next/link"
import { Users, Building2, Shield, Car, CreditCard, AlertTriangle, ArrowRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const stats = [
  { label: "Clientes", href: "/clientes", icon: Users, color: "text-blue-600" },
  { label: "Aseguradoras", href: "/aseguradoras", icon: Building2, color: "text-green-600" },
  { label: "Pólizas", href: "/polizas", icon: Shield, color: "text-purple-600" },
  { label: "Bienes", href: "/bienes", icon: Car, color: "text-orange-600" },
  { label: "Pagos", href: "/pagos", icon: CreditCard, color: "text-teal-600" },
  { label: "Siniestros", href: "/siniestros", icon: AlertTriangle, color: "text-red-600" },
]

export default function HomePage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Sistema de gestión de seguros</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.href} href={stat.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-500">{stat.label}</CardTitle>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">-</span>
                    <ArrowRight className="h-5 w-5 text-gray-400" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}