import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  useInView,
  useScroll,
  AnimatePresence,
} from "framer-motion";
import {
  Shield,
  Zap,
  Globe2,
  Clock,
  Lock,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Menu,
  X,
  PhoneCall,
  KeyRound,
  Radio,
  Plus,
  Star,
  Quote,
  Award,
  Users,
  Network,
  Cloud,
  Database,
  Smartphone,
  Minus,
} from "lucide-react";
import { Link } from "react-router-dom";
import imageObject from "../utils/image";
import ThemeToggle from "../components/ThemeToggle.jsx";

/* ------------------------------------------------------------------ */
/*  Data (unchanged)                                                   */
/* ------------------------------------------------------------------ */

const COUNTRIES = [
  { flag: "🇺🇸", name: "United States", dial: "+1", price: "₦3500", region: "Americas", code: "US", confidence: 98 },
  { flag: "🇬🇧", name: "United Kingdom", dial: "+44", price: "₦2020", region: "Europe", code: "GB", confidence: 97 },
  { flag: "🇳🇬", name: "Nigeria", dial: "+234", price: "₦2800", region: "Africa", code: "NG", confidence: 99 },
  { flag: "🇩🇪", name: "Germany", dial: "+49", price: "₦4050", region: "Europe", code: "DE", confidence: 96 },
  { flag: "🇮🇳", name: "India", dial: "+91", price: "₦1990", region: "Asia", code: "IN", confidence: 98 },
  { flag: "🇧🇷", name: "Brazil", dial: "+55", price: "₦3210", region: "Americas", code: "BR", confidence: 95 },
  { flag: "🇯🇵", name: "Japan", dial: "+81", price: "₦2520", region: "Asia", code: "JP", confidence: 97 },
  { flag: "🇿🇦", name: "South Africa", dial: "+27", price: "₦1330", region: "Africa", code: "ZA", confidence: 96 },
  { flag: "🇫🇷", name: "France", dial: "+33", price: "₦3800", region: "Europe", code: "FR", confidence: 94 },
  { flag: "🇨🇦", name: "Canada", dial: "+1", price: "₦3600", region: "Americas", code: "CA", confidence: 95 },
  { flag: "🇦🇺", name: "Australia", dial: "+61", price: "₦4200", region: "Asia", code: "AU", confidence: 93 },
  { flag: "🇰🇪", name: "Kenya", dial: "+254", price: "₦1950", region: "Africa", code: "KE", confidence: 97 },
];

const REGIONS = ["All", "Africa", "Europe", "Americas", "Asia"];

const LEDGER = [
  { flag: "🇺🇸", country: "United States", number: "+1 202 •••• 91", time: "2s ago", carrier: "AT&T" },
  { flag: "🇬🇧", country: "United Kingdom", number: "+44 7700 •••• 12", time: "5s ago", carrier: "Vodafone" },
  { flag: "🇳🇬", country: "Nigeria", number: "+234 803 •••• 44", time: "1s ago", carrier: "MTN" },
  { flag: "🇮🇳", country: "India", number: "+91 98100 ••••5", time: "8s ago", carrier: "Airtel" },
  { flag: "🇩🇪", country: "Germany", number: "+49 152 •••• 03", time: "3s ago", carrier: "Deutsche Telekom" },
  { flag: "🇧🇷", country: "Brazil", number: "+55 11 9•••• 82", time: "6s ago", carrier: "Claro" },
  { flag: "🇯🇵", country: "Japan", number: "+81 90 •••• 67", time: "4s ago", carrier: "NTT Docomo" },
  { flag: "🇿🇦", country: "South Africa", number: "+27 71 •••• 29", time: "7s ago", carrier: "Vodacom" },
  { flag: "🇫🇷", country: "France", number: "+33 6•••• 45", time: "9s ago", carrier: "Orange" },
  { flag: "🇨🇦", country: "Canada", number: "+1 647 •••• 23", time: "11s ago", carrier: "Rogers" },
  { flag: "🇦🇺", country: "Australia", number: "+61 4•••• 78", time: "13s ago", carrier: "Telstra" },
  { flag: "🇰🇪", country: "Kenya", number: "+254 7•••• 56", time: "15s ago", carrier: "Safaricom" },
];

const STEPS = [
  {
    n: "01",
    title: "Pick a country",
    body: "Browse 150+ countries by coverage, delivery speed and price. Stock updates in real time.",
    icon: Globe2,
    detail: "Live inventory across 6 continents",
  },
  {
    n: "02",
    title: "Get a number instantly",
    body: "Numbers are issued in seconds, no paperwork. Use it for one verification or keep it on lease.",
    icon: PhoneCall,
    detail: "Average issue time: 3.2 seconds",
  },
  {
    n: "03",
    title: "Receive the code",
    body: "Codes land in your dashboard instantly, usually in under ten seconds, with delivery receipts.",
    icon: KeyRound,
    detail: "99.9% delivery success rate",
  },
  {
    n: "04",
    title: "Verify & continue",
    body: "Use the code instantly. Numbers are released back to the pool after use.",
    icon: CheckCircle2,
    detail: "Seamless verification flow",
  },
];

const FEATURES = [
  {
    icon: Zap,
    title: "Sub-10s delivery",
    body: "Codes are routed over redundant carrier links, so verification rarely waits.",
    metric: "4.2s average",
    color: "from-yellow-500/20 to-yellow-500/5",
  },
  {
    icon: Shield,
    title: "Carrier-verified lines",
    body: "Every number is sourced from licensed carriers, not spoofed or recycled ranges.",
    metric: "100% verified",
    color: "from-emerald-500/20 to-emerald-500/5",
  },
  {
    icon: Globe2,
    title: "150+ countries",
    body: "From major markets to long-tail regions, with live stock so you never buy dead numbers.",
    metric: "6 continents",
    color: "from-blue-500/20 to-blue-500/5",
  },
  {
    icon: Lock,
    title: "Private by default",
    body: "Numbers are never reused across two active verifications on our side.",
    metric: "Zero reuse",
    color: "from-pink-500/20 to-pink-500/5",
  },
  {
    icon: Clock,
    title: "24/7 delivery desk",
    body: "A human reviews stuck deliveries around the clock, not just business hours.",
    metric: "24/7 support",
    color: "from-orange-500/20 to-orange-500/5",
  },
  {
    icon: Award,
    title: "Trusted globally",
    body: "Used by teams across 150+ countries for reliable OTP verification.",
    metric: "4.2M+ issued",
    color: "from-purple-500/20 to-purple-500/5",
  },
];

