"use client";

import Image from "next/image";
import { useState } from "react";

function Photo({ src, cover }: { src?: string; cover: boolean }) {
  const [failed, setFailed] = useState("");
  if (!src || src === failed || !/^(https:\/\/|\/(?![\/\\]))/i.test(src)) return null;
  return <Image unoptimized width={cover ? 1200 : 96} height={cover ? 300 : 96}
    referrerPolicy="no-referrer" alt={cover ? "Salon cover" : "Salon profile"}
    className={cover ? "h-44 w-full rounded-xl object-cover" : "h-20 w-20 rounded-xl border-4 border-white object-cover shadow"}
    src={src} onError={() => setFailed(src)} />;
}

export default function SalonPhotos({ salon }: {
  salon: { coverImageUrl?: string; profileImageUrl?: string; logoUrl?: string }
}) {
  return <div className="mb-4 flex flex-col gap-2 empty:hidden">
    <Photo src={salon.coverImageUrl} cover />
    <Photo src={salon.profileImageUrl || salon.logoUrl} cover={false} />
  </div>;
}
