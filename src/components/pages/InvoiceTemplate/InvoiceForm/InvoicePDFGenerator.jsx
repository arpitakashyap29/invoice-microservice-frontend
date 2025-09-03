import React, { useRef } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import { numberToWords } from "number-to-words";

const InvoicePDFGeneratorPreview = ({ templateData, currency }) => {
  const pdfRef = useRef();

  const currencySymbols = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
  };

  const formatDate = (dateString) =>
    dateString
      ? new Date(dateString).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "";

  const generatePDF = async () => {
    const element = pdfRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: "a4",
    });
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const imgScaledWidth = imgWidth * ratio;
    const imgScaledHeight = imgHeight * ratio;

    pdf.addImage(imgData, "PNG", 0, 0, imgScaledWidth, imgScaledHeight);
    pdf.save(`${templateData.template_name || "invoice"}.pdf`);
  };

  // ENHANCED totals calculation with GST breakdown
  const calculatePDFTotals = (templateData) => {
    const tableRows = templateData.table_rows || [];
    const gstConfig = templateData.gst_config || {};
    
    const subtotal = tableRows.reduce(
      (sum, row) => sum + (parseFloat(row.amount) || 0),
      0
    );

    let cgstTotal = 0;
    let sgstTotal = 0;
    let igstTotal = 0;
    let cessTotal = 0;

    if (gstConfig.gstEnabled) {
      tableRows.forEach(row => {
        cgstTotal += parseFloat(row.cgst) || 0;
        sgstTotal += parseFloat(row.sgst) || 0;
        igstTotal += parseFloat(row.igst) || 0;
        cessTotal += parseFloat(row.cess) || 0;
      });
    }

    const legacyGstAmount = templateData.gst_enabled && !gstConfig.gstEnabled
      ? subtotal * (templateData.gst_percentage / 100)
      : 0;

    const total = subtotal + cgstTotal + sgstTotal + igstTotal + cessTotal + legacyGstAmount;

    return { 
      subtotal, 
      cgstTotal,
      sgstTotal, 
      igstTotal,
      cessTotal,
      legacyGstAmount,
      total,
      hasGSTColumns: gstConfig.gstEnabled,
      gstType: gstConfig.gstType
    };
  };

  const convertToWords = (number) => {
    try {
      return numberToWords.toWords(number).replace(/,/g, "");
    } catch (error) {
      return "Zero";
    }
  };

  // Calculate totals using enhanced function
  const totals = calculatePDFTotals(templateData);

  return (
    <div>
      <div style={{ marginBottom: "20px", textAlign: "right" }}>
        <button
          onClick={generatePDF}
          style={{
            padding: "10px 20px",
            backgroundColor: "#2e51c9",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "16px",
            fontWeight: "500",
            marginTop: "10px",
          }}
        >
          Download PDF
        </button>
      </div>
      <div
        ref={pdfRef}
        style={{
          fontFamily: "Arial, sans-serif",
          margin: "0",
          padding: "20px",
          backgroundColor: "#f5f5f5",
        }}
      >
        <div
          style={{
            maxWidth: "800px",
            margin: "0 auto",
            backgroundColor: "white",
            padding: "30px",
            boxShadow: "0 0 10px rgba(0,0,0,0.1)",
          }}
        >
          {/* Header Section */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "30px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  backgroundColor: "#ff6b35",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "15px",
                }}
              >
                <span
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "20px",
                  }}
                >
                  {templateData.header_title
                    ? templateData.header_title.charAt(0)
                    : "S"}
                </span>
              </div>
              <div>
                <h1
                  style={{
                    margin: "0",
                    fontSize: "24px",
                    fontWeight: "bold",
                    color: "#333",
                  }}
                >
                  {templateData.header_title || "SmartHR"}
                </h1>
                <p
                  style={{
                    margin: "5px 0 0 0",
                    fontSize: "14px",
                    color: "#666",
                  }}
                >
                  {templateData.header_subtitle ||
                    "3099 Kennedy Court Framingham, MA 01702"}
                </p>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <h2 style={{ margin: "0", fontSize: "20px", color: "#333" }}>
                Invoice No{" "}
                <span style={{ color: "#ff6b35" }}>
                  {templateData.header_fields?.invoice_no || "#INV0001"}
                </span>
              </h2>
              <p style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}>
                Created Date:{" "}
                {formatDate(templateData.header_fields?.invoice_date) ||
                  "Sep 24, 2023"}
              </p>
              <p style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}>
                Due Date:{" "}
                {formatDate(templateData.header_fields?.due_date) ||
                  "Sep 30, 2023"}
              </p>
              {Object.entries(templateData.header_fields || {})
                .filter(
                  ([key]) =>
                    key !== "invoice_date" &&
                    key !== "due_date" &&
                    key !== "invoice_no"
                )
                .map(([key, value]) => (
                  <p
                    key={key}
                    style={{ margin: "5px 0", fontSize: "14px", color: "#666" }}
                  >
                    {key.replace(/_/g, " ")}: {value}
                  </p>
                ))}
            </div>
          </div>

          {/* From and To Section */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "30px",
            }}
          >
            <div style={{ width: "45%" }}>
              <h3
                style={{
                  margin: "0 0 15px 0",
                  fontSize: "16px",
                  color: "#333",
                }}
              >
                From
              </h3>
              <div>
                <h4
                  style={{
                    margin: "0 0 5px 0",
                    fontSize: "16px",
                    color: "#333",
                    fontWeight: "bold",
                  }}
                >
                  {templateData.billed_by?.business_name}
                </h4>
                {Object.entries(templateData.billed_by || {})
                  .filter(([key]) => key !== "business_name")
                  .map(([key, value]) => (
                    <p
                      key={key}
                      style={{
                        margin: "5px 0",
                        fontSize: "14px",
                        color: "#666",
                        lineHeight: "1.5",
                      }}
                    >
                      {key.replace(/_/g, " ")}: {value}
                    </p>
                  ))}
              </div>
            </div>
            <div style={{ width: "45%" }}>
              <h3
                style={{
                  margin: "0 0 15px 0",
                  fontSize: "16px",
                  color: "#333",
                }}
              >
                To
              </h3>
              <div>
                <h4
                  style={{
                    margin: "0 0 5px 0",
                    fontSize: "16px",
                    color: "#333",
                    fontWeight: "bold",
                  }}
                >
                  {templateData.billed_to?.client_name}
                </h4>
                {Object.entries(templateData.billed_to || {})
                  .filter(([key]) => key !== "client_name")
                  .map(([key, value]) => (
                    <p
                      key={key}
                      style={{
                        margin: "5px 0",
                        fontSize: "14px",
                        color: "#666",
                        lineHeight: "1.5",
                      }}
                    >
                      {key.replace(/_/g, " ")}: {value}
                    </p>
                  ))}
              </div>
            </div>
          </div>

          {/* Shipping Details */}
          {templateData.is_shipped_true && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "30px",
              }}
            >
              <div style={{ width: "45%" }}>
                <h3
                  style={{
                    margin: "0 0 15px 0",
                    fontSize: "16px",
                    color: "#333",
                  }}
                >
                  Shipped From
                </h3>
                <div>
                  {Object.entries(templateData.shipped_from || {}).map(
                    ([key, value]) => (
                      <p
                        key={key}
                        style={{
                          margin: "5px 0",
                          fontSize: "14px",
                          color: "#666",
                          lineHeight: "1.5",
                        }}
                      >
                        {key.replace(/_/g, " ")}: {value}
                      </p>
                    )
                  )}
                </div>
              </div>
              <div style={{ width: "45%" }}>
                <h3
                  style={{
                    margin: "0 0 15px 0",
                    fontSize: "16px",
                    color: "#333",
                  }}
                >
                  Shipped To
                </h3>
                <div>
                  {Object.entries(templateData.shipped_to || {}).map(
                    ([key, value]) => (
                      <p
                        key={key}
                        style={{
                          margin: "5px 0",
                          fontSize: "14px",
                          color: "#666",
                          lineHeight: "1.5",
                        }}
                      >
                        {key.replace(/_/g, " ")}: {value}
                      </p>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Invoice Description */}
          <div style={{ marginBottom: "20px" }}>
            <p style={{ margin: "0", fontSize: "14px", color: "#333" }}>
              <strong>Invoice For:</strong>{" "}
              {templateData.header_fields?.description}
            </p>
          </div>

          {/* Invoice Table */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginBottom: "30px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f8f9fa" }}>
                {templateData.table_columns?.map((column) => (
                  <th
                    key={column.id}
                    style={{
                      padding: "15px",
                      textAlign:
                        column.type === "currency" || column.type === "number"
                          ? "right"
                          : "left",
                      fontSize: "14px",
                      color: "#333",
                      borderBottom: "1px solid #ddd",
                    }}
                  >
                    {column.abbreviation}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {templateData.table_rows?.map((row) => (
                <tr key={row.id}>
                  {templateData.table_columns?.map((column) => (
                    <td
                      key={column.id}
                      style={{
                        padding: "15px",
                        textAlign:
                          column.type === "currency" || column.type === "number"
                            ? "right"
                            : "left",
                        fontSize: "14px",
                        color: "#333",
                        borderBottom: "1px solid #eee",
                      }}
                    >
                      {column.type === "currency" ||
                      column.formulaType === "currency"
                        ? `${currencySymbols[currency] || "$"}${
                            row[column.name] || "0.00"
                          }`
                        : row[column.name] || ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer Section */}
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ width: "60%" }}>
              <h4
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "16px",
                  color: "#333",
                }}
              >
                Terms and Conditions
              </h4>
              <p
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "12px",
                  color: "#666",
                  lineHeight: "1.4",
                }}
              >
                {templateData.terms_conditions ||
                  "Please pay within 15 days from the date of invoice, overdue interest @ 14% will be charged on delayed payments"}
              </p>
              <h5
                style={{
                  margin: "15px 0 5px 0",
                  fontSize: "14px",
                  color: "#333",
                }}
              >
                NOTES
              </h5>
              <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                {templateData.header_fields?.notes ||
                  "Please quote invoice number when remitting funds."}
              </p>
              {templateData.is_shipped_true &&
                Object.keys(templateData.transport_details || {}).length >
                  0 && (
                  <>
                    <h5
                      style={{
                        margin: "15px 0 5px 0",
                        fontSize: "14px",
                        color: "#333",
                      }}
                    >
                      Transport Details
                    </h5>
                    {Object.entries(templateData.transport_details || {}).map(
                      ([key, value]) => (
                        <p
                          key={key}
                          style={{
                            margin: "5px 0",
                            fontSize: "12px",
                            color: "#666",
                          }}
                        >
                          {key.replace(/_/g, " ")}: {value}
                        </p>
                      )
                    )}
                  </>
                )}
            </div>
            {templateData.show_totals && (
              <div style={{ width: "35%" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  {/* Sub Total */}
                  <tr>
                    <td
                      style={{
                        padding: "8px 15px",
                        fontSize: "14px",
                        color: "#333",
                        textAlign: "left",
                        borderBottom: "1px solid #eee",
                        fontWeight: "600",
                      }}
                    >
                      Sub Total
                    </td>
                    <td
                      style={{
                        padding: "8px 15px",
                        fontSize: "14px",
                        color: "#333",
                        textAlign: "right",
                        borderBottom: "1px solid #eee",
                        fontWeight: "600",
                      }}
                    >
                      {currencySymbols[currency] || "$"}
                      {totals.subtotal.toFixed(2)}
                    </td>
                  </tr>

                  {/* CGST & SGST */}
                  {totals.hasGSTColumns && totals.gstType === 'CGST & SGST' && (
                    <>
                      {totals.cgstTotal > 0 && (
                        <tr>
                          <td
                            style={{
                              padding: "8px 15px",
                              fontSize: "14px",
                              color: "#333",
                              textAlign: "left",
                              borderBottom: "1px solid #eee",
                            }}
                          >
                            CGST
                          </td>
                          <td
                            style={{
                              padding: "8px 15px",
                              fontSize: "14px",
                              color: "#333",
                              textAlign: "right",
                              borderBottom: "1px solid #eee",
                            }}
                          >
                            {currencySymbols[currency] || "$"}
                            {totals.cgstTotal.toFixed(2)}
                          </td>
                        </tr>
                      )}
                      {totals.sgstTotal > 0 && (
                        <tr>
                          <td
                            style={{
                              padding: "8px 15px",
                              fontSize: "14px",
                              color: "#333",
                              textAlign: "left",
                              borderBottom: "1px solid #eee",
                            }}
                          >
                            SGST
                          </td>
                          <td
                            style={{
                              padding: "8px 15px",
                              fontSize: "14px",
                              color: "#333",
                              textAlign: "right",
                              borderBottom: "1px solid #eee",
                            }}
                          >
                            {currencySymbols[currency] || "$"}
                            {totals.sgstTotal.toFixed(2)}
                          </td>
                        </tr>
                      )}
                    </>
                  )}

                  {/* IGST */}
                  {totals.hasGSTColumns && totals.gstType === 'IGST' && totals.igstTotal > 0 && (
                    <tr>
                      <td
                        style={{
                          padding: "8px 15px",
                          fontSize: "14px",
                          color: "#333",
                          textAlign: "left",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        IGST
                      </td>
                      <td
                        style={{
                          padding: "8px 15px",
                          fontSize: "14px",
                          color: "#333",
                          textAlign: "right",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        {currencySymbols[currency] || "$"}
                        {totals.igstTotal.toFixed(2)}
                      </td>
                    </tr>
                  )}

                  {/* Cess */}
                  {totals.hasGSTColumns && totals.cessTotal > 0 && (
                    <tr>
                      <td
                        style={{
                          padding: "8px 15px",
                          fontSize: "14px",
                          color: "#333",
                          textAlign: "left",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        Cess
                      </td>
                      <td
                        style={{
                          padding: "8px 15px",
                          fontSize: "14px",
                          color: "#333",
                          textAlign: "right",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        {currencySymbols[currency] || "$"}
                        {totals.cessTotal.toFixed(2)}
                      </td>
                    </tr>
                  )}

                  {/* Legacy GST */}
                  {totals.legacyGstAmount > 0 && (
                    <tr>
                      <td
                        style={{
                          padding: "8px 15px",
                          fontSize: "14px",
                          color: "#333",
                          textAlign: "left",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        GST ({templateData.gst_percentage}%)
                      </td>
                      <td
                        style={{
                          padding: "8px 15px",
                          fontSize: "14px",
                          color: "#333",
                          textAlign: "right",
                          borderBottom: "1px solid #eee",
                        }}
                      >
                        {currencySymbols[currency] || "$"}
                        {totals.legacyGstAmount.toFixed(2)}
                      </td>
                    </tr>
                  )}

                  {/* Total Amount */}
                  <tr style={{ backgroundColor: "#f8f9fa" }}>
                    <td
                      style={{
                        padding: "12px 15px",
                        fontSize: "16px",
                        color: "#333",
                        fontWeight: "bold",
                        textAlign: "left",
                      }}
                    >
                      Total Amount
                    </td>
                    <td
                      style={{
                        padding: "12px 15px",
                        fontSize: "16px",
                        color: "#333",
                        fontWeight: "bold",
                        textAlign: "right",
                      }}
                    >
                      {currencySymbols[currency] || "$"}
                      {totals.total.toFixed(2)}
                    </td>
                  </tr>
                </table>
                <p
                  style={{
                    margin: "10px 0 0 0",
                    fontSize: "12px",
                    color: "#666",
                    textAlign: "right",
                  }}
                >
                  Amount in Words:{" "}
                  {`${currency} ${convertToWords(totals.total)}`.replace(/^\w/, (c) =>
                    c.toUpperCase()
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Signature Section */}
          <div style={{ textAlign: "right", marginTop: "40px" }}>
            <div style={{ marginBottom: "50px" }}>
              <img
                src="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='40' viewBox='0 0 120 40'><path d='M10 30 Q 30 10 50 30 T 90 30' stroke='%23333' stroke-width='2' fill='none'/></svg>"
                alt="Signature"
                style={{ width: "120px", height: "40px" }}
              />
            </div>
            <div>
              <p
                style={{
                  margin: "0",
                  fontSize: "14px",
                  color: "#333",
                  fontWeight: "bold",
                }}
              >
                {templateData.signatory_name || "Ted M. Davis"}
              </p>
              <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                {templateData.signatory_title || "Assistant Manager"}
              </p>
            </div>
          </div>

          {/* Attachments Note */}
          {templateData.attachments && templateData.attachments.length > 0 && (
            <div style={{ marginTop: "20px", textAlign: "center" }}>
              <h5
                style={{
                  margin: "0 0 10px 0",
                  fontSize: "14px",
                  color: "#333",
                }}
              >
                Attachments
              </h5>
              <p style={{ margin: "0", fontSize: "12px", color: "#666" }}>
                {templateData.attachments.map((file) => file.name).join(", ")}
              </p>
            </div>
          )}

          {/* Footer Logo */}
          <div
            style={{
              textAlign: "center",
              marginTop: "40px",
              paddingTop: "20px",
              borderTop: "1px solid #eee",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: "30px",
                  height: "30px",
                  backgroundColor: "#ff6b35",
                  borderRadius: "6px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "10px",
                }}
              >
                <span
                  style={{
                    color: "white",
                    fontWeight: "bold",
                    fontSize: "16px",
                  }}
                >
                  {templateData.header_title
                    ? templateData.header_title.charAt(0)
                    : "S"}
                </span>
              </div>
              <span
                style={{ fontSize: "18px", fontWeight: "bold", color: "#333" }}
              >
                {templateData.header_title || "SmartHR"}
              </span>
            </div>
            <div style={{ marginTop: "15px", fontSize: "12px", color: "#666" }}>
              <p style={{ margin: "5px 0" }}>
                {templateData.billed_by?.payment_instructions ||
                  "Payment Made Via bank transfer / Cheque in the name of Thomas Lawler"}
              </p>
              {Object.entries(templateData.billed_by || {})
                .filter(([key]) =>
                  ["bank_name", "account_number", "ifsc_code"].includes(
                    key.toLowerCase()
                  )
                )
                .map(([key, value]) => (
                  <p
                    key={key}
                    style={{
                      margin: "5px 0",
                      display: "inline-block",
                      marginRight: "20px",
                    }}
                  >
                    {key.replace(/_/g, " ")}: {value}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePDFGeneratorPreview;