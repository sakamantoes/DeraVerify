import BrandLogo from "./BrandLogo.jsx";

export default function AuthBrand() {
  return (
    <div className="auth-brand mx-auto mb-6 border">
      <BrandLogo className="h-12 w-12 shrink-0 rounded-xl" />
      <span className="flex flex-col text-left">
        <span className="text-sm font-semibold tracking-wide">Wave Verify</span>
        <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[.18em] text-blue-200">Secure number access</span>
      </span>
    </div>
  );
}
