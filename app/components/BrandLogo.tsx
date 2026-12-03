import Image from "next/image";

type Props = {
  variant?: "panel" | "header";
  priority?: boolean;
};

export default function BrandLogo({ variant = "panel", priority = false }: Props) {
  const isHeader = variant === "header";
  // Slightly larger, proportional sizing
  const box = isHeader ? "h-8 w-auto" : "h-12 w-auto";
  
  return (
    <span className={`relative inline-flex ${box} shrink-0 items-center justify-center overflow-hidden rounded-[4px] shadow-sm`}>
      <Image
        src="/assets/img/Krownbraids Crowned Beauty Logo.png"
        alt="Krownbraids"
        width={isHeader ? 32 : 48}
        height={isHeader ? 32 : 48}
        priority={priority}
        // object-cover ensures the image fills the box cleanly without extra padding
        className="h-full w-auto object-cover"
      />
    </span>
  );
}