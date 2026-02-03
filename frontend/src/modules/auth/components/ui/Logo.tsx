import Image from "next/image";

export default function Logo() {
  return (
    <Image
      src={`/inkari-logo.png`}
      alt="Logo Inkari"
      width={100}
      height={100}
      className="object-contain"
      priority
    />
  );
}
