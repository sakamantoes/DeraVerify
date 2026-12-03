import imageObject from "../utils/image";

export default function BrandLogo({ alt = "Wave Verify", className = "" }) {
  return (
    <span className={`brand-logo-crop ${className}`}>
      <img src={imageObject.Logo} alt={alt} className="brand-logo-image" />
    </span>
  );
}
