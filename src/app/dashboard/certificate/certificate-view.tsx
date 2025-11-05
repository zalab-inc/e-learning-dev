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
      <div className="flex flex-wrap gap-3 print:hidden justify-center sm:justify-start">
        <Button onClick={handleDownloadPDF} size="lg" className="gap-2 shadow-lg">
          <Download className="h-4 w-4" />
          Download PDF
        </Button>
        <Button onClick={handlePrint} size="lg" variant="outline" className="gap-2">
          <Printer className="h-4 w-4" />
          Print
        </Button>
        <Button onClick={handleShare} size="lg" variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>

      {/* Certificate */}
      <Card
        ref={certificateRef}
        className="relative overflow-hidden bg-gradient-to-br from-background via-primary/[0.02] to-amber-500/[0.02] print:shadow-none print:border-8 print:border-double"
      >
        {/* Decorative background elements */}
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-amber-500/20 to-transparent rounded-full blur-3xl"></div>
        </div>

        {/* Modern decorative borders */}
        <div className="absolute inset-4 border-2 border-dashed border-primary/20 rounded-lg"></div>

        {/* Corner decorations with modern styling */}
        <div className="absolute top-0 left-0 w-24 h-24">
          <div className="absolute top-4 left-4 w-16 h-0.5 bg-gradient-to-r from-primary to-transparent"></div>
          <div className="absolute top-4 left-4 w-0.5 h-16 bg-gradient-to-b from-primary to-transparent"></div>
        </div>
        <div className="absolute top-0 right-0 w-24 h-24">
          <div className="absolute top-4 right-4 w-16 h-0.5 bg-gradient-to-l from-primary to-transparent"></div>
          <div className="absolute top-4 right-4 w-0.5 h-16 bg-gradient-to-b from-primary to-transparent"></div>
        </div>
        <div className="absolute bottom-0 left-0 w-24 h-24">
          <div className="absolute bottom-4 left-4 w-16 h-0.5 bg-gradient-to-r from-primary to-transparent"></div>
          <div className="absolute bottom-4 left-4 w-0.5 h-16 bg-gradient-to-t from-primary to-transparent"></div>
        </div>
        <div className="absolute bottom-0 right-0 w-24 h-24">
          <div className="absolute bottom-4 right-4 w-16 h-0.5 bg-gradient-to-l from-primary to-transparent"></div>
          <div className="absolute bottom-4 right-4 w-0.5 h-16 bg-gradient-to-t from-primary to-transparent"></div>
        </div>

        {/* Certificate Content */}
        <div className="relative z-10 text-center space-y-10 px-8 sm:px-12 md:px-20 py-16 md:py-20">
          {/* Header */}
          <div className="space-y-6">
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
                <div className="relative rounded-2xl bg-gradient-to-br from-primary/10 to-amber-500/10 p-6 backdrop-blur-sm border-2 border-primary/20">
                  <Award className="h-16 w-16 text-primary" />
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">
                Certificate of Completion
              </h1>
              <div className="flex items-center justify-center gap-3">
                <div className="h-px w-16 bg-gradient-to-r from-transparent to-primary"></div>
                <div className="h-1.5 w-1.5 rounded-full bg-primary"></div>
                <div className="h-px w-16 bg-gradient-to-l from-transparent to-primary"></div>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-8 py-6">
            <div className="space-y-2">
              <p className="text-lg text-muted-foreground tracking-wide uppercase text-xs font-semibold">
                This is proudly presented to
              </p>
              <div className="py-4">
                <h2 className="text-4xl md:text-5xl font-bold text-foreground bg-gradient-to-r from-primary/10 via-transparent to-amber-500/10 py-3">
                  {userName}
                </h2>
                <div className="h-0.5 w-64 mx-auto mt-3 bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
              </div>
            </div>

            <div className="space-y-6 max-w-2xl mx-auto">
              <p className="text-base text-muted-foreground leading-relaxed">
                For demonstrating exceptional dedication and successfully completing all requirements of the comprehensive training program
              </p>
              <div className="bg-gradient-to-r from-primary/5 via-amber-500/5 to-primary/5 rounded-2xl p-6 border border-primary/10">
                <h3 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                  {courseTitle}
                </h3>
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <div className="h-px w-12 bg-muted"></div>
                <p>
                  Completed on{" "}
                  <span className="font-semibold text-foreground">
                    {formatDate(completedAt)}
                  </span>
                </p>
                <div className="h-px w-12 bg-muted"></div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-10 space-y-8">
            {/* Signature lines */}
            <div className="grid sm:grid-cols-2 gap-8 sm:gap-12 max-w-3xl mx-auto">
              <div className="text-center space-y-3">
                <div className="h-px bg-gradient-to-r from-transparent via-foreground/30 to-transparent"></div>
                <div>
                  <p className="text-sm font-medium text-foreground">Instructor Signature</p>
                  <p className="text-xs text-muted-foreground mt-1">Program Director</p>
                </div>
              </div>
              <div className="text-center space-y-3">
                <div className="h-px bg-gradient-to-r from-transparent via-foreground/30 to-transparent"></div>
                <div>
                  <p className="text-sm font-medium text-foreground">Issue Date</p>
                  <p className="text-xs text-muted-foreground mt-1">{formatDate(issuedAt)}</p>
                </div>
              </div>
            </div>

            {/* Certificate Number */}
            <div className="pt-6 space-y-2 border-t border-dashed border-primary/10">
              <p className="text-xs text-muted-foreground font-mono tracking-wider">
                Certificate ID: <span className="font-semibold text-foreground">{certificateNumber}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Verify authenticity at: {window.location.origin}/verify?cert={certificateNumber}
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
