"use client";
import { useParams } from "next/navigation";
import MachineDetailsUI from "./MachineDetailsUI";

export default function MachineDetails() {
  const params = useParams();
  const id = params?.id as string;

  return <MachineDetailsUI id={id} />;
}