const STATS = [
  { target: 4200000, label: "Numbers issued", format: (n) => (n / 1000000).toFixed(1) + "M+" },
  { target: 150, label: "Countries covered", format: (n) => Math.round(n) + "+" },
  { target: 99.9, label: "Delivery rate", format: (n) => n.toFixed(1) + "%" },
  { target: 4.2, label: "Avg. delivery (s)", format: (n) => n.toFixed(1) + "s" },
];

const TESTIMONIALS = [
  {
    quote:
      "We switched our onboarding flow over in an afternoon. Delivery times dropped and support tickets about missing codes basically disappeared.",
    name: "Emeka O.",
    role: "Founder, Kestrel Pay",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvuGrhsm3CrHq7jQM7Xz35arAmit1kGULZj-Aa2WhsOQ&s=10",
  },
  {
    quote:
      "The service is exactly what we needed — predictable, reliable, and we shipped a working integration quickly.",
    name: "Daniella R.",
    role: "Backend lead, Nimbus",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSWnl4i0tynHjqzvejcNOXxEaByysStVgAlAvBe4HDv7Q&s=10",
  },
  {
    quote:
      "Coverage in markets our old provider barely touched. That alone paid for the switch inside the first month.",
    name: "Priya M.",
    role: "Growth, Lumen Labs",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAN0xAM41rWk_jFp5AjN9Y8x-NpucLRr60sdqK8oPFrA&s=10",
  },
  {
    quote: "Their delivery desk caught a routing issue on a Sunday night before we even noticed it ourselves.",
    name: "Tomiwa A.",
    role: "CTO, Anchorpoint",
    avatar: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjPFEukcpbsOe9IVZr57HqcDIme0wFDlYnFXt4ZQtDag&s=10",
  },
];

const FAQS = [
  {
    q: "How fast do codes actually arrive?",
    a: "Most codes are delivered in under ten seconds. We route over redundant carrier links per country and show live delivery stats on your dashboard. Average delivery time is 4.2 seconds globally.",
  },
  {
    q: "Are these real numbers or VOIP lines?",
    a: "They're real, carrier-verified lines sourced directly from licensed telecom partners in each country — not spoofed ranges or recycled VOIP numbers. Each number comes with carrier-grade reliability.",
  },
  {
    q: "Can I use one number for more than one verification?",
    a: "You can rent a number short-term for a single use or keep it on lease for repeated verifications, depending on the plan and country. Short-term rentals start from ₦1,330 per number.",
  },
  {
    q: "What happens if a code doesn't arrive?",
    a: "Our delivery desk monitors stuck deliveries around the clock. Failed deliveries are automatically retried on an alternate route or refunded. We maintain a 99.9% success rate.",
  },
  {
    q: "What countries do you cover?",
    a: "We cover 150+ countries across Africa, Europe, Asia, Americas, and Oceania. New countries are added weekly based on customer demand and carrier partnerships.",
  },
];

const USE_CASES = [
  { icon: Users, title: "User Verification", desc: "Verify new users during signup flow", color: "bg-blue-500/15 text-blue-300" },
  { icon: Lock, title: "2FA Authentication", desc: "Add an extra layer of security", color: "bg-emerald-500/15 text-emerald-300" },
  { icon: Smartphone, title: "App Testing", desc: "Test SMS flows in your applications", color: "bg-purple-500/15 text-purple-300" },
  { icon: Network, title: "Market Research", desc: "Access markets globally", color: "bg-orange-500/15 text-orange-300" },
  { icon: Database, title: "Data Enrichment", desc: "Enrich user profiles with verified numbers", color: "bg-pink-500/15 text-pink-300" },
  { icon: Cloud, title: "Migration Support", desc: "Transition users to new platforms", color: "bg-indigo-500/15 text-indigo-300" },
];

const COMPARISON = [
  { feature: "Carrier-verified numbers", us: true, them: false },
  { feature: "Sub-10s delivery", us: true, them: false },
  { feature: "150+ countries", us: true, them: true },
  { feature: "24/7 support", us: true, them: false },
  { feature: "Privacy-first", us: true, them: false },
  { feature: "Volume pricing", us: true, them: false },
  { feature: "Real-time stock updates", us: true, them: false },
  { feature: "No hidden fees", us: true, them: false },
];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                    */
/* ------------------------------------------------------------------ */

const Reveal = React.memo(({ children, className = "", delay = 0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px", amount: 0.1 });
  return (
    <div
      ref={ref}
      className={`wv-reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
});

/* Cursor-follow spotlight surface */
const Spotlight = ({ children, className = "", glow = "rgba(240,203,110,0.13)" }) => {
  const ref = useRef(null);
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div ref={ref} onPointerMove={onMove} className={`group relative overflow-hidden ${className}`}>
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--mx,50%) var(--my,50%), ${glow}, transparent 60%)` }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
};

const SectionHead = ({ eyebrow, title, sub, center = true, children }) => (
  <Reveal className={`mb-10 md:mb-16 ${center ? "mx-auto max-w-2xl text-center" : "max-w-xl"}`}>
    <span className={`inline-flex items-center gap-3 text-sm font-medium text-[#C9A24B] font-body ${center ? "justify-center" : ""}`}>
      <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A24B]" />
      {eyebrow}
      {center && <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#C9A24B]" />}
    </span>
    <h2 className="mt-4 font-display text-[clamp(1.85rem,4.6vw,3.1rem)] leading-[1.08] tracking-[-0.02em] text-[#F5EFE0]">
      {title}
    </h2>
    {sub && <p className="mt-4 text-base leading-relaxed text-[#9B948A] font-body md:text-lg">{sub}</p>}
    {children}
  </Reveal>
);

const Magnetic = React.memo(({ children, className = "" }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 120, damping: 14 });
  const springY = useSpring(y, { stiffness: 120, damping: 14 });

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.2);
    y.set((e.clientY - r.top - r.height / 2) * 0.2);
  }
  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
});

