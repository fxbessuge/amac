import CarnetEditor from "@/src/components/CarnetEditor";
export const instant = false;
export default async function ModifierCarnet({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <CarnetEditor id={id} />; }
