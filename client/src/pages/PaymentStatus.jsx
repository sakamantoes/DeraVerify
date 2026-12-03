import PaymentStatusModal from "../components/payment/PaymentStatusModal.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

export default function PaymentStatus() {
  return (
    <>
      <ThemeToggle className="fixed right-4 top-4 z-[100] sm:right-6 sm:top-6" />
      <PaymentStatusModal />
    </>
  );
}
