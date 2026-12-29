import ServicePage from "@/modules/Services/ServicePage";
import { SERVICES, serviceMetadata } from "@/modules/Services/catalog";
const service = SERVICES.find(item => item.slug === "product-development");
export const metadata = serviceMetadata(service);
export default function Page() { return <ServicePage service={service}/>; }
