import { redirect } from "next/navigation";

/** Canlıdaki eski adres; satıcı bilgileri fatura sayfasına taşındı. */
export default function SellerPage() {
  redirect("/satis-erisim/odeme-vergi-bilgileri");
}
