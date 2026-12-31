import { encode } from "uqr";

interface QrCodeProps {
  value: string;
  /** What scanning it does, for screen readers. */
  label: string;
}

/** A QR code drawn here in the browser, so what it holds is never sent anywhere. Dark on light in
 * both themes, which phone cameras expect. */
export function QrCode({ value, label }: QrCodeProps) {
  const { size, data } = encode(value, { ecc: "M", border: 3 });
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg className="sc-qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <path d={path} />
    </svg>
  );
}