const PrimaryBtn = ({ children, className = "" }) => (
  <span
    className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#F0CB6E] to-[#C9A24B] px-7 py-3.5 text-sm font-semibold text-[#0A0908] shadow-[0_8px_30px_-8px_rgba(201,162,75,0.7),inset_0_1px_0_rgba(255,255,255,0.5)] transition-all hover:shadow-[0_12px_40px_-6px_rgba(240,203,110,0.8),inset_0_1px_0_rgba(255,255,255,0.6)] font-body ${className}`}
  >
    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
    <span className="relative inline-flex items-center gap-2">{children}</span>
  </span>
);

/* ---------- OTP digits ---------- */

const DigitSlot = React.memo(({ target, delay = 0 }) => {
  const [display, setDisplay] = useState("•");
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    let n = 0;
    let id;
    const start = setTimeout(() => {
      id = setInterval(() => {
        n += 1;
        if (n > 9) {
          setDisplay(target);
          setLocked(true);
          clearInterval(id);
          return;
        }
        setDisplay(String(Math.floor(Math.random() * 10)));
      }, 55);
    }, delay * 1000);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [target, delay]);

  return (
    <span
      className={`flex h-12 w-9 items-center justify-center rounded-lg border bg-[#0A0908] font-mono text-xl shadow-inner transition-colors duration-300 sm:h-14 sm:w-11 sm:text-2xl ${
        locked ? "border-[#C9A24B]/60 text-[#F0CB6E]" : "border-white/10 text-[#9B948A]"
      }`}
    >
      {display}
    </span>
  );
});

const OtpReveal = React.memo(({ code = "574192", interval = 4800 }) => {
  const [cycle, setCycle] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCycle((c) => c + 1), interval);
    return () => clearInterval(id);
  }, [interval]);
  const digits = useMemo(() => code.split(""), [code]);
  return (
    <div className="flex gap-1.5 sm:gap-2" key={cycle}>
      {digits.map((d, i) => (
        <DigitSlot key={i} target={d} delay={i * 0.12} />
      ))}
    </div>
  );
});

/* ---------- Live ledger ---------- */

const LedgerCode = React.memo(() => {
  const [code] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  return <span className="font-mono text-sm tracking-widest text-[#F0CB6E]">{code}</span>;
});

const LedgerTicker = React.memo(() => {
  const items = [...LEDGER, ...LEDGER];
  return (
    <div className="relative h-[360px] overflow-hidden rounded-3xl sm:h-[420px] border border-[#C9A24B]/20 bg-[#0F0D0C] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
      <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 border-b border-[#C9A24B]/15 bg-[#0F0D0C]/90 px-4 py-3.5 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <div className="hidden gap-1.5 sm:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          </div>
          <span className="text-xs font-medium text-[#9B948A] font-body sm:text-sm">Live Activity Feed</span>
        </div>
        <span className="flex items-center gap-2 text-xs text-[#6FCF97] font-body">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6FCF97] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6FCF97]" />
          </span>
          {LEDGER.length} active numbers
        </span>
      </div>

      <div className="wv-scroll mt-14 flex flex-col">
        {items.map((it, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-3 border-b border-white/5 px-4 py-3.5 transition-colors hover:bg-white/[0.04] sm:px-6"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="text-2xl">{it.flag}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[#F5EFE0] font-body">{it.country}</p>
                <p className="truncate font-mono text-xs text-[#9B948A]">{it.number}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <span className="hidden text-xs text-[#9B948A] font-body sm:block">{it.time}</span>
              <span className="hidden rounded-full bg-[#C9A24B]/12 px-2.5 py-0.5 text-[10px] text-[#F0CB6E] font-body md:block">
                {it.carrier}
              </span>
              <div className="flex items-center gap-2">
                <LedgerCode />
                <CheckCircle2 className="h-4 w-4 text-[#6FCF97]" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-14 z-10 h-14 bg-gradient-to-b from-[#0F0D0C] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-t from-[#0F0D0C] to-transparent" />
    </div>
  );
});

/* ---------- Hero card ---------- */

const FloatBadge = React.memo(({ children, className = "", duration = 4, delay = 0 }) => (
  <div
    className={`wv-float absolute z-20 rounded-full border border-[#C9A24B]/35 bg-[#131110]/90 px-3 py-1.5 text-[11px] shadow-xl backdrop-blur-md font-body sm:text-xs ${className}`}
    style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
  >
    {children}
  </div>
));

const TiltHeroCard = React.memo(() => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 140, damping: 18 });
  const sy = useSpring(y, { stiffness: 140, damping: 18 });
  const rotateX = useTransform(sy, [-120, 120], [7, -7]);
  const rotateY = useTransform(sx, [-120, 120], [-7, 7]);

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const rect = ref.current.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  }
  function onLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div style={{ perspective: 1200 }} className="relative mx-auto w-full max-w-[26rem] sm:max-w-md lg:max-w-[28rem]">
      {/* glow */}
      <div className="absolute -inset-10 rounded-full bg-[#C9A24B]/20 blur-3xl" />
      <div className="absolute inset-0 -rotate-6 translate-x-3 translate-y-4 rounded-3xl border border-[#C9A24B]/15 bg-[#131110]" />
      <div className="absolute inset-0 rotate-3 translate-x-5 translate-y-8 rounded-3xl border border-[#C9A24B]/10 bg-[#131110] opacity-60" />

      <FloatBadge className="-left-1 -top-4 sm:-left-8 sm:top-8" delay={0.2}>
        <span className="flex items-center gap-1.5 text-[#F0CB6E]">
          <Shield className="h-3.5 w-3.5" /> Carrier verified
        </span>
      </FloatBadge>
      <FloatBadge className="-bottom-4 right-0 sm:-right-6 sm:bottom-12" duration={5} delay={0.6}>
        <span className="flex items-center gap-1.5 text-[#6FCF97]">
          <Zap className="h-3.5 w-3.5" /> &lt;10s delivery
        </span>
      </FloatBadge>

      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative rounded-3xl border border-[#C9A24B]/35 bg-gradient-to-br from-[#C9A24B]/20 via-[#C9A24B]/5 to-transparent p-1.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="rounded-[1.25rem] bg-[#0F0D0C] p-5 sm:p-6" style={{ transform: "translateZ(24px)" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className="h-7 w-9 rounded-[5px] shadow-[0_0_20px_rgba(201,162,75,0.4)]"
                style={{ background: "linear-gradient(135deg, #F0CB6E, #C9A24B 55%, #7A6530)" }}
              />
              <span className="font-display text-sm tracking-wide text-[#F5EFE0]">Wave Verify</span>
            </div>
            <Radio className="h-4 w-4 animate-pulse text-[#6FCF97]" />
          </div>

          <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.03] p-4">
            <p className="text-xs text-[#9B948A] font-body">Live number</p>
            <p className="mt-1.5 font-mono text-base text-[#F5EFE0] sm:text-lg">🇬🇧 +44 7700 •••• 12</p>
          </div>

          <div className="mt-4 rounded-xl border border-white/5 bg-white/[0.03] p-4">
            <p className="text-xs text-[#9B948A] font-body">Incoming code</p>
            <div className="mt-3">
              <OtpReveal />
            </div>
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/5">
              <div className="wv-bar h-full rounded-full bg-gradient-to-r from-[#C9A24B] to-[#6FCF97]" />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#6FCF97]/30 bg-[#6FCF97]/10 px-3.5 py-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#6FCF97]" />
            <span className="text-xs text-[#6FCF97] font-body sm:text-sm">Delivered in 4.2s</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
});

