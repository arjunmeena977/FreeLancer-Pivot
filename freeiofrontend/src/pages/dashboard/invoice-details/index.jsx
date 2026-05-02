import DashboardLayout from "@/components/dashboard/DashboardLayout";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";
import InvoiceInfo from "@/components/dashboard/section/InvoiceInfo";
import { useParams } from "react-router-dom";

const metadata = {
  title: "Invoice Details",
};

export default function InvoiceDetailsPage() {
  const { id } = useParams();

  console.log("Invoice ID from URL:", id); // 👈 VERY IMPORTANT

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />

      <DashboardLayout>
        <InvoiceInfo invoiceId={id} />
      </DashboardLayout>
    </>
  );
}
