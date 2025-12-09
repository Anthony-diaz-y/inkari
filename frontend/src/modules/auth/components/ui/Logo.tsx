import Image from "next/image";

export default function Logo() {
  return (
    <Image
      src={`/logo-inkari.png`}
      alt="Logo Inkari"
      width={100}
      height={100}
      className="w-auto h-auto"
      priority
    />
  );
}
