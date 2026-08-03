// Invoice service — generates PDF invoices using jsPDF and stores records.
// Invoices are created automatically when an order payment completes.

import { jsPDF } from "jspdf";
import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdminClient() {
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type InvoiceData = {
  invoiceNumber: string;
  orderId: string;
  customerName: string;
  customerEmail: string;
  items: { name: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  tax: number;
  total: number;
  status: string;
  createdAt: Date;
};

export function generateInvoicePDF(data: InvoiceData): Buffer {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("Streecha", 20, 30);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Ukrainian Kitchen", 20, 38);
  doc.text("33 E 7th St, New York, NY 10003", 20, 44);
  doc.text("hello@streecha.example.com | +1-212-555-0123", 20, 50);

  // Invoice title
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", 20, 70);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Invoice #: ${data.invoiceNumber}`, 20, 80);
  doc.text(`Order #: ${data.orderId.slice(0, 8)}`, 20, 86);
  doc.text(`Date: ${data.createdAt.toLocaleDateString()}`, 20, 92);
  doc.text(`Status: ${data.status.toUpperCase()}`, 20, 98);

  // Bill to
  doc.setFont("helvetica", "bold");
  doc.text("Bill To:", 130, 70);
  doc.setFont("helvetica", "normal");
  doc.text(data.customerName || "Guest", 130, 80);
  if (data.customerEmail) {
    doc.text(data.customerEmail, 130, 86);
  }

  // Items table
  let y = 115;
  doc.setFont("helvetica", "bold");
  doc.text("Item", 20, y);
  doc.text("Qty", 120, y);
  doc.text("Price", 145, y);
  doc.text("Total", 175, y);
  doc.setLineWidth(0.5);
  doc.line(20, y + 2, 190, y + 2);
  y += 10;

  doc.setFont("helvetica", "normal");
  for (const item of data.items) {
    doc.text(item.name.slice(0, 40), 20, y);
    doc.text(String(item.quantity), 120, y);
    doc.text(`$${item.unitPrice.toFixed(2)}`, 145, y);
    doc.text(`$${(item.quantity * item.unitPrice).toFixed(2)}`, 175, y);
    y += 8;
  }

  // Totals
  y += 10;
  doc.setLineWidth(0.5);
  doc.line(20, y, 190, y);
  y += 10;
  doc.text("Subtotal:", 145, y);
  doc.text(`$${data.subtotal.toFixed(2)}`, 175, y);
  y += 8;
  if (data.tax > 0) {
    doc.text("Tax:", 145, y);
    doc.text(`$${data.tax.toFixed(2)}`, 175, y);
    y += 8;
  }
  doc.setFont("helvetica", "bold");
  doc.text("Total:", 145, y);
  doc.text(`$${data.total.toFixed(2)}`, 175, y);

  // Footer
  y += 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Thank you for supporting Streecha Ukrainian Kitchen!", 20, y);
  doc.text("This is a computer-generated invoice.", 20, y + 6);

  return Buffer.from(doc.output("arraybuffer"));
}

export async function createInvoiceForOrder(orderId: string): Promise<string | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) return null;

  const invoiceNumber = `INV-${Date.now()}-${orderId.slice(0, 4)}`;
  const items = order.items.map((item) => ({
    name: item.menuItemName ?? "Menu Item",
    quantity: item.quantity,
    unitPrice: Number(item.unitPrice),
  }));

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const total = Number(order.totalAmount);
  const tax = Math.max(0, total - subtotal);

  const invoiceData: InvoiceData = {
    invoiceNumber,
    orderId,
    customerName: order.guestName ?? "Guest",
    customerEmail: order.guestEmail ?? "",
    items,
    subtotal,
    tax,
    total,
    status: order.status === "completed" ? "paid" : "pending",
    createdAt: new Date(),
  };

  // Generate PDF
  const pdfBuffer = generateInvoicePDF(invoiceData);

  // Upload to Supabase storage
  const client = getAdminClient();
  const fileName = `${invoiceNumber}.pdf`;
  const { data: uploadData, error: uploadError } = await client.storage
    .from("invoices")
    .upload(fileName, pdfBuffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  let pdfUrl: string | null = null;
  if (!uploadError && uploadData) {
    const { data: urlData } = client.storage.from("invoices").getPublicUrl(fileName);
    pdfUrl = urlData.publicUrl;
  }

  // Save invoice record
  const invoiceId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  await client.from("invoices").insert({
    id: invoiceId,
    orderId,
    invoiceNumber,
    customerName: invoiceData.customerName,
    customerEmail: invoiceData.customerEmail,
    amount: total,
    status: invoiceData.status,
    pdfUrl,
  });

  return pdfUrl;
}

export async function getInvoicesForOrder(orderId: string) {
  const client = getAdminClient();
  const { data, error } = await client
    .from("invoices")
    .select("*")
    .eq("orderId", orderId)
    .order("createdAt", { ascending: false });

  if (error) return [];
  return data;
}

export async function getInvoicesForUser(userId: string) {
  const client = getAdminClient();
  const { data, error } = await client
    .from("invoices")
    .select("*")
    .in("orderId", (await prisma.order.findMany({
      where: { userId },
      select: { id: true },
    })).map((o: { id: string }) => o.id))
    .order("createdAt", { ascending: false });

  if (error) return [];
  return data;
}
