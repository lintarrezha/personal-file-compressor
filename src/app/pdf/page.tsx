import { redirect } from "next/navigation";

// /pdf used to be the PDF Compressor. Keep old links working.
export default function PdfIndexPage() {
  redirect("/pdf/compress");
}