/* ---------- Cards ---------- */

const CountryCard = React.memo(({ c }) => {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  function onMove(e) {
    if (e.pointerType && e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setStyle({ transform: `perspective(700px) rotateX(${py * -6}deg) rotateY(${px * 6}deg)` });
  }
  function onLeave() {
    setStyle({ transform: "perspective(700px) rotateX(0) rotateY(0)" });
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={style}
        className="transition-transform duration-200 will-change-transform"
      >
        <Spotlight className="rounded-2xl border border-[#C9A24B]/20 bg-[#131110] p-4 transition-[border-color,box-shadow] sm:p-5 duration-300 hover:border-[#C9A24B]/60 hover:shadow-[0_20px_40px_-15px_rgba(201,162,75,0.3)]">
          <div className="flex items-center justify-between">
            <span className="text-3xl">{c.flag}</span>
            <span className="rounded-full border border-[#6FCF97]/35 bg-[#6FCF97]/5 px-2 py-0.5 text-[10px] text-[#6FCF97] font-body">
              Live
            </span>
          </div>
          <p className="mt-3 font-display text-base leading-tight text-[#F5EFE0] sm:mt-4 sm:text-lg">{c.name}</p>
          <p className="font-mono text-xs text-[#9B948A]">{c.dial}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-xs font-body">
            <span className="text-[#9B948A]">Carrier: {c.carrier || "Multiple"}</span>
            <span className="text-[#6FCF97]">● {c.confidence || 95}%</span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">
            <span className="font-mono text-[#F0CB6E]">{c.price}</span>
            <ChevronRight className="h-4 w-4 text-[#C9A24B] transition-transform group-hover:translate-x-1" />
          </div>
        </Spotlight>
      </div>
    </motion.div>
  );
});

const AnimatedCounter = React.memo(({ target, format, duration = 1600 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let start = null;
    let raf;
    function step(ts) {
      if (start === null) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);

  return <span ref={ref}>{format(value)}</span>;
});

const FaqItem = React.memo(({ q, a, isOpen, onClick }) => (
  <div className={`border-b border-[#C9A24B]/10 last:border-b-0 transition-colors duration-200 ${isOpen ? "bg-[#C9A24B]/[0.04]" : "hover:bg-[#C9A24B]/[0.03]"}`}>
    <button
      onClick={onClick}
      aria-expanded={isOpen}
      className="group flex w-full items-center justify-between gap-4 px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24B]/60 sm:px-6 sm:py-5 md:px-8 md:py-6"
    >
      <span className="flex-1 pr-2 font-display text-base leading-snug text-[#F5EFE0] sm:text-lg md:text-xl">{q}</span>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
          isOpen
            ? "border-[#C9A24B] bg-[#C9A24B] text-[#0A0908]"
            : "border-[#C9A24B]/30 bg-[#C9A24B]/10 text-[#C9A24B] group-hover:border-[#C9A24B]"
        }`}
      >
        {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      </span>
    </button>
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div className="px-4 pb-5 sm:px-6 md:px-8 md:pb-7">
            <p className="max-w-2xl text-sm leading-relaxed text-[#9B948A] font-body sm:text-base">{a}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
));

const GlassCard = React.memo(({ children, className = "" }) => (
  <div className={`relative overflow-hidden rounded-3xl border border-[#C9A24B]/20 bg-[#131110]/80 backdrop-blur-sm ${className}`}>
    <div className="absolute inset-0 bg-gradient-to-br from-[#C9A24B]/[0.06] via-transparent to-transparent" />
    <div className="relative h-full">{children}</div>
  </div>
));

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const HomePage = () => {
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [region, setRegion] = useState("All");
  const [faqOpen, setFaqOpen] = useState(0);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredCountries = useMemo(
    () => (region === "All" ? COUNTRIES : COUNTRIES.filter((c) => c.region === region)),
    [region]
  );

  const particles = useMemo(
    () =>
      [...Array(10)].map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: 30 + Math.random() * 70,
        delay: Math.random() * 6,
        duration: 12 + Math.random() * 10,
      })),
    []
  );

  const closeNav = () => setNavOpen(false);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0A0908] text-[#F5EFE0] font-body">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

        .font-display { font-family: 'Space Grotesk', system-ui, sans-serif; font-weight: 700; }
        .font-body { font-family: 'Inter', system-ui, sans-serif; font-weight: 400; }
        .font-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; }
        html { scroll-behavior: smooth; scroll-padding-top: 90px; -webkit-text-size-adjust: 100%; }
        * { -webkit-tap-highlight-color: transparent; }
        .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }

        .gradient-text {
          background: linear-gradient(120deg, #FBE7A6 0%, #F0CB6E 35%, #C9A24B 70%, #F0CB6E 100%);
          background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: wv-shine 6s linear infinite;
        }
        @keyframes wv-shine { to { background-position: 200% center; } }

        .wv-reveal { opacity: 0; transform: translateY(22px); transition: opacity .8s cubic-bezier(.22,1,.36,1), transform .8s cubic-bezier(.22,1,.36,1); }
        .wv-reveal.is-in { opacity: 1; transform: none; }

        @keyframes wv-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .wv-float { animation: wv-float ease-in-out infinite; }

        @keyframes wv-orb1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(60px,-30px) scale(1.12); } }
        @keyframes wv-orb2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-50px,40px) scale(1.06); } }
        .wv-orb1 { animation: wv-orb1 22s ease-in-out infinite; }
        .wv-orb2 { animation: wv-orb2 28s ease-in-out infinite; }

        @keyframes wv-particle {
          0% { transform: translateY(0) scale(0); opacity: 0; }
          50% { transform: translateY(-90px) scale(1); opacity: .35; }
          100% { transform: translateY(-180px) scale(0); opacity: 0; }
        }
        .wv-particle { animation: wv-particle ease-in-out infinite; }

        @keyframes wv-scroll { to { transform: translateY(-50%); } }
        .wv-scroll { animation: wv-scroll 28s linear infinite; will-change: transform; }
        .wv-scroll:hover { animation-play-state: paused; }

        @keyframes wv-bar { 0% { width: 0; } 70%,100% { width: 100%; } }
        .wv-bar { animation: wv-bar 4.8s ease-out infinite; }

        .wv-noise {
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>");
          mix-blend-mode: overlay;
        }

        @media (prefers-reduced-motion: reduce) {
          .wv-reveal { opacity: 1; transform: none; transition: none; }
          .wv-float, .wv-orb1, .wv-orb2, .wv-particle, .wv-scroll, .wv-bar, .gradient-text { animation: none !important; }
          html { scroll-behavior: auto; }
        }
      `}</style>

      {/* Scroll progress */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#7A6530] via-[#F0CB6E] to-[#C9A24B]"
      />

      {/* Background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(201,162,75,0.16),transparent_70%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(201,162,75,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,162,75,0.5) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 20%, #000 20%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 20%, #000 20%, transparent 75%)",
          }}
        />
        <div className="wv-orb1 absolute hidden md:block left-[10%] top-[18%] h-[26rem] w-[26rem] rounded-full bg-[#C9A24B]/[0.07] blur-3xl" />
        <div className="wv-orb2 absolute hidden md:block bottom-[15%] right-[8%] h-[22rem] w-[22rem] rounded-full bg-[#C9A24B]/[0.06] blur-3xl" />
        {particles.map((p) => (
          <div
            key={p.id}
            className="wv-particle absolute hidden sm:block h-1 w-1 rounded-full bg-[#F0CB6E]"
            style={{ left: `${p.left}%`, top: `${p.top}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s` }}
          />
        ))}
        <div className="wv-noise absolute inset-0 hidden opacity-[0.07] sm:block" />
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-50 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-4">
        <div
          className={`mx-auto max-w-7xl rounded-2xl border transition-all duration-300 ${
            scrolled || navOpen
              ? "border-[#C9A24B]/25 bg-[#0A0908]/80 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        >
          <div className="flex items-center justify-between px-4 py-2.5 sm:px-5">
            <div className="nav-logo-shell shrink-0 overflow-hidden rounded-lg border border-[#C9A24B]/25 bg-black">
              <a href="#top" className="flex items-center">
                <img
                  src={imageObject.Logo2}
                  alt="Wave Verify Logo"
                  className="nav-logo-image h-9 w-auto max-w-[110px] object-contain px-2 py-1 sm:h-11 sm:max-w-[130px]"
                />
              </a>
            </div>

            <nav className="hidden items-center gap-1 text-[15px] text-[#9B948A] md:flex font-body">
              {[
                ["#countries", "Numbers"],
                ["#how", "How it works"],
                ["#features", "Platform"],
                ["#faq", "FAQ"],
              ].map(([href, label]) => (
                <a key={href} href={href} className="rounded-lg px-4 py-2 transition-colors hover:bg-white/5 hover:text-[#F0CB6E]">
                  {label}
                </a>
              ))}
            </nav>

            <div className="hidden items-center gap-3 md:flex font-body">
              <Link to="/login">
                <button className="rounded-lg px-4 py-2 text-[15px] text-[#9B948A] transition-colors hover:text-white">Sign in</button>
              </Link>
              <Magnetic>
                <Link to="/signup">
                  <button className="rounded-lg bg-gradient-to-b from-[#F0CB6E] to-[#C9A24B] px-5 py-2.5 text-sm font-semibold text-[#0A0908] shadow-[0_6px_20px_-6px_rgba(201,162,75,0.7)] transition-transform hover:scale-105">
                    Get a number
                  </button>
                </Link>
              </Magnetic>
            </div>

            <div className="flex items-center gap-2 md:contents">
              <ThemeToggle />
              <button
                className="rounded-lg p-2.5 text-white transition-colors hover:bg-white/5 md:hidden"
                onClick={() => setNavOpen((o) => !o)}
                aria-label="Toggle menu"
                aria-expanded={navOpen}
              >
                {navOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {navOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="max-h-[calc(100dvh-6rem)] overflow-y-auto border-t border-[#C9A24B]/20 md:hidden"
              >
                <div className="flex flex-col gap-1 px-4 py-4 text-base text-[#9B948A] font-body">
                  {[
                    ["#countries", "Numbers"],
                    ["#how", "How it works"],
                    ["#features", "Platform"],
                    ["#faq", "FAQ"],
                  ].map(([href, label]) => (
                    <a key={href} href={href} onClick={closeNav} className="rounded-lg px-3 py-3 hover:bg-white/5 hover:text-[#F0CB6E]">
                      {label}
                    </a>
                  ))}
                  <Link to="/login" onClick={closeNav} className="rounded-lg px-3 py-3 hover:bg-white/5 hover:text-white">
                    Sign in
                  </Link>
                  <Link to="/signup" onClick={closeNav}>
                    <button className="mt-2 w-full rounded-xl bg-gradient-to-b from-[#F0CB6E] to-[#C9A24B] px-4 py-3 text-center font-semibold text-[#0A0908]">
                      Get a number
                    </button>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="landing-hero relative z-10 px-3 pb-14 pt-6 sm:px-6 sm:pb-20 sm:pt-12 lg:flex lg:min-h-[calc(100svh-5.5rem)] lg:items-center lg:pb-20 lg:pt-10">
        <div className="landing-hero-inner mx-auto grid w-full max-w-7xl items-center gap-12 rounded-3xl px-4 py-6 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10 lg:px-8 lg:py-12">
          <div className="min-w-0 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-7 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[#C9A24B]/35 bg-[#C9A24B]/[0.06] px-3 py-1.5 text-[11px] leading-snug text-[#F0CB6E] font-body backdrop-blur-sm sm:px-4 sm:text-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#6FCF97] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#6FCF97]" />
              </span>
              150+ countries · 99.9% delivery · live stock
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2rem,8.5vw,4rem)] leading-[1.04] tracking-[-0.035em] lg:text-[clamp(2.5rem,4.1vw,3.9rem)]"
            >
              Numbers the world <br className="hidden sm:block" />
              <span className="gradient-text">answers to.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#9B948A] font-body sm:text-lg lg:mx-0 lg:text-xl lg:leading-[1.65]"
            >
              Rent real, carrier-verified phone numbers from almost any country and receive OTP codes in seconds. Built
              for teams who verify accounts at scale.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.38 }}
              className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start"
            >
              <Magnetic className="sm:inline-block">
                <Link to="/signup" className="block">
                  <PrimaryBtn className="w-full sm:w-auto sm:px-8 sm:py-4">
                    Get your first number
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </PrimaryBtn>
                </Link>
              </Magnetic>
              <a
                href="#features"
                className="inline-flex items-center justify-center rounded-xl border border-[#C9A24B]/35 bg-white/[0.02] px-7 py-3.5 text-sm font-medium text-[#F5EFE0] backdrop-blur-sm transition-all hover:border-[#C9A24B] hover:bg-[#C9A24B]/10 font-body sm:py-4"
              >
                Explore platform
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="mx-auto mt-10 grid max-w-md grid-cols-3 sm:mt-12 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02] py-5 backdrop-blur-sm lg:mx-0"
            >
              {[
                ["99.9%", "Delivery rate"],
                ["<10s", "Avg. delivery"],
                ["150+", "Countries"],
              ].map(([v, l]) => (
                <div key={l} className="px-2 text-center sm:px-4 lg:text-left">
                  <p className="font-display text-xl text-[#F0CB6E] sm:text-3xl">{v}</p>
                  <p className="mt-1 text-[11px] text-[#9B948A] font-body sm:text-xs">{l}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="min-w-0 px-3 pb-8 pt-2 sm:px-0 lg:pb-6">
            <TiltHeroCard />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 px-5 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHead eyebrow="Platform metrics" title="Numbers that speak volumes" />
          <Reveal>
            <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-[#C9A24B]/20 bg-[#C9A24B]/15 gap-px md:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="bg-[#0F0D0C] px-4 py-9 text-center sm:py-12">
                  <p className="font-display text-[clamp(2rem,5vw,3.25rem)] leading-none text-[#F0CB6E]">
                    <AnimatedCounter target={s.target} format={s.format} />
                  </p>
                  <p className="mt-3 text-xs text-[#9B948A] font-body sm:text-sm">{s.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Live Activity */}
      <section className="relative z-10 px-5 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-5xl">
          <SectionHead
            eyebrow="Live activity"
            title="Verifications, as they happen."
            sub="A live feed of numbers being issued and codes delivered across our network right now."
          />
          <Reveal delay={0.1}>
            <LedgerTicker />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative z-10 px-5 py-16 sm:px-6 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHead eyebrow="How it works" title="Four steps, no waiting room." center={false} />

          <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="absolute left-[12%] right-[12%] top-[2.9rem] hidden h-px bg-gradient-to-r from-transparent via-[#C9A24B]/50 to-transparent lg:block" />
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <Spotlight className="h-full rounded-2xl border border-[#C9A24B]/20 bg-[#131110] p-6 transition-colors hover:border-[#C9A24B]/50">
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C9A24B]/40 bg-[#0A0908] font-display text-lg text-[#F0CB6E] shadow-[0_0_30px_rgba(201,162,75,0.15)] transition-shadow group-hover:shadow-[0_0_34px_rgba(201,162,75,0.4)]">
                      {s.n}
                    </div>
                    <s.icon className="h-5 w-5 text-[#C9A24B]" />
                  </div>
                  <h3 className="mt-6 font-display text-xl text-[#F5EFE0]">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9B948A] font-body">{s.body}</p>
                  <p className="mt-4 border-t border-white/5 pt-4 text-xs text-[#C9A24B] font-body">{s.detail}</p>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="relative z-10 bg-[#131110]/60 px-5 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-7xl">
          <SectionHead
            eyebrow="Use cases"
            title="Built for every verification need"
            sub="From startups to enterprises, our platform adapts to your scale"
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
            {USE_CASES.map((uc, i) => (
              <Reveal key={uc.title} delay={i * 0.04}>
                <Spotlight className="h-full rounded-2xl border border-[#C9A24B]/20 bg-[#131110] p-5 text-center transition-colors hover:border-[#C9A24B]/50 sm:p-6">
                  <div className="flex flex-col items-center">
                    <div className={`rounded-full p-3 ${uc.color}`}>
                      <uc.icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 font-display text-base text-[#F5EFE0]">{uc.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9B948A] font-body">{uc.desc}</p>
                  </div>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="relative z-10 px-5 py-16 sm:px-6 md:py-24">
        <div className="mx-auto max-w-4xl">
          <SectionHead eyebrow="Why choose us" title="The smarter choice" />
          <Reveal delay={0.1}>
            <GlassCard>
              <div className="overflow-x-auto px-2 py-2 sm:px-6 sm:py-4">
                <table className="w-full table-fixed">
                  <colgroup><col className="w-[52%]" /><col className="w-[24%]" /><col className="w-[24%]" /></colgroup>
                  <thead>
                    <tr className="border-b border-[#C9A24B]/20">
                      <th className="py-4 pl-2 text-left text-xs font-medium sm:py-5 sm:pl-3 sm:text-sm text-[#9B948A] font-body">Feature</th>
                      <th className="rounded-t-xl bg-[#C9A24B]/10 py-4 text-center font-display text-sm text-[#F0CB6E] sm:py-5 sm:text-base">Wave Verify</th>
                      <th className="px-1 py-4 text-center text-xs font-medium sm:py-5 sm:pr-3 sm:text-sm text-[#9B948A] font-body">Other providers</th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON.map((item) => (
                      <tr key={item.feature} className="border-b border-white/5 transition-colors last:border-b-0 hover:bg-white/[0.03]">
                        <td className="py-3.5 pl-2 pr-2 text-[13px] leading-snug text-[#F5EFE0] font-body sm:py-4 sm:pl-3 sm:text-[15px]">{item.feature}</td>
                        <td className="bg-[#C9A24B]/[0.06] py-4 text-center">
                          {item.us ? (
                            <CheckCircle2 className="inline h-5 w-5 text-[#6FCF97]" />
                          ) : (
                            <span className="text-[#9B948A]">—</span>
                          )}
                        </td>
                        <td className="py-4 pr-3 text-center">
                          {item.them ? (
                            <CheckCircle2 className="inline h-5 w-5 text-[#9B948A]" />
                          ) : (
                            <span className="text-[#9B948A]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 bg-[#131110]/60 px-5 py-16 sm:px-6 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHead eyebrow="Platform" title="Built like infrastructure, not a trick." center={false} />
          <Reveal>
            <div className="grid gap-px overflow-hidden rounded-3xl border border-[#C9A24B]/20 bg-[#C9A24B]/15 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <Spotlight key={f.title} className="bg-[#0F0D0C] p-6 sm:p-8">
                  <div className={`absolute inset-0 bg-gradient-to-br ${f.color} opacity-0 transition-opacity duration-500 group-hover:opacity-100`} />
                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C9A24B]/25 bg-[#C9A24B]/10 transition-colors group-hover:bg-[#C9A24B]/20">
                      <f.icon className="h-6 w-6 text-[#F0CB6E]" />
                    </div>
                    <h3 className="mt-6 font-display text-xl text-[#F5EFE0]">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#9B948A] font-body">{f.body}</p>
                    <div className="mt-6 flex items-center gap-2.5">
                      <span className="font-display text-sm text-[#F0CB6E]">{f.metric}</span>
                      <span className="h-1 w-1 rounded-full bg-[#C9A24B]/40" />
                      <span className="text-xs text-[#6FCF97] font-body">● Available</span>
                    </div>
                  </div>
                </Spotlight>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Countries */}
      <section id="countries" className="relative z-10 px-5 py-16 sm:px-6 md:py-28">
        <div className="mx-auto max-w-7xl">
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-3 text-sm font-medium text-[#C9A24B] font-body">
                <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#C9A24B]" />
                Global coverage
              </span>
              <h2 className="mt-4 font-display text-[clamp(1.85rem,4.6vw,3.1rem)] leading-[1.08] tracking-[-0.02em]">
                Popular numbers, ready now.
              </h2>
              <p className="mt-3 text-sm text-[#9B948A] font-body sm:text-base">Real-time availability across 150+ countries</p>
            </div>
            <Link to="/signup" className="group flex items-center gap-1 text-sm font-medium text-[#F0CB6E] transition-colors hover:text-[#F0CB6E]/80 font-body">
              View all countries <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <Reveal className="no-scrollbar -mx-5 mb-8 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <div className="inline-flex gap-1 rounded-full border border-[#C9A24B]/20 bg-[#131110] p-1">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRegion(r)}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2 text-[13px] transition-colors font-body ${
                    region === r ? "text-[#0A0908]" : "text-[#9B948A] hover:text-[#F5EFE0]"
                  }`}
                >
                  {region === r && (
                    <motion.span
                      layoutId="region-pill"
                      className="absolute inset-0 rounded-full bg-gradient-to-b from-[#F0CB6E] to-[#C9A24B]"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative font-medium">{r}</span>
                </button>
              ))}
            </div>
          </Reveal>

          <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {filteredCountries.map((c) => (
                <CountryCard key={c.name} c={c} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 bg-[#131110]/60 px-5 py-16 sm:px-6 md:py-28">
        <div className="mx-auto max-w-7xl">
          <SectionHead eyebrow="Testimonials" title="Loved by teams shipping fast." />
          <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.06} className="w-[84%] shrink-0 snap-center sm:w-[60%] md:w-auto">
                <GlassCard className="h-full p-6">
                  <div className="flex h-full flex-col">
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, k) => (
                          <Star key={k} className="h-3.5 w-3.5 fill-[#F0CB6E] text-[#F0CB6E]" />
                        ))}
                      </div>
                      <Quote className="h-6 w-6 text-[#C9A24B]/40" />
                    </div>
                    <p className="mt-5 flex-1 text-[15px] leading-relaxed text-[#F5EFE0]/90 font-body">{t.quote}</p>
                    <div className="mt-6 flex items-center gap-3 border-t border-white/5 pt-5">
                      <img
                        src={t.avatar}
                        alt={t.name}
                        className="h-11 w-11 rounded-full border-2 border-[#C9A24B]/30 object-cover"
                        loading="lazy"
                      />
                      <div>
                        <p className="font-display text-base text-[#F5EFE0]">{t.name}</p>
                        <p className="text-xs text-[#9B948A] font-body">{t.role}</p>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative z-10 px-4 py-16 sm:px-6 md:py-28">
        <div className="mx-auto max-w-4xl">
          <SectionHead
            eyebrow="FAQ"
            title={
              <>
                Frequently asked <span className="gradient-text">questions</span>
              </>
            }
            sub="Everything you need to know about getting started with Wave Verify"
          />

          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-3xl border border-[#C9A24B]/20 bg-[#0F0D0C]/90 shadow-2xl shadow-[#C9A24B]/5 backdrop-blur-sm">
              <div className="hidden items-center gap-2 border-b border-[#C9A24B]/10 bg-[#C9A24B]/[0.04] px-6 py-3.5 sm:flex md:px-8">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
                </div>
                <span className="ml-2 font-mono text-xs text-[#9B948A]/70">faq@waveverify</span>
                <span className="ml-auto font-mono text-[10px] text-[#9B948A]/50">~/questions</span>
              </div>

              {FAQS.map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} isOpen={faqOpen === i} onClick={() => setFaqOpen(faqOpen === i ? -1 : i)} />
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-8 text-center">
              <p className="text-sm text-[#9B948A] font-body">
                Still have questions?{" "}
                <a href="#" className="text-[#F0CB6E] underline-offset-2 transition-colors hover:text-[#F0CB6E]/80 hover:underline">
                  Contact our support team
                </a>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 px-5 py-16 sm:px-6 md:py-28">
        <Reveal>
          <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-[#C9A24B]/30 bg-gradient-to-br from-[#161210] to-[#1C1712] px-6 py-16 text-center sm:px-10 md:py-24">
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(201,162,75,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(201,162,75,0.6) 1px, transparent 1px)",
                backgroundSize: "40px 40px",
                maskImage: "radial-gradient(ellipse at center, #000 10%, transparent 70%)",
                WebkitMaskImage: "radial-gradient(ellipse at center, #000 10%, transparent 70%)",
              }}
            />
            <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[640px] max-w-full -translate-x-1/2 rounded-full bg-[#C9A24B]/25 blur-3xl" />
            <div className="relative">
              <h2 className="mx-auto max-w-3xl font-display text-[clamp(2rem,5.5vw,3.75rem)] leading-[1.05] tracking-[-0.03em]">
                Ready to verify anything, anywhere?
              </h2>
              <p className="mx-auto mt-5 max-w-md text-base text-[#9B948A] font-body sm:text-lg">
                Get started with a real carrier-verified number in seconds.
              </p>
              <Magnetic className="mt-9 w-full sm:w-auto">
                <Link to="/signup" className="block">
                  <PrimaryBtn className="w-full sm:w-auto sm:px-9 sm:py-4">
                    Get your number now
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </PrimaryBtn>
                </Link>
              </Magnetic>
              <p className="mt-5 text-xs text-[#9B948A] font-body sm:text-sm">No hidden fees. Pay only for what you use.</p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#C9A24B]/15 bg-[#0F0D0C] px-5 py-14 sm:px-6">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div
                className="h-6 w-8 rounded-[3px]"
                style={{ background: "linear-gradient(135deg, #F0CB6E, #C9A24B 55%, #7A6530)" }}
              />
              <span className="font-display text-lg">Wave Verify</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#9B948A] font-body">
              Real, carrier-verified numbers for OTP delivery across 150+ countries.
            </p>
            <div className="mt-5 flex gap-3">
              {["TW", "GH", "IN"].map((s) => (
                <div
                  key={s}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A24B]/20 text-xs text-[#9B948A] transition-colors hover:border-[#C9A24B] hover:text-[#F0CB6E]"
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-[#F5EFE0] font-body">Product</p>
            <nav className="mt-4 flex flex-col gap-3 text-sm text-[#9B948A] font-body">
              <a href="#countries" className="transition-colors hover:text-[#F0CB6E]">Numbers</a>
              <a href="#features" className="transition-colors hover:text-[#F0CB6E]">Platform</a>
              <a href="#how" className="transition-colors hover:text-[#F0CB6E]">How it works</a>
            </nav>
          </div>
          <div>
            <p className="text-sm font-medium text-[#F5EFE0] font-body">Company</p>
            <nav className="mt-4 flex flex-col gap-3 text-sm text-[#9B948A] font-body">
              <a href="#" className="transition-colors hover:text-[#F0CB6E]">About</a>
              <a href="#faq" className="transition-colors hover:text-[#F0CB6E]">FAQ</a>
              <a href="#" className="transition-colors hover:text-[#F0CB6E]">Support</a>
            </nav>
          </div>
          <div>
            <p className="text-sm font-medium text-[#F5EFE0] font-body">Legal</p>
            <nav className="mt-4 flex flex-col gap-3 text-sm text-[#9B948A] font-body">
              <Link to="/terms" className="transition-colors hover:text-[#F0CB6E]">Terms of Service</Link>
              <Link to="/privacy" className="transition-colors hover:text-[#F0CB6E]">Privacy Policy</Link>
            </nav>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-7xl border-t border-white/5 pt-6 text-xs text-[#9B948A] font-body">
          © {new Date().getFullYear()} Wave Verify. All numbers rented, not owned.
        </div>
      </footer>
    </div>
  );
};

export default HomePage;