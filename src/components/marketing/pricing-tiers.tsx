import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Tier = {
  name: string
  price: string
  cadence: string
  cta: string
  href: string
  highlighted?: boolean
  features: string[]
}

const TIERS: Tier[] = [
  {
    name: "Free",
    price: "$0",
    cadence: "/mo",
    cta: "Start practicing",
    href: "/certifications",
    features: ["All practice sets", "Quick notes", "Explanations for every answer"],
  },
  {
    name: "Pro",
    price: "$19",
    cadence: "/mo",
    cta: "Get notified",
    href: "/contact",
    highlighted: true,
    features: ["Not yet available", "Coming later"],
  },
  {
    name: "Team",
    price: "Custom",
    cadence: "",
    cta: "Contact sales",
    href: "/contact",
    features: ["Not yet available", "Contact us for early access"],
  },
]

export function PricingTiers() {
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="grid w-full gap-6 md:grid-cols-3">
        {TIERS.map((tier) => (
          <Card
            key={tier.name}
            className={cn(
              "flex flex-col justify-between",
              tier.highlighted && "border-brand/50 ring-1 ring-brand/30"
            )}
          >
            <div>
              <CardHeader>
                <p className="text-sm font-medium text-muted-foreground">{tier.name}</p>
                <p className="flex items-baseline gap-1 pt-2">
                  <span className="text-3xl font-semibold tracking-tight text-foreground">
                    {tier.price}
                  </span>
                  {tier.cadence && (
                    <span className="text-sm text-muted-foreground">
                      {tier.cadence}
                    </span>
                  )}
                </p>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2.5 text-sm text-muted-foreground">
                  {tier.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </CardContent>
            </div>
            <CardFooter>
              <Button
                className="w-full"
                variant={tier.highlighted ? "default" : "outline"}
                render={<Link href={tier.href} />}
              >
                {tier.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
