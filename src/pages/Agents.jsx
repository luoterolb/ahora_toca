import React from "react";
import ScreenHeader from "@/components/ScreenHeader";
import LiaAgent from "@/components/agents/LiaAgent";
import PasoAgent from "@/components/agents/PasoAgent";

export default function Agents() {
  return (
    <div>
      <ScreenHeader
        eyebrow="Oficina de agentes"
        title="Dos manos más"
        subtitle="Les contás lo que tenés y te proponen. Nada se guarda hasta que vos apruebes."
      />
      <div className="space-y-5">
        <LiaAgent />
        <PasoAgent />
      </div>
    </div>
  );
}