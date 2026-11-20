import type { Metadata } from "next";
import { PortfolioManager } from "@/components/dashboard/portfolio-manager";

export const metadata: Metadata = { title: "Portfolio" };

export default function PortfolioPage() {
  return <PortfolioManager />;
}
