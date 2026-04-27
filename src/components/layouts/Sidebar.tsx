"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Users, Building2, Shield, Car, CreditCard, AlertTriangle, LayoutDashboard } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/aseguradoras", label: "Aseguradoras", icon: Building2 },
  { href: "/polizas", label: "Pólizas", icon: Shield },
  { href: "/bienes", label: "Bienes", icon: Car },
  { href: "/pagos", label: "Pagos", icon: CreditCard },
  { href: "/siniestros", label: "Siniestros", icon: AlertTriangle },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-xl font-bold px-2">Britez Zenoff</h1>
      </div>
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive ? "bg-gray-800 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}