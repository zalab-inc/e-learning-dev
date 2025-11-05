"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Printer, Share2, Award } from "lucide-react";
import { useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { toast } from "sonner";

interface CertificateViewProps {
  certificateNumber: string;
  userName: string;
  courseTitle: string;
  completedAt: Date;
  issuedAt: Date;
}

export function CertificateView({
  certificateNumber,
  userName,
  courseTitle,
  completedAt,
  issuedAt,
}: CertificateViewProps) {
  const certificateRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    if (!certificateRef.current) return;

    try {
      toast.info("Generating PDF...");

      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`certificate-${certificateNumber}.pdf`);

      toast.success("Certificate downloaded successfully!");
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Failed to download certificate");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/dashboard/certificate?verify=${certificateNumber}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Course Completion Certificate",
          text: `I completed ${courseTitle}!`,
          url: shareUrl,
        });
        toast.success("Shared successfully!");
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("Error sharing:", error);
          copyToClipboard(shareUrl);
        }
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Link copied to clipboard!");
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 print:hidden">
        <Button onClick={handleDownloadPDF} className="gap-2">
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
        <Button onClick={handlePrint} variant="outline" className="gap-2">
          <Printer className="h-4 w-4" />
          Print
        </Button>
        <Button onClick={handleShare} variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>

      {/* Certificate */}
      <Card
        ref={certificateRef}
        className="relative overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 p-12 print:shadow-none print:border-8 print:border-double"
      >
        {/* Decorative corners */}
        <div className="absolute top-0 left-0 w-32 h-32 border-t-4 border-l-4 border-primary/20"></div>
        <div className="absolute top-0 right-0 w-32 h-32 border-t-4 border-r-4 border-primary/20"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 border-b-4 border-l-4 border-primary/20"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-4 border-r-4 border-primary/20"></div>

        {/* Certificate Content */}
        <div className="relative z-10 text-center space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-6">
                <Award className="h-16 w-16 text-primary" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Certificate of Completion
            </h1>
            <div className="h-1 w-32 bg-primary mx-auto"></div>
          </div>

          {/* Body */}
          <div className="space-y-6 py-8">
            <p className="text-lg text-muted-foreground">
              This is to certify that
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              {userName}
            </h2>
            <p className="text-lg text-muted-foreground">
              has successfully completed the course
            </p>
            <h3 className="text-2xl md:text-3xl font-semibold text-primary">
              {courseTitle}
            </h3>
            <p className="text-base text-muted-foreground pt-4">
              Completed on{" "}
              <span className="font-semibold text-foreground">
                {formatDate(completedAt)}
              </span>
            </p>
          </div>

          {/* Footer */}
          <div className="pt-8 space-y-6">
            {/* Signature line */}
            <div className="flex justify-center gap-16 pt-8">
              <div className="text-center">
                <div className="border-t-2 border-foreground/20 w-48 mb-2"></div>
                <p className="text-sm text-muted-foreground">Instructor</p>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-foreground/20 w-48 mb-2"></div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="text-xs font-medium">{formatDate(issuedAt)}</p>
              </div>
            </div>

            {/* Certificate Number */}
            <div className="pt-4">
              <p className="text-xs text-muted-foreground font-mono">
                Certificate Number: {certificateNumber}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Verify at: {window.location.origin}/dashboard/certificate?verify=
                {certificateNumber}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:shadow-none,
          .print\\:shadow-none * {
            visibility: visible;
          }
          .print\\:shadow-none {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            page-break-after: avoid;
          }
          @page {
            size: landscape;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
