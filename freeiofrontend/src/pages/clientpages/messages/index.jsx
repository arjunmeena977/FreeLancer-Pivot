import { useSearchParams } from "react-router-dom";
import ClientDashboardLayout from "@/components/dashboard/ClientDashboardLayout";
import ClientMessagesSection from "@/components/dashboard/clientsection/ClientMessagesSection";
import MobileNavigation2 from "@/components/header/MobileNavigation2";
import MetaComponent from "@/components/common/MetaComponent";

const metadata = {
  title: "Freeio - Messages",
};

export default function ClientMessages() {
  const [searchParams] = useSearchParams();
  const conversationId = searchParams.get("conversationId");

  return (
    <>
      <MetaComponent meta={metadata} />
      <MobileNavigation2 />
      <ClientDashboardLayout>
        <ClientMessagesSection initialConversationId={conversationId} />
      </ClientDashboardLayout>
    </>
  );
}
