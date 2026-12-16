import Image from "next/image";
import Link from "next/link";
import React from "react";

export default function Logo() {
  return (
    <Link href={"/"} className="flex items-center justify-center gap-2">
      <Image
        src={"/icon.svg"}
        width={100}
        height={100}
        loading="eager"
        alt="logo"
        className="lg:size-12 size-10"
      />
      <span className="flex flex-col items-start">
        <h1 className="font-bold italic lg:text-lg text-base">Kalptaru</h1>
        <p className="uppercase lg:text-sm text-xs ">Design Studio</p>
      </span>
    </Link>
  );
}
